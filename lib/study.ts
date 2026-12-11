import type { Lesson, Question } from '../content/types';
import { guidedByLesson, guidedQuestions, guidedReviews } from '../content/guided-lessons.ts';
import { isGuidedReviewDue } from './guided-review.ts';
import type { ActiveAttempt, FinishedAttempt, PublicState, CompactPublicState, StudyAction, StudyState, TopicResult } from './types';
import {attemptSummary} from './study-view.ts';

export const LEASE_MS = 30_000;
export class StudyError extends Error {
  code: string;
  status: number;
  constructor(message: string, code = 'INVALID_ACTION', status = 400) {
    super(message); this.name = 'StudyError'; this.code = code; this.status = status;
  }
}
export type ActionContext = {
  now:number; clientId:string; controlToken?:string; questions:Question[]; lessons:Lesson[];
  random?:()=>number; id?:()=>string;
};
export function initialState(): StudyState {
  return {revision:0,theme:'system',studiedLessonIds:[],readingPosition:null,completedModuleIds:[],activeAttempt:null,history:[]};
}
function shuffle<T>(items:T[], random:()=>number):T[] {
  const result=[...items];
  for(let i=result.length-1;i>0;i--){const j=Math.floor(random()*(i+1)); [result[i],result[j]]=[result[j],result[i]];}
  return result;
}
export function selectQuestions(bank:Question[], moduleIds:string[], count:number, random:()=>number=Math.random): Question[] {
  if(!Number.isSafeInteger(count)||count<1) throw new StudyError('Choose a positive whole number of questions.');
  const modules=[...new Set(moduleIds)];
  if(!modules.length) throw new StudyError('Select at least one module.');
  const seen=new Set<string>();
  const unique=bank.filter(q=>(q.assessment??'module')==='module'&&modules.includes(q.moduleId)&&!seen.has(q.id)&&Boolean(seen.add(q.id)));
  if(count>unique.length) throw new StudyError(`Only ${unique.length} unique questions are available for the selected modules.`, 'INSUFFICIENT_QUESTIONS');
  if(modules.some(id=>!unique.some(q=>q.moduleId===id))) throw new StudyError('A selected module has no available questions.');
  const groups=shuffle(modules,random).map(id=>shuffle(unique.filter(q=>q.moduleId===id),random));
  const selected:Question[]=[];
  while(selected.length<count){for(const group of groups){const question=group.pop();if(question) selected.push(structuredClone(question));if(selected.length===count)break;}}
  return selected;
}
export function elapsedMs(attempt:ActiveAttempt, now:number):number {
  if(!attempt.running||attempt.runningSince===null||attempt.leaseUntil===null) return attempt.elapsedMs;
  return attempt.elapsedMs+Math.max(0,Math.min(now,attempt.leaseUntil)-attempt.runningSince);
}
function settle(attempt:ActiveAttempt, now:number):void {
  attempt.elapsedMs=elapsedMs(attempt,now);
  if(attempt.running&&attempt.leaseUntil!==null&&now>=attempt.leaseUntil){attempt.running=false;attempt.runningSince=null;attempt.leaseUntil=null;}
  else if(attempt.running) attempt.runningSince=now;
}
function active(state:StudyState,ctx:ActionContext,control=true):ActiveAttempt {
  const attempt=state.activeAttempt;
  if(!attempt) throw new StudyError('No active assessment.');
  if(control&&(attempt.ownerClientId!==ctx.clientId||attempt.controlToken!==ctx.controlToken)) throw new StudyError('This assessment is controlled by another tab. Resume to take control.','CONTROL_CONFLICT',409);
  return attempt;
}
function questionFor(attempt:ActiveAttempt,id:string):Question {
  const question=attempt.questions.find(q=>q.id===id);
  if(!question) throw new StudyError('Question does not belong to this assessment.');
  return question;
}
function availableLesson(ctx:ActionContext,id:string):Lesson {
  const lesson=ctx.lessons.find(item=>item.id===id&&item.status==='available');
  if(!lesson) throw new StudyError('This lesson is not available yet.');
  return lesson;
}
export function applyAction(previous:StudyState,action:StudyAction,ctx:ActionContext):StudyState {
  if(!ctx.clientId||ctx.clientId.length>200||!Number.isFinite(ctx.now)) throw new StudyError('Invalid client context.');
  if(action.type==='finish'&&previous.history.some(item=>item.id===action.attemptId)) return previous;
  const state:StudyState=structuredClone(previous);
  switch(action.type){
    case 'setTheme':
      if(!['system','light','dark'].includes(action.theme))throw new StudyError('Unknown theme.');
      state.theme=action.theme;break;
    case 'markStudied':{
      availableLesson(ctx,action.lessonId);
      if(typeof action.studied!=='boolean')throw new StudyError('Choose a studied status.');
      state.studiedLessonIds=state.studiedLessonIds.filter(id=>id!==action.lessonId);
      if(action.studied)state.studiedLessonIds.push(action.lessonId);break;
    }
    case 'savePlace':{
      const lesson=availableLesson(ctx,action.lessonId);
      if(!lesson.sections.some(section=>section.id===action.sectionId)&&!guidedByLesson.get(lesson.id)?.steps.some(step=>step.id===action.sectionId))throw new StudyError('Unknown lesson section.');
      state.readingPosition={lessonId:action.lessonId,sectionId:action.sectionId};break;
    }
    case 'completeModule':{
      const required=ctx.lessons.filter(lesson=>lesson.moduleId===action.moduleId&&lesson.status==='available');
      if(required.length!==5||required.some(lesson=>!state.studiedLessonIds.includes(lesson.id)))throw new StudyError('Mark all five lessons studied before completing the module.');
      if(!state.history.some(item=>item.mode==='module'&&item.moduleIds.length===1&&item.moduleIds[0]===action.moduleId&&item.questions.every(q=>item.answers[q.id])))throw new StudyError('Finish the module assessment with every question answered first.');
      if(!state.completedModuleIds.includes(action.moduleId))state.completedModuleIds.push(action.moduleId);break;
    }
    case 'checkGuided':{
      const question=guidedQuestions.find(item=>item.id===action.questionId);
      if(!question||!question.options.some(option=>option.id===action.optionId))throw new StudyError('Unknown guided practice choice.');
      if(state.guidedChecks?.[question.id])return previous;
      (state.guidedChecks??={})[question.id]={optionId:action.optionId,checkedAt:ctx.now};
      break;
    }
    case 'checkGuidedReview':{
      const review=guidedReviews.find(item=>item.id===action.questionId);
      if(!review||!review.options.some(option=>option.id===action.optionId))throw new StudyError('Unknown guided review choice.');
      if(state.guidedReviewChecks?.[review.id])return previous;
      if(!isGuidedReviewDue(state,review,ctx.now))throw new StudyError('This review is not ready yet.');
      (state.guidedReviewChecks??={})[review.id]={optionId:action.optionId,checkedAt:ctx.now};
      break;
    }
    case 'start':{
      if(state.activeAttempt)throw new StudyError('Finish the current assessment before starting another.');
      if(!['lesson','module','mock'].includes(action.mode)||!Array.isArray(action.moduleIds)||action.moduleIds.some(id=>typeof id!=='string'))throw new StudyError('Invalid assessment configuration.');
      const modules=[...new Set(action.moduleIds)];
      if(action.mode==='module'&&modules.length!==1)throw new StudyError('A module assessment covers one module.');
      let selected:Question[];
      if(action.mode==='lesson'){
        const lesson=availableLesson(ctx,action.lessonId??'');
        if(modules.length!==1||modules[0]!==lesson.moduleId)throw new StudyError('A lesson assessment must use its parent module.');
        const seen=new Set<string>();
        const scoped=ctx.questions.filter(q=>q.assessment==='lesson'&&q.lessonId===lesson.id&&q.moduleId===lesson.moduleId&&!seen.has(q.id)&&Boolean(seen.add(q.id)));
        if(!scoped.length)throw new StudyError('No questions are available for this lesson.','INSUFFICIENT_QUESTIONS');
        selected=shuffle(scoped,ctx.random??Math.random).map(q=>structuredClone(q));
      }else{
        const count=action.mode==='module'?new Set(ctx.questions.filter(q=>(q.assessment??'module')==='module'&&modules.includes(q.moduleId)).map(q=>q.id)).size:(action.count??50);
        selected=selectQuestions(ctx.questions,modules,count,ctx.random);
      }
      const minutes=action.mode==='mock'?(action.durationMinutes===undefined?100:action.durationMinutes):null;
      if(minutes!==null&&(!Number.isFinite(minutes)||minutes<=0||minutes>24*60))throw new StudyError('Choose a positive duration up to 1440 minutes, or unlimited.');
      const newId=ctx.id??(()=>crypto.randomUUID());
      state.activeAttempt={id:newId(),mode:action.mode,moduleIds:modules,...(action.mode==='lesson'?{lessonId:action.lessonId}:{}),questions:selected,currentQuestionId:selected[0].id,answers:{},hintCounts:{},startedAt:ctx.now,durationMs:minutes===null?null:minutes*60_000,elapsedMs:0,running:true,runningSince:ctx.now,leaseUntil:ctx.now+LEASE_MS,ownerClientId:ctx.clientId,controlToken:newId()};break;
    }
    case 'resume':{
      const attempt=active(state,ctx,false);settle(attempt,ctx.now);
      attempt.ownerClientId=ctx.clientId;attempt.controlToken=(ctx.id??(()=>crypto.randomUUID()))();attempt.running=true;attempt.runningSince=ctx.now;attempt.leaseUntil=ctx.now+LEASE_MS;break;
    }
    case 'heartbeat':{
      const attempt=active(state,ctx);settle(attempt,ctx.now);
      if(attempt.running)attempt.leaseUntil=ctx.now+LEASE_MS;break;
    }
    case 'pause':{
      const attempt=active(state,ctx);settle(attempt,ctx.now);attempt.running=false;attempt.runningSince=null;attempt.leaseUntil=null;break;
    }
    case 'answer':{
      const attempt=active(state,ctx);settle(attempt,ctx.now);
      if(!attempt.running)throw new StudyError('Resume the assessment before answering.');
      const question=questionFor(attempt,action.questionId);
      if(!question.options.some(option=>option.id===action.optionId))throw new StudyError('Unknown answer option.');
      if(attempt.mode!=='mock'&&attempt.answers[question.id])throw new StudyError('This answer has already been confirmed.');
      attempt.answers[question.id]={optionId:action.optionId,...(attempt.mode!=='mock'?{correct:action.optionId===question.correctOption,confirmedAt:ctx.now}:{})};break;
    }
    case 'hint':{
      const attempt=active(state,ctx);settle(attempt,ctx.now);
      if(!attempt.running)throw new StudyError('Resume the assessment before revealing a hint.');
      const question=questionFor(attempt,action.questionId);
      attempt.hintCounts[question.id]=Math.min(question.hints.length,(attempt.hintCounts[question.id]??0)+1);break;
    }
    case 'navigateQuestion':{
      const attempt=active(state,ctx);questionFor(attempt,action.questionId);attempt.currentQuestionId=action.questionId;break;
    }
    case 'finish':{
      const attempt=active(state,ctx);
      if(attempt.id!==action.attemptId)throw new StudyError('Unknown assessment.');
      if(attempt.mode!=='mock'&&attempt.questions.some(q=>!attempt.answers[q.id]))throw new StudyError(`Answer every question before finishing this ${attempt.mode} check.`);
      settle(attempt,ctx.now);
      const answers=Object.fromEntries(attempt.questions.map(q=>[q.id,{...(attempt.answers[q.id]??{optionId:''}),correct:attempt.answers[q.id]?.optionId===q.correctOption}]));
      const correct=Object.values(answers).filter(answer=>answer.correct).length;
      const {running:_running,runningSince:_since,leaseUntil:_lease,controlToken:_token,ownerClientId:_owner,...snapshot}=attempt;
      void _running;void _since;void _lease;void _token;void _owner;
      state.history.push({...snapshot,answers,finishedAt:ctx.now,correct,total:attempt.questions.length,percent:Math.round(correct/attempt.questions.length*100),hintsUsed:Object.values(attempt.hintCounts).reduce((a,b)=>a+b,0)});
      state.activeAttempt=null;break;
    }
    default:throw new StudyError('Unknown action.');
  }
  state.revision=previous.revision+1;return state;
}
export function topicResults(history:FinishedAttempt[]):Record<string,TopicResult> {
  const results:Record<string,TopicResult>={};
  for(const attempt of [...history].sort((a,b)=>a.finishedAt-b.finishedAt)){
    const groups:Record<string,{topic:string;correct:number;total:number}>={};
    for(const question of attempt.questions){const group=groups[question.topicId]??={topic:question.topic,correct:0,total:0};group.total++;if(attempt.answers[question.id]?.correct)group.correct++;}
    for(const [id,result]of Object.entries(groups))results[id]={...result,percent:Math.round(result.correct/result.total*100),attemptId:attempt.id,finishedAt:attempt.finishedAt};
  }
  return results;
}
export function publicState(state:StudyState,clientId:string,now:number):PublicState {
  const view:PublicState={...structuredClone(state),activeAttempt:null,topicResults:topicResults(state.history),serverNow:now};
  const attempt=state.activeAttempt;
  if(attempt){
    const elapsed=elapsedMs(attempt,now);
    const {controlToken,...base}=structuredClone(attempt);
    view.activeAttempt={...base,elapsedMs:elapsed,running:attempt.running&&attempt.leaseUntil!==null&&now<attempt.leaseUntil,remainingMs:attempt.durationMs===null?null:attempt.durationMs-elapsed,...(attempt.ownerClientId===clientId?{controlToken}:{}),questions:attempt.questions.map(question=>{
      const feedback=attempt.mode!=='mock'&&Boolean(attempt.answers[question.id]);
      const {correctOption,options,hints,...rest}=structuredClone(question);
      return {...rest,...(feedback?{correctOption}:{}),options:options.map(({explanation,...option})=>({...option,...(feedback?{explanation}:{})})),hints:hints.slice(0,attempt.hintCounts[question.id]??0),hintCount:attempt.hintCounts[question.id]??0,hintLimit:hints.length};
    })};
  }
  return view;
}
/** New clients synchronize summaries; old clients retain the legacy projection.
 * Avoid cloning complete historical questions into every poll/heartbeat response.
 */
export function compactState(state:StudyState,clientId:string,now:number):CompactPublicState {
 const base=publicState({...state,history:[]},clientId,now);
 return {...base,topicResults:topicResults(state.history),history:state.history.map(attemptSummary)};
}
