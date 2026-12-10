import test from 'node:test';
import assert from 'node:assert/strict';
import {questionsM13} from '../content/m13.ts';
import {lessonQuestionsM13} from '../content/m13-additions.ts';
import {questionsM14} from '../content/m14.ts';
import {lessonQuestionsM14} from '../content/m14-additions.ts';
import {questionsM15} from '../content/m15.ts';
import {lessonQuestionsM15} from '../content/m15-additions.ts';
import {questionsM16} from '../content/m16.ts';
import {lessonQuestionsM16} from '../content/m16-additions.ts';
import type {Question} from '../content/types.ts';
import type {FinishedAttempt} from '../lib/types.ts';
import {topicResults} from '../lib/study.ts';
const moduleQuestions=[...questionsM13,...questionsM14,...questionsM15,...questionsM16];
const lessonQuestions=[...lessonQuestionsM13,...lessonQuestionsM14,...lessonQuestionsM15,...lessonQuestionsM16];

// Pure synthetic history: these records never reach a repository or hosted API.
function finished(id:string,questions:Question[],at:number,correct:boolean,mode:'module'|'lesson'):FinishedAttempt{
 const frozen=structuredClone(questions);
 return {id,mode,moduleIds:[questions[0].moduleId],...(mode==='lesson'?{lessonId:questions[0].lessonId}:{}),questions:frozen,
  currentQuestionId:questions[0].id,answers:Object.fromEntries(questions.map(q=>[q.id,{optionId:correct?q.correctOption:q.options.find(o=>o.id!==q.correctOption)!.id,correct,confirmedAt:at}])),
  hintCounts:{},startedAt:at-1,finishedAt:at,durationMs:null,elapsedMs:1,correct:correct?questions.length:0,total:questions.length,percent:correct?100:0,hintsUsed:0};
}

test('all twenty new lesson groups replace the same primary subject from module attempts without changing other subjects or snapshots',()=>{
 for(const moduleId of ['M13','M14','M15','M16'])for(let lesson=1;lesson<=5;lesson++){
  const moduleBank=moduleQuestions.filter(q=>q.moduleId===moduleId);
  const ownLesson=lessonQuestions.filter(q=>q.lessonId===`${moduleId}.L${String(lesson).padStart(2,'0')}`);
  assert.ok(moduleBank.length);assert.equal(ownLesson.length,3);
  const first=finished(`${moduleId}-module`,moduleBank,1,true,'module');
  const snapshot=structuredClone(first);
  const before=topicResults([first]);
  const recent=finished(`${moduleId}-lesson`,ownLesson,2,false,'lesson');
  const after=topicResults([first,recent]);
  assert.deepEqual(Object.keys(after).sort(),Object.keys(before).sort(),`${moduleId}: modality must not create another identity for the same subject`);
  const assessed=new Set(ownLesson.map(q=>q.topicId));
  for(const [id,value] of Object.entries(after)){
   assert.equal(value.percent,assessed.has(id)?0:100,id);
   assert.equal(value.attemptId,assessed.has(id)?recent.id:first.id,id);
   assert.equal(value.topic,before[id].topic,id);
  }
  assert.deepEqual(first,snapshot,'calculating a later indicator must not rewrite a frozen result');
 }
});
