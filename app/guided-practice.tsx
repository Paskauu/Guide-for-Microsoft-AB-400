import { useState } from 'react';
import { pilotQuestions, pilotRuleId, pilotStepHref } from '../content/guided-pilot';
import type { GuidedChecks } from '../lib/types';

type Question = (typeof pilotQuestions)[number];

function PracticeQuestion({ question, number, answer, pending, check }: {
  question: Question;
  number: number;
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
      <p className="pilot-meta">Question {number} of {pilotQuestions.length}</p>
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
      {checked && !correct && <a href={pilotStepHref(`${pilotRuleId}?from=${question.id}`)}>Read the exact rule</a>}
    </form>
  );
}

export function GuidedPractice({ checks, pending, check }: {
  checks?: GuidedChecks;
  pending: boolean;
  check: (questionId: string, optionId: string) => void;
}) {
  return pilotQuestions.map((question, index) => (
    <PracticeQuestion key={question.id} question={question} number={index + 1} answer={checks?.[question.id]} pending={pending} check={check} />
  ));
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