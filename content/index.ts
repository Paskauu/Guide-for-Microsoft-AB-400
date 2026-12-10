import catalog from './catalog.json' with {type:'json'};
import {lessons,moduleQuestions,lessonQuestions,enrichments} from './module-registry.ts';
import type {Module,Question} from './types';
export const modules: Module[] = catalog.modules;
export const coverage = catalog.coverage;
export {lessons,moduleQuestions,lessonQuestions,enrichments};
export const questions: Question[] = [...moduleQuestions,...lessonQuestions];
