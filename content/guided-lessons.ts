import { guidedM01 } from './guided-m01.ts';
import { guidedM02 } from './guided-m02.ts';
import { guidedM03 } from './guided-m03.ts';
import { guidedM04 } from './guided-m04.ts';
import { guidedM05 } from './guided-m05.ts';
import { guidedM06 } from './guided-m06.ts';
import { guidedM07 } from './guided-m07.ts';
import { guidedM08 } from './guided-m08.ts';
import { guidedM03L01 } from './guided-pilot.ts';
import { guidedM03L02 } from './guided-m03-l02.ts';
import { lessonQuestions, moduleQuestions } from './module-registry.ts';
import type { GuidedLesson, GuidedLessonSpec, GuidedPracticeQuestion } from './guided-types';

const bank = new Map([...lessonQuestions, ...moduleQuestions].map(question => [question.id, question]));

function resolveGuidedLesson(spec: GuidedLessonSpec): GuidedLesson {
  const practice = spec.practice.map((item): GuidedPracticeQuestion => {
    if (!('questionId' in item)) return item;
    const question = bank.get(item.questionId);
    if (!question || question.review.lessonId !== spec.lessonId) {
      throw new Error(`${spec.lessonId}: no matching bank question ${item.questionId}`);
    }
    return {
      id: question.id, prompt: question.prompt, correctOption: question.correctOption, ruleAnchor: item.ruleAnchor,
      options: question.options.map(({ id, text, explanation }) => ({ id, text, reason: explanation })),
    };
  });
  const reviews = spec.reviews.map(review => {
    const question = practice.find(item => item.id === review.practiceId);
    if (!question) throw new Error(`${spec.lessonId}: ${review.id} has no matching practice check`);
    return { ...review, lessonId: spec.lessonId, ruleAnchor: question.ruleAnchor };
  });
  return { ...spec, practice, reviews };
}

const guidedLessons = [...guidedM01, ...guidedM02, guidedM03L01, guidedM03L02, ...guidedM03, ...guidedM04, ...guidedM05, ...guidedM06, ...guidedM07, ...guidedM08].map(resolveGuidedLesson);
export const guidedByLesson = new Map(guidedLessons.map(lesson => [lesson.lessonId, lesson]));
export const guidedQuestions = guidedLessons.flatMap(lesson => lesson.practice);
export const guidedReviews = guidedLessons.flatMap(lesson => lesson.reviews);

export const lessonHref = (lessonId: string, section?: string) => `#lesson/${lessonId}${section ? `/${section}` : ''}`;
export const reviewHref = (id: string) => `#review/${id}`;
export const ruleHref = (lesson: GuidedLesson, questionId: string) => lessonHref(lesson.lessonId, `${lesson.steps[1].id}?from=${questionId}`);