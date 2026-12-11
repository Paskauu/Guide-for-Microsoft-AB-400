import { lessonHref, reviewHref, ruleHref } from '../content/guided-lessons.ts';
import type { GuidedLesson } from '../content/guided-types';
import type { Module } from '../content/types';
import type { GuidedChecks } from './types';

export function onwardFrom(modules: Module[], lessonId: string) {
  const moduleIndex = modules.findIndex(module => module.lessons.some(lesson => lesson.id === lessonId));
  if (moduleIndex !== -1) {
    const module = modules[moduleIndex];
    const nextLesson = module.lessons[module.lessons.findIndex(lesson => lesson.id === lessonId) + 1];
    if (nextLesson) return { href: lessonHref(nextLesson.id), label: `Next: ${nextLesson.title}` };
    const nextModule = modules[moduleIndex + 1];
    if (nextModule?.lessons[0]) return {
      href: lessonHref(nextModule.lessons[0].id), label: `Next module: ${nextModule.id} · ${nextModule.title}`,
    };
  }
  return { href: '#path', label: 'Return to the learning path' };
}

export function guidedLocation(guide: GuidedLesson, section: string, reviews?: GuidedChecks) {
  const [example, rule, practice] = guide.steps;
  const question = guide.practice.find(question => question.id === section);
  if (question) return { step: practice, focusId: question.id };

  const feedbackHref = lessonHref(guide.lessonId, section);
  const fromIndex = guide.practice.findIndex(item => ruleHref(guide, item.id) === feedbackHref);
  const from = guide.practice[fromIndex];
  if (from) return {
    step: rule, focusId: from.ruleAnchor,
    feedbackReturn: { href: lessonHref(guide.lessonId, from.id), label: `Back to question ${fromIndex + 1}` },
  };

  const review = guide.reviews.find(item => reviews?.[item.id] && ruleHref(guide, item.id) === feedbackHref);
  if (review) return {
    step: rule, focusId: review.ruleAnchor,
    feedbackReturn: { href: reviewHref(review.id), label: 'Back to review answer' },
  };

  return { step: section ? guide.steps.find(step => step.id === section) : example };
}