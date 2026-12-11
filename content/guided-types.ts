import type { Section } from './types';

export type GuidedQuestion = {
  id: string;
  prompt: string;
  correctOption: string;
  options: readonly { id: string; text: string; reason: string }[];
};

type GuidedStep = Pick<Section, 'id' | 'title' | 'html'> & { label: string; eyebrow: string };
type PracticeSpec = ({ questionId: string } | GuidedQuestion) & { ruleAnchor: string };
type ReviewSpec = GuidedQuestion & { practiceId: string };

export type WorkedObject = {
  label: string;
  title: string;
} & (
  | { kind: 'comparison'; reference: string; rows: readonly { label: string; before: string; after: string }[] }
  | { kind: 'sequence'; items: readonly { label: string; detail: string }[] }
);

export type GuidedLessonSpec = {
  lessonId: string;
  title: string;
  accent?: string;
  topic: string;
  lead: string;
  steps: readonly [example: GuidedStep, rule: GuidedStep, practice: GuidedStep];
  worked: WorkedObject;
  result: string;
  context?: string;
  depth?: { label: string; html: string };
  practice: readonly [prediction: PracticeSpec, variation: PracticeSpec];
  reviews: readonly [ReviewSpec, ReviewSpec];
};

export type GuidedPracticeQuestion = GuidedQuestion & { ruleAnchor: string };
export type GuidedReviewCase = GuidedQuestion & {
  lessonId: string;
  practiceId: string;
  ruleAnchor: string;
};
export type GuidedLesson = Omit<GuidedLessonSpec, 'practice' | 'reviews'> & {
  practice: readonly GuidedPracticeQuestion[];
  reviews: readonly GuidedReviewCase[];
};
