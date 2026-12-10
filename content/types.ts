export type Section = {
  id: string;
  title: string;
  minutes: number;
  html: string;
  pause?: string;
};
export type Lesson = {
  id: string;
  moduleId: string;
  title: string;
  minutes: number;
  outcome: string;
  status: "available" | "production";
  objectives: string[];
  sections: Section[];
  sources: { title: string; url: string }[];
  reviewedAt: string;
  version: number;
};
export type Module = {
  id: string;
  title: string;
  minutes: number;
  summary: string;
  lessons: { id: string; title: string; minutes: number }[];
};
export type Question = {
  id: string;
  moduleId: string;
  /** Missing in v0.1 snapshots means module; never rewrite stored snapshots. */
  assessment?: "lesson" | "module";
  lessonId?: string;
  topicId: string;
  topic: string;
  objectives: string[];
  prompt: string;
  options: { id: string; text: string; explanation: string }[];
  correctOption: string;
  hints: string[];
  review: { lessonId: string; sectionId: string };
  sources: { title: string; url: string }[];
  provenance: "Original practice question";
  reviewedAt: string;
  version: number;
};
export type LearningFigure = {
  id: string;
  sectionId: string;
  title: string;
  kind: "flow" | "relationship" | "comparison" | "timeline";
  nodes: { id: string; label: string; detail: string }[];
  edges?: { from: string; to: string; label: string }[];
  caption: string;
  takeaway: string;
};
export type GuidedPractice = {
  id: string;
  sectionId: string;
  title: string;
  objective: string;
  initial: string;
  kind: "trace";
  steps: { title: string; action: string; state: string; explanation: string }[];
  conclusion: string;
};
export type LessonEnrichment = {
  lessonId: string;
  figures: LearningFigure[];
  practices?: GuidedPractice[];
};
