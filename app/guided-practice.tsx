import { useState } from 'react';
import { pilotQuestions, pilotRuleId, pilotStepHref, type GuidedQuestion, type PilotReview } from '../content/guided-pilot';
import type { GuidedChecks } from '../lib/types';

function QuestionCheck({ question, label, ruleHref, answer, pending, check }: {
  question: GuidedQuestion;
  label?: string;
  ruleHref: string;
  answer?: GuidedChecks[string];
  pending: boolean;
  check: (questionId: string, optionId: string) => void;
}) {
  const [selected, setSelected] = useState('');
  const checked = question.options.find(option => option.id === answer?.optionId);
  const correct = checked?.id === question.correctOption;
  return (
    <form className="pilot-question" onSubmit={event => {
      event.preventDefault();
      if (selected && !checked && !pending) check(question.id, selected);
    }}>
      {label && <p className="pilot-meta">{label}</p>}
      <h2 id={question.id} tabIndex={-1}>{question.prompt}</h2>
      <fieldset className="answer-options" aria-labelledby={question.id} disabled={pending || !!checked}>
        {question.options.map(option => (
          <label className={`answer-option${(checked?.id ?? selected) === option.id ? ' selected' : ''}`} key={option.id}>
            <input type="radio" name={question.id} value={option.id} checked={(checked?.id ?? selected) === option.id} onChange={() => setSelected(option.id)} />
            <span>{option.text}</span>
          </label>
        ))}
      </fieldset>
      <button className="button" type="submit" disabled={!checked && !selected} aria-disabled={pending || !!checked}>
        {checked ? 'Answer checked' : 'Check answer'}
      </button>
      <div role="status" className={checked ? 'pilot-check-feedback' : undefined}>
        {checked && <><strong>{correct ? 'Correct.' : 'Not quite.'}</strong> {checked.reason}</>}
      </div>
      {checked && !correct && <a href={ruleHref}>Read the exact rule</a>}
    </form>
  );
}

export function GuidedPractice({ checks, pending, check }: {
  checks?: GuidedChecks;
  pending: boolean;
  check: (questionId: string, optionId: string) => void;
}) {
  return pilotQuestions.map((question, index) => (
    <QuestionCheck key={question.id} question={question} label={`Question ${index + 1} of ${pilotQuestions.length}`}
      ruleHref={pilotStepHref(`${pilotRuleId}?from=${question.id}`)} answer={checks?.[question.id]} pending={pending} check={check} />
  ));
}

export function GuidedReview({ review, available, answer, pending, check }: {
  review: PilotReview;
  available: boolean;
  answer?: GuidedChecks[string];
  pending: boolean;
  check: (questionId: string, optionId: string) => void;
}) {
  return (
    <article className="pilot-paper pilot-review">
      <h1 id="guided-review-title" tabIndex={-1}>Optional review</h1>
      {available ? (
        <QuestionCheck key={review.id} question={review} ruleHref={pilotStepHref(`${pilotRuleId}?from=${review.id}`)}
          answer={answer} pending={pending} check={check} />
      ) : <p>This review is not ready yet. You can return to your lesson at any time.</p>}
      <a className="button" href="#home">Back to Study</a>
    </article>
  );
}

export function GuidedPracticeProgress({ checks }: { checks?: GuidedChecks }) {
  let checked = 0, correct = 0;
  for (const question of pilotQuestions) {
    const answer = checks?.[question.id];
    if (!answer) continue;
    checked++;
    if (answer.optionId === question.correctOption) correct++;
  }
  return (
    <section className="pilot-practice-progress" aria-labelledby="guided-practice-progress">
      <h2 id="guided-practice-progress">Guided practice</h2>
      <p><strong>{checked} checked · {correct}/{checked} correct</strong></p>
      <p>Lesson practice only. These answers do not count toward assessments or module completion.</p>
    </section>
  );
}