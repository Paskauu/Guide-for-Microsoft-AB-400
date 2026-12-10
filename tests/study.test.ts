import test from 'node:test';
import assert from 'node:assert/strict';
import type { Question, Lesson } from '../content/types.ts';
import { initialState, applyAction, publicState, topicResults, elapsedMs, selectQuestions } from '../lib/study.ts';

const questions: Question[] = ['M01', 'M02', 'M03'].flatMap(moduleId => Array.from({length: 4}, (_, i) => ({
  id: `${moduleId}-Q${i}`, moduleId, topicId: `${moduleId}-T`, topic: `${moduleId} topic`, objectives: ['D1'],
  prompt: `Question ${i}`, options: [{id:'a',text:'A',explanation:'A is correct.'},{id:'b',text:'B',explanation:'B is wrong.'}],
  correctOption:'a',hints:['first','second'], review:{lessonId:`${moduleId}-L1`,sectionId:'s1'},sources:[],
  provenance:'Original practice question' as const,reviewedAt:'2026-11-16',version:1,
})));
const lessons = Array.from({length:5},(_,i)=>({id:`M01-L${i+1}`,moduleId:'M01',status:'available',sections:[{id:'s1'}]})) as Lesson[];
const ctx = (now=0, clientId='tab-a', controlToken?:string) => ({now,clientId,controlToken,questions,lessons,random:()=>0.4,id:()=>`id-${now}`});
const start = (mode:'mock'|'module'='mock', count=3, durationMinutes:number|null=100) => applyAction(initialState(),{type:'start',mode,moduleIds:mode==='module'?['M01']:['M01','M02'],count,durationMinutes},ctx());
const activeCtx = (state:ReturnType<typeof initialState>,now:number,clientId='tab-a') => ctx(now,clientId,state.activeAttempt?.controlToken);

test('selection rejects invalid count and insufficient unique questions without padding',()=>{
  for(const count of [0,-1,1.5,Infinity,13]) assert.throws(()=>selectQuestions(questions,['M01','M02','M03'],count,()=>0.4));
  const selected=selectQuestions([...questions,questions[0]],['M01','M02','M03'],10,()=>0.4);
  assert.equal(new Set(selected.map(q=>q.id)).size,10);
  const counts=['M01','M02','M03'].map(id=>selected.filter(q=>q.moduleId===id).length);
  assert.ok(Math.max(...counts)-Math.min(...counts)<=1);
});
test('mock default count cannot exceed available bank and duration is independent',()=>{
  assert.throws(()=>applyAction(initialState(),{type:'start',mode:'mock',moduleIds:['M01']},ctx()),/available|available|dispon/i);
  const state=start('mock',2,30);
  assert.equal(state.activeAttempt?.durationMs,1800000);
  assert.equal(start('mock',2,null).activeAttempt?.durationMs,null);
});
test('mock API projection hides answers, explanations and unrevealed hints even after answer',()=>{
  let state=start();
  const id=state.activeAttempt!.questions[0].id;
  state=applyAction(state,{type:'answer',questionId:id,optionId:'b'},activeCtx(state,1000));
  const view=publicState(state,'tab-a',1000);
  assert.equal(JSON.stringify(view.activeAttempt).includes('correctOption'),false);
  assert.equal(JSON.stringify(view.activeAttempt).includes('explanation'),false);
  assert.equal(JSON.stringify(view.activeAttempt).includes('first'),false);
  assert.equal(view.activeAttempt!.answers[id].correct,undefined);
});
test('module confirmation gives complete feedback and locks the confirmed answer',()=>{
  let state=start('module');
  const id=state.activeAttempt!.questions[0].id;
  state=applyAction(state,{type:'answer',questionId:id,optionId:'b'},activeCtx(state,1000));
  const view=publicState(state,'tab-a',1000);
  assert.equal(view.activeAttempt!.answers[id].correct,false);
  assert.equal(view.activeAttempt!.questions[0].options[0].explanation,'A is correct.');
  assert.throws(()=>applyAction(state,{type:'answer',questionId:id,optionId:'a'},activeCtx(state,1500)),/confirmed|confirmad/i);
  assert.equal(publicState(state,'tab-a',1000).activeAttempt!.questions[1].correctOption,undefined);
});
test('heartbeat lease counts at most 30 seconds when the client disappears',()=>{
  let state=start();
  assert.equal(elapsedMs(state.activeAttempt!,90000),30000);
  state=applyAction(state,{type:'heartbeat'},activeCtx(state,20000));
  assert.equal(elapsedMs(state.activeAttempt!,100000),50000);
  state=applyAction(state,{type:'heartbeat'},activeCtx(state,100000));
  assert.equal(state.activeAttempt!.running,false);
  assert.equal(elapsedMs(state.activeAttempt!,200000),50000);
});
test('pause freezes elapsed and negative remaining time survives pause and explicit resume',()=>{
  let state=start('mock',2,0.01);
  state=applyAction(state,{type:'pause'},activeCtx(state,1000));
  assert.equal(publicState(state,'tab-a',100000).activeAttempt!.remainingMs,-400);
  state=applyAction(state,{type:'resume'},ctx(100000,'tab-b'));
  assert.equal(elapsedMs(state.activeAttempt!,100200),1200);
  assert.equal(publicState(state,'tab-b',100200).activeAttempt!.remainingMs,-600);
});
test('takeover rotates control and rejects stale-tab writes',()=>{
  const first=start();
  const state=applyAction(first,{type:'resume'},ctx(1000,'tab-b'));
  assert.notEqual(first.activeAttempt!.controlToken,state.activeAttempt!.controlToken);
  assert.equal(publicState(state,'tab-a',1000).activeAttempt!.controlToken,undefined);
  assert.throws(()=>applyAction(state,{type:'pause'},activeCtx(first,2000)),/control|contro/i);
});
test('hints reveal progressively, stop at prepared hints, and never penalize score',()=>{
  let state=start('module');
  for(const question of state.activeAttempt!.questions){
    state=applyAction(state,{type:'hint',questionId:question.id},activeCtx(state,1));
    state=applyAction(state,{type:'hint',questionId:question.id},activeCtx(state,2));
    state=applyAction(state,{type:'hint',questionId:question.id},activeCtx(state,3));
    assert.equal(state.activeAttempt!.hintCounts[question.id],2);
    state=applyAction(state,{type:'answer',questionId:question.id,optionId:'a'},activeCtx(state,4));
  }
  state=applyAction(state,{type:'finish',attemptId:state.activeAttempt!.id},activeCtx(state,5));
  assert.equal(state.history[0].percent,100);
  assert.equal(state.history[0].hintsUsed,state.history[0].questions.length*2);
});
test('module finish requires every answer and is idempotent with immutable question snapshot',()=>{
  let state=start('module');
  const attemptId=state.activeAttempt!.id;
  assert.throws(()=>applyAction(state,{type:'finish',attemptId},activeCtx(state,1)),/answer|respond/i);
  for(const q of state.activeAttempt!.questions) state=applyAction(state,{type:'answer',questionId:q.id,optionId:'a'},activeCtx(state,2));
  state=applyAction(state,{type:'finish',attemptId},activeCtx(state,3));
  const repeated=applyAction(state,{type:'finish',attemptId},ctx(4));
  assert.equal(repeated.history.length,1);
  assert.equal(repeated.history[0].questions[0].version,1);
  assert.equal(repeated.history[0].percent,100);
  assert.equal(repeated.activeAttempt,null);
});
test('mock may finish early with unanswered questions counted incorrect and retained for review',()=>{
 let state=start();const first=state.activeAttempt!.questions[0];const total=state.activeAttempt!.questions.length;
 state=applyAction(state,{type:'answer',questionId:first.id,optionId:'a'},activeCtx(state,1));
 state=applyAction(state,{type:'finish',attemptId:state.activeAttempt!.id},activeCtx(state,2));
 assert.equal(state.history[0].correct,1);assert.equal(state.history[0].total,total);
 assert.equal(state.history[0].answers[state.history[0].questions[1].id]?.correct,false);
 assert.equal(state.history[0].questions.length,total);
});
test('latest topic indicator replaces prior result and retains absent topics',()=>{
  let state=start();
  for(const q of state.activeAttempt!.questions) state=applyAction(state,{type:'answer',questionId:q.id,optionId:'a'},activeCtx(state,1));
  state=applyAction(state,{type:'finish',attemptId:state.activeAttempt!.id},activeCtx(state,2));
  state=applyAction(state,{type:'start',mode:'mock',moduleIds:['M01'],count:2},ctx(3));
  for(const q of state.activeAttempt!.questions) state=applyAction(state,{type:'answer',questionId:q.id,optionId:'b'},activeCtx(state,4));
  state=applyAction(state,{type:'finish',attemptId:state.activeAttempt!.id},activeCtx(state,5));
  assert.equal(topicResults(state.history)['M01-T'].percent,0);
  assert.equal(topicResults(state.history)['M02-T'].percent,100);
});
test('completion requires all five studied lessons and answered module assessment with no score threshold',()=>{
  let state=initialState();
  assert.throws(()=>applyAction(state,{type:'completeModule',moduleId:'M01'},ctx()));
  for(const lesson of lessons) state=applyAction(state,{type:'markStudied',lessonId:lesson.id,studied:true},ctx());
  assert.throws(()=>applyAction(state,{type:'completeModule',moduleId:'M01'},ctx()));
  state=applyAction(state,{type:'start',mode:'module',moduleIds:['M01']},ctx());
  for(const q of state.activeAttempt!.questions) state=applyAction(state,{type:'answer',questionId:q.id,optionId:'b'},activeCtx(state,1));
  state=applyAction(state,{type:'finish',attemptId:state.activeAttempt!.id},activeCtx(state,2));
  state=applyAction(state,{type:'completeModule',moduleId:'M01'},ctx(3));
  assert.deepEqual(state.completedModuleIds,['M01']);
  assert.equal(state.history[0].percent,0);
});
test('reading positions and studied markers reject unavailable or unknown content',()=>{
  const state=applyAction(initialState(),{type:'savePlace',lessonId:'M01-L1',sectionId:'s1'},ctx());
  assert.deepEqual(state.readingPosition,{lessonId:'M01-L1',sectionId:'s1'});
  assert.throws(()=>applyAction(state,{type:'savePlace',lessonId:'M01-L1',sectionId:'bogus'},ctx()));
  assert.throws(()=>applyAction(state,{type:'markStudied',lessonId:'M99-L1',studied:true},ctx()));
});
test('active question resumes across devices and rejects navigation outside the attempt',()=>{
  let state=start();
  assert.equal(state.activeAttempt!.currentQuestionId,state.activeAttempt!.questions[0].id);
  const next=state.activeAttempt!.questions[1].id;
  state=applyAction(state,{type:'navigateQuestion',questionId:next},activeCtx(state,1000));
  state=applyAction(state,{type:'resume'},ctx(2000,'tab-b'));
  assert.equal(publicState(state,'tab-b',2000).activeAttempt!.currentQuestionId,next);
  assert.throws(()=>applyAction(state,{type:'navigateQuestion',questionId:'foreign-question'},activeCtx(state,3000,'tab-b')));
});
