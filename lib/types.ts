import type { Question } from '../content/types';

export type Theme = 'system' | 'light' | 'dark';
export type Answer = { optionId: string; correct?: boolean; confirmedAt?: number };
export type ActiveAttempt = {
  id: string; mode: 'lesson' | 'module' | 'mock'; moduleIds: string[]; lessonId?: string; questions: Question[]; currentQuestionId:string;
  answers: Record<string, Answer>; hintCounts: Record<string, number>;
  startedAt: number; durationMs: number | null; elapsedMs: number;
  running: boolean; runningSince: number | null; leaseUntil: number | null;
  ownerClientId: string; controlToken: string;
};
export type FinishedAttempt = Omit<ActiveAttempt, 'running' | 'runningSince' | 'leaseUntil' | 'controlToken' | 'ownerClientId'> & {
  finishedAt: number; correct: number; total: number; percent: number; hintsUsed: number;
};
export type GuidedChecks = Record<string, { optionId: string; checkedAt: number }>;
export type StudyState = {
  revision: number; theme: Theme; studiedLessonIds: string[];
  readingPosition: {lessonId: string; sectionId: string} | null;
  completedModuleIds: string[]; activeAttempt: ActiveAttempt | null; history: FinishedAttempt[];
  guidedChecks?: GuidedChecks;
  guidedReviewChecks?: GuidedChecks;
};
export type PublicQuestion = Omit<Question, 'correctOption' | 'options' | 'hints'> & {
  correctOption?: string; options: {id: string; text: string; explanation?: string}[];
  hints: string[]; hintCount: number; hintLimit: number;
};
export type PublicAttempt = Omit<ActiveAttempt, 'questions' | 'controlToken'> & {
  questions: PublicQuestion[]; controlToken?: string; remainingMs: number | null;
};
export type TopicResult = {topic: string; correct: number; total: number; percent: number; attemptId: string; finishedAt: number};
export type PublicState = Omit<StudyState, 'activeAttempt'> & {
  activeAttempt: PublicAttempt | null; topicResults: Record<string, TopicResult>; serverNow: number;
};
export type AttemptSummary = Omit<FinishedAttempt,'questions'|'answers'|'hintCounts'|'currentQuestionId'> & {answeredCount:number;allAnswered:boolean;moduleCheckComplete:boolean};
/** Versioned transport only. Persisted StudyState and finished snapshots stay unchanged. */
export type CompactPublicState = Omit<PublicState,'history'> & {history:AttemptSummary[]};
export type StudyAction =
  | {type:'setTheme'; theme:Theme}
  | {type:'markStudied'; lessonId:string; studied:boolean}
  | {type:'savePlace'; lessonId:string; sectionId:string}
  | {type:'completeModule'; moduleId:string}
  | {type:'checkGuided'; questionId:string; optionId:string}
  | {type:'checkGuidedReview'; questionId:string; optionId:string}
  | {type:'start'; mode:'lesson'|'module'|'mock'; moduleIds:string[]; lessonId?:string; count?:number; durationMinutes?:number|null}
  | {type:'answer'; questionId:string; optionId:string}
  | {type:'hint'; questionId:string}
  | {type:'navigateQuestion'; questionId:string}
  | {type:'pause'|'resume'|'heartbeat'}
  | {type:'finish'; attemptId:string};
