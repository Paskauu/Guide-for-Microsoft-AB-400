import type {AttemptSummary,CompactPublicState,FinishedAttempt,PublicState} from './types';
import type {Module} from '../content/types';
export function attemptSummary(attempt:FinishedAttempt):AttemptSummary{
 const {questions,answers,hintCounts,currentQuestionId,...summary}=attempt;
 // These detailed fields stay in the immutable stored snapshot, not the summary.
 void hintCounts;void currentQuestionId;
 const answeredCount=questions.filter(q=>{const selected=answers[q.id]?.optionId;return Boolean(selected&&q.options.some(o=>o.id===selected));}).length;
 // Preserve the server's existing completion predicate independently of counts.
 const moduleCheckComplete=attempt.mode==='module'&&questions.every(q=>Boolean(answers[q.id]));
 return {...structuredClone(summary),answeredCount,allAnswered:answeredCount===questions.length,moduleCheckComplete};
}
export function normalizeStudyView(state:PublicState|CompactPublicState):CompactPublicState{
 return {...state,history:state.history.map(attempt=>'questions' in attempt?attemptSummary(attempt):attempt)};
}
/** Same completion criteria as the server. Lesson-check scores are not gates. */
export function moduleCompletionReady(module:Pick<Module,'id'|'lessons'>,studied:string[],history:AttemptSummary[]):boolean{
 return module.lessons.length===5&&module.lessons.every(l=>studied.includes(l.id))&&history.some(a=>a.mode==='module'&&a.moduleIds.length===1&&a.moduleIds[0]===module.id&&a.moduleCheckComplete);
}
