import test from 'node:test';
import assert from 'node:assert/strict';
import type { Lesson, Question } from '../content/types.ts';
import type { StudyAction, StudyState } from '../lib/types.ts';
import { applyAction, initialState, publicState, selectQuestions, topicResults } from '../lib/study.ts';

const lessons = [
  { id:'M01-L1', moduleId:'M01', status:'available', sections:[{id:'s1'}] },
  { id:'M01-L2', moduleId:'M01', status:'available', sections:[{id:'s1'}] },
  { id:'M01-L3', moduleId:'M01', status:'production', sections:[] },
  { id:'M02-L1', moduleId:'M02', status:'available', sections:[{id:'s1'}] },
] as Lesson[];
const question = (id:string, moduleId='M01', assessment?:'lesson'|'module', lessonId?:string):Question => ({
  id, moduleId, ...(assessment ? {assessment} : {}), ...(lessonId ? {lessonId} : {}),
  topicId:`${moduleId}-T`, topic:`${moduleId} topic`, objectives:['D1'], prompt:`Question ${id}`,
  options:[{id:'a',text:'A',explanation:'A is correct.'},{id:'b',text:'B',explanation:'B is wrong.'}],
  correctOption:'a', hints:['First prepared hint','Second prepared hint'],
  review:{lessonId:lessonId??`${moduleId}-L1`,sectionId:'s1'}, sources:[],
  provenance:'Original practice question',reviewedAt:'2026-11-17',version:1,
});
const lessonQuestions = ['lesson-a','lesson-b','lesson-c'].map(id=>question(id,'M01','lesson','M01-L1'));
const bank = [question('legacy-module'),question('explicit-module','M01','module'),question('other-module','M02'),
  ...lessonQuestions, question('other-lesson','M01','lesson','M01-L2'),
  question('foreign-parent','M02','lesson','M01-L1'),question('unscoped-lesson','M01','lesson')];
const context = (state:StudyState, now=0, questions=bank, clientId='tab-a') => ({
  now,clientId,controlToken:state.activeAttempt?.controlToken,questions,lessons,random:()=>0,id:()=>`id-${now}`,
});
const startLesson = (state=initialState(), now=0) => applyAction(state,
  {type:'start',mode:'lesson',moduleIds:['M01'],lessonId:'M01-L1'} as StudyAction,context(state,now));

test('module and mock selection excludes lesson-only items while retaining legacy module items',()=>{
  assert.deepEqual(selectQuestions(bank,['M01'],2,()=>0).map(q=>q.id).sort(),['explicit-module','legacy-module']);
  assert.throws(()=>selectQuestions(bank,['M01'],3,()=>0),/available/i);
  const state=applyAction(initialState(),{type:'start',mode:'module',moduleIds:['M01']},context(initialState()));
  assert.deepEqual(state.activeAttempt!.questions.map(q=>q.id).sort(),['explicit-module','legacy-module']);
});

test('lesson start selects all exact scoped items in shuffled order and preserves its origin',()=>{
  const state=startLesson();
  assert.deepEqual(state.activeAttempt!.questions.map(q=>q.id),['lesson-b','lesson-c','lesson-a']);
  assert.equal(state.activeAttempt!.mode,'lesson');
  assert.equal(state.activeAttempt!.lessonId,'M01-L1');
  assert.equal(state.activeAttempt!.durationMs,null);
  assert.equal(state.activeAttempt!.currentQuestionId,'lesson-b');
  assert.notEqual(state.activeAttempt!.questions[0],lessonQuestions[1]);
});

test('lesson start rejects unavailable, unknown, missing and mismatched lesson associations',()=>{
  const invalid = [
    {moduleIds:['M01']},
    {moduleIds:['M01'],lessonId:'M01-L3'},
    {moduleIds:['M01'],lessonId:'unknown'},
    {moduleIds:['M02'],lessonId:'M01-L1'},
    {moduleIds:['M01','M02'],lessonId:'M01-L1'},
    {moduleIds:[],lessonId:'M01-L1'},
    {moduleIds:['M01'],lessonId:4},
  ];
  for(const input of invalid) assert.throws(()=>applyAction(initialState(),
    {type:'start',mode:'lesson',...input} as StudyAction,context(initialState())));
  assert.throws(()=>applyAction(initialState(),
    {type:'start',mode:'lesson',moduleIds:['M01'],lessonId:'M01-L1'} as StudyAction,
    context(initialState(),0,bank.filter(q=>!lessonQuestions.some(item=>item.id===q.id)))),/available|questions/i);
});

test('lesson confirmation reveals all option explanations and locks only its answered question',()=>{
  let state=startLesson();
  const first=state.activeAttempt!.questions[0];
  const before=publicState(state,'tab-a',0).activeAttempt!;
  assert.equal(before.questions[0].correctOption,undefined);
  assert.ok(before.questions[0].options.every(option=>option.explanation===undefined));
  state=applyAction(state,{type:'answer',questionId:first.id,optionId:'b'},context(state,1));
  const view=publicState(state,'tab-a',1).activeAttempt!;
  assert.deepEqual(view.answers[first.id],{optionId:'b',correct:false,confirmedAt:1});
  assert.equal(view.questions[0].correctOption,'a');
  assert.deepEqual(view.questions[0].options.map(option=>option.explanation),['A is correct.','B is wrong.']);
  assert.equal(view.questions[1].correctOption,undefined);
  assert.ok(view.questions[1].options.every(option=>option.explanation===undefined));
  assert.throws(()=>applyAction(state,{type:'answer',questionId:first.id,optionId:'a'},context(state,2)),/confirmed/i);
});

test('lesson finish requires every answer, counts capped hints without penalty and is idempotent',()=>{
  let state=startLesson();
  const attemptId=state.activeAttempt!.id;
  assert.throws(()=>applyAction(state,{type:'finish',attemptId},context(state,1)),/answer/i);
  for(const q of state.activeAttempt!.questions){
    for(let i=0;i<3;i++) state=applyAction(state,{type:'hint',questionId:q.id},context(state,2));
    const view=publicState(state,'tab-a',2).activeAttempt!.questions.find(item=>item.id===q.id)!;
    assert.equal(view.hintCount,2);
    assert.deepEqual(view.hints,['First prepared hint','Second prepared hint']);
    state=applyAction(state,{type:'answer',questionId:q.id,optionId:'a'},context(state,3));
  }
  state=applyAction(state,{type:'finish',attemptId},context(state,4));
  assert.equal(state.history[0].mode,'lesson');
  assert.equal(state.history[0].lessonId,'M01-L1');
  assert.equal(state.history[0].percent,100);
  assert.equal(state.history[0].hintsUsed,6);
  assert.equal(state.history[0].questions[0].assessment,'lesson');
  assert.equal(applyAction(state,{type:'finish',attemptId},context(state,5)),state);
});

test('mock keeps final-only correction and counts missing answers incorrect with a mixed bank',()=>{
  let state=applyAction(initialState(),{type:'start',mode:'mock',moduleIds:['M01'],count:2,durationMinutes:30},context(initialState()));
  const q=state.activeAttempt!.questions[0];
  state=applyAction(state,{type:'answer',questionId:q.id,optionId:'b'},context(state,1));
  state=applyAction(state,{type:'answer',questionId:q.id,optionId:'a'},context(state,2));
  assert.equal(publicState(state,'tab-a',2).activeAttempt!.questions[0].correctOption,undefined);
  assert.equal(state.activeAttempt!.answers[q.id].correct,undefined);
  assert.equal(state.activeAttempt!.durationMs,1_800_000);
  state=applyAction(state,{type:'finish',attemptId:state.activeAttempt!.id},context(state,3));
  assert.equal(state.history[0].correct,1);
  assert.equal(state.history[0].total,2);
  assert.equal(state.history[0].percent,50);
  assert.equal(state.history[0].answers[state.history[0].questions[1].id].correct,false);
});

test('default mock uses fifty module questions for one hundred minutes even with a lesson pool',()=>{
  const fullBank=[...Array.from({length:50},(_,i)=>question(`module-${i}`)),...lessonQuestions];
  const state=applyAction(initialState(),{type:'start',mode:'mock',moduleIds:['M01']},context(initialState(),0,fullBank));
  assert.equal(state.activeAttempt!.questions.length,50);
  assert.ok(state.activeAttempt!.questions.every(q=>q.assessment===undefined));
  assert.equal(state.activeAttempt!.durationMs,6_000_000);
});

test('finishing a lesson retains old active and finished snapshots, completed modules and absent topics',()=>{
  const oldBank=[question('legacy-a'),question('legacy-b','M02')];
  let state=applyAction(initialState(),{type:'start',mode:'mock',moduleIds:['M01','M02'],count:2},context(initialState(),0,oldBank));
  for(const q of state.activeAttempt!.questions) state=applyAction(state,{type:'answer',questionId:q.id,optionId:'a'},context(state,1,oldBank));
  state=applyAction(state,{type:'finish',attemptId:state.activeAttempt!.id},context(state,2,oldBank));
  state.completedModuleIds=['M01'];
  const oldSnapshot=structuredClone(state.history[0]);
  state=applyAction(state,{type:'start',mode:'module',moduleIds:['M01']},context(state,3,[question('legacy-a')]));
  const changedBank=[{...question('legacy-a','M01','lesson','M01-L1'),version:9,correctOption:'b'},...bank];
  state=applyAction(state,{type:'answer',questionId:'legacy-a',optionId:'a'},context(state,4,changedBank));
  assert.equal(state.activeAttempt!.questions[0].assessment,undefined);
  assert.equal(state.activeAttempt!.questions[0].version,1);
  state=applyAction(state,{type:'finish',attemptId:state.activeAttempt!.id},context(state,5,changedBank));
  const finishedLegacy=structuredClone(state.history[1]);
  state=startLesson(state,6);
  for(const q of state.activeAttempt!.questions) state=applyAction(state,{type:'answer',questionId:q.id,optionId:'b'},context(state,7));
  state=applyAction(state,{type:'finish',attemptId:state.activeAttempt!.id},context(state,8));
  assert.deepEqual(state.history[0],oldSnapshot);
  assert.deepEqual(state.history[1],finishedLegacy);
  assert.deepEqual(state.completedModuleIds,['M01']);
  assert.equal(topicResults(state.history)['M01-T'].percent,0);
  assert.equal(topicResults(state.history)['M01-T'].attemptId,'id-6');
  assert.equal(topicResults(state.history)['M02-T'].percent,100);
});

test('a lesson result cannot satisfy module completion even with all lessons studied',()=>{
  let state=startLesson();
  for(const q of state.activeAttempt!.questions) state=applyAction(state,{type:'answer',questionId:q.id,optionId:'a'},context(state,1));
  state=applyAction(state,{type:'finish',attemptId:state.activeAttempt!.id},context(state,2));
  const moduleLessons=Array.from({length:5},(_,i)=>({...lessons[0],id:`M01-L${i+1}`}));
  state.studiedLessonIds=moduleLessons.map(lesson=>lesson.id);
  assert.throws(()=>applyAction(state,{type:'completeModule',moduleId:'M01'},{...context(state,3),lessons:moduleLessons}),/module assessment/i);
});
