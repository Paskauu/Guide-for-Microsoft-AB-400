import { guidedReviews } from '../content/guided-lessons.ts';
import type { GuidedReviewCase } from '../content/guided-types';
import type { StudyState } from './types.ts';

type ReviewEvidence = Pick<StudyState, 'guidedChecks' | 'guidedReviewChecks'>;

function localDay(time: number) {
  const date = new Date(time);
  return date.getFullYear() * 10_000 + (date.getMonth() + 1) * 100 + date.getDate();
}

function dueSince(state: ReviewEvidence, review: GuidedReviewCase, now: number) {
  const practice = state.guidedChecks?.[review.practiceId];
  if (practice && !state.guidedReviewChecks?.[review.id] && localDay(practice.checkedAt) < localDay(now)) {
    return practice.checkedAt;
  }
}

export function isGuidedReviewDue(state: ReviewEvidence, review: GuidedReviewCase, now: number) {
  return dueSince(state, review, now) !== undefined;
}

export function oldestGuidedReview(state: ReviewEvidence, now: number) {
  let oldest: GuidedReviewCase | undefined;
  let earliest = Infinity;
  for (const review of guidedReviews) {
    const since = dueSince(state, review, now);
    if (since !== undefined && since < earliest) {
      earliest = since;
      oldest = review;
    }
  }
  return oldest;
}