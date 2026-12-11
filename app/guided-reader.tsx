import { useState, type ReactNode } from 'react';
import { ArrowRight, FileText } from 'lucide-react';
import { lessonHref, reviewHref } from '../content/guided-lessons';
import type { GuidedLesson, GuidedReviewCase, WorkedObject } from '../content/guided-types';
import type { Lesson } from '../content/types';
import './guided-pilot.css';

type Step = GuidedLesson['steps'][number];
export type Onward = { href: string; label: string };
const stepNumber = (index: number) => String(index + 1).padStart(2, '0');
const guidedTitle = (guide: GuidedLesson) => [guide.title, guide.accent].filter(Boolean).join(' ');

function WorkedExample({ worked, preview = false }: { worked: WorkedObject; preview?: boolean }) {
  const [after, setAfter] = useState(false);
  if (worked.kind === 'sequence') return (
    <section className="pilot-record" aria-label={worked.label}>
      <div className="pilot-record-top">{worked.label}</div>
      <div className="pilot-record-body">
        <h2>{worked.title}</h2>
        <ol className="worked-sequence">{worked.items.map(item => <li key={item.label}><strong>{item.label}</strong> {item.detail}</li>)}</ol>
      </div>
    </section>
  );
  const caption = `${worked.label} ${worked.reference}`;
  const changed = worked.rows.filter(row => row.before !== row.after).map(row => row.label).join(', ');
  if (!preview) return (
    <figure className="pilot-record worked-comparison" aria-label={caption}>
      <table>
        <caption className="pilot-record-top">{caption}</caption>
        <thead><tr><th scope="col">Field</th><th scope="col">Before</th><th scope="col">After</th></tr></thead>
        <tbody>{worked.rows.map(row => (
          <tr key={row.label}>
            <th scope="row">{row.label}</th><td>{row.before}</td>
            <td className={row.after !== row.before ? 'worked-changed' : undefined}>
              {row.after}{row.after !== row.before && <strong className="worked-change-label">Changed</strong>}
            </td>
          </tr>
        ))}</tbody>
      </table>
      <div className="worked-stack">
        <figcaption className="pilot-record-top">{caption}</figcaption>
        {(['before', 'after'] as const).map(state => (
          <section className="pilot-record-body" key={state}>
            <h2>{state === 'before' ? 'Before' : 'After'}</h2>
            <dl>{worked.rows.map(row => <div key={row.label}>
              <dt>{row.label}</dt><dd>{row[state]}{state === 'after' && row.before !== row.after && <span className="pilot-change">Changed</span>}</dd>
            </div>)}</dl>
          </section>
        ))}
      </div>
    </figure>
  );
  return (
    <section className="pilot-record" aria-label={`Sample ${caption.toLowerCase().replace(worked.reference.toLowerCase(), worked.reference)}`}>
      <div className="pilot-record-top"><span><FileText size={15} aria-hidden="true" /> {worked.label}</span><span>{worked.reference}</span></div>
      <div className="pilot-record-body">
        <h2>{worked.title}</h2>
        <div className="pilot-toggle" role="group" aria-label="Compare before and after the update">
          <button type="button" aria-pressed={!after} onClick={() => setAfter(false)}>Before</button>
          <button type="button" aria-pressed={after} onClick={() => setAfter(true)}>After</button>
        </div>
        <dl>{worked.rows.map(row => <div key={row.label}>
          <dt>{row.label}</dt><dd>{after ? row.after : row.before}{after && row.before !== row.after && <span className="pilot-change">Changed</span>}</dd>
        </div>)}</dl>
        <p className="pilot-meta" role="status">{after ? `After the update · ${changed} changed` : 'Before the update'} · Sample record</p>
      </div>
    </section>
  );
}

export function StudyHome({ lesson, guide, resume, onward, review, reviewTitle }: {
  lesson: Lesson;
  guide?: GuidedLesson;
  resume?: { href: string; title: string };
  onward: Onward;
  review?: GuidedReviewCase;
  reviewTitle?: string;
}) {
  const roadmap = guide?.steps ?? lesson.sections.slice(0, 3).map(section => ({ id: section.id, label: section.title }));
  const upNext = roadmap[0];
  return (
    <>
      <section className="pilot-hero" aria-labelledby="study-title">
        <div>
          <p className="pilot-meta">{guide ? `Guided lesson · ${guide.topic}` : `Lesson · ${lesson.id}`}</p>
          <h1 id="study-title" tabIndex={-1}>{guide?.title ?? lesson.title}{guide?.accent && <> <span>{guide.accent}</span></>}</h1>
          <p className="pilot-lead">{guide?.lead ?? lesson.outcome}</p>
          <a className="button primary" href={resume?.href ?? lessonHref(lesson.id, guide?.steps[0].id)}>
            {resume ? 'Continue lesson' : 'Start lesson'} <ArrowRight size={17} aria-hidden="true" />
          </a>
          <p className="pilot-meta">{resume ? `Saved place: ${resume.title}` : `Up next: ${upNext.label}`}</p>
        </div>
        {guide && <WorkedExample key={lesson.id} worked={guide.worked} preview />}
      </section>
      <div className="study-roadmaps">
        <section className="pilot-roadmap" aria-labelledby="pilot-roadmap-title">
          <div className="pilot-roadmap-heading">
            <h2 id="pilot-roadmap-title">In this lesson</h2>
            <a href="#path">View learning path <ArrowRight size={16} aria-hidden="true" /></a>
          </div>
          <ol>
            {roadmap.map((step, index) => {
              const href = lessonHref(lesson.id, step.id);
              const current = resume ? href === resume.href : index === 0;
              return <li key={step.id}><a href={href} aria-current={current ? 'location' : undefined}><span aria-hidden="true">{stepNumber(index)}</span>{step.label}</a></li>;
            })}
            {resume && !roadmap.some(step => lessonHref(lesson.id, step.id) === resume.href) && (
              <li><a href={resume.href} aria-current="location"><span aria-hidden="true">{stepNumber(roadmap.length)}</span>{resume.title}</a></li>
            )}
            <li><a href={onward.href}><span aria-hidden="true">{stepNumber(roadmap.length + (resume && !roadmap.some(step => lessonHref(lesson.id, step.id) === resume.href) ? 1 : 0))}</span>{onward.label}</a></li>
          </ol>
        </section>
        {review && (
          <section className="pilot-roadmap" aria-labelledby="guided-review-offer">
            <p className="pilot-meta">One recall question</p>
            <div className="pilot-roadmap-heading"><h2 id="guided-review-offer">Optional review</h2></div>
            <p>Try a different case for {reviewTitle}. Your saved place stays where it is.</p>
            <a className="button" href={reviewHref(review.id)}>Start review</a>
          </section>
        )}
      </div>
    </>
  );
}

export function GuidedReadingLayout({ guide, step, children }: { guide: GuidedLesson; step?: Step; children: ReactNode }) {
  const stepIndex = guide.steps.findIndex(item => item.id === step?.id);
  return (
    <div className="pilot-reader" data-guided-lesson={guide.lessonId}>
      <nav className="pilot-steps" aria-label="In this lesson">
        <a className="pilot-path" href="#path">← Learning path</a>
        <p className="pilot-reader-title">{guidedTitle(guide)}</p>
        <p className="pilot-meta">{step ? `Step ${stepIndex + 1} of ${guide.steps.length}` : 'Technical reference'}</p>
        <ol>
          {guide.steps.map((item, index) => (
            <li key={item.id}>
              <a href={lessonHref(guide.lessonId, item.id)} aria-current={item.id === step?.id ? 'step' : undefined}>
                <span aria-hidden="true">{stepNumber(index)}</span>{item.label}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      {children}
      {guide.context && <aside className="pilot-context"><p className="pilot-meta">{guide.worked.label}{guide.worked.kind === 'comparison' && ` ${guide.worked.reference}`}</p><p>{guide.context}</p></aside>}
    </div>
  );
}

export function GuidedReader({ guide, step, saved, pending, savePlace, onward, studiedAction, practice, feedbackReturn, reference, exercise }: {
  guide: GuidedLesson;
  step: Step;
  saved: boolean;
  pending: boolean;
  savePlace: () => void;
  onward: Onward;
  studiedAction: ReactNode;
  practice: ReactNode;
  feedbackReturn?: Onward;
  reference: string;
  exercise: boolean;
}) {
  const [exampleStep, ruleStep, practiceStep] = guide.steps;
  const example = step === exampleStep;
  const rule = step === ruleStep;
  const nextStep = example ? ruleStep : rule ? practiceStep : undefined;
  const next = nextStep ? { href: lessonHref(guide.lessonId, nextStep.id), label: nextStep.label } : onward;
  return (
    <GuidedReadingLayout guide={guide} step={step}>
      <article className="pilot-paper">
        <header><p className="pilot-meta">{step.eyebrow} · {guide.lessonId}</p><h1 id={step.id} tabIndex={-1}>{step.title}</h1></header>
        <div className="pilot-copy" dangerouslySetInnerHTML={{ __html: step.html }} />
        {feedbackReturn && <p><a href={feedbackReturn.href}>{feedbackReturn.label}</a></p>}
        {example && <><WorkedExample worked={guide.worked} /><p>{guide.result}</p></>}
        {rule && guide.depth && (
          <details className="pilot-depth"><summary>{guide.depth.label}</summary><div className="prose" dangerouslySetInnerHTML={{ __html: guide.depth.html }} /></details>
        )}
        {step === practiceStep && practice}
        <div className="pilot-actions">
          <a className="button primary" href={next.href}>{next.label} <ArrowRight size={16} aria-hidden="true" /></a>
          {rule && <a className="button" href={onward.href}>Skip practice · {onward.label}</a>}
          <button type="button" className="button" aria-disabled={pending || saved} onClick={() => { if (!pending && !saved) savePlace(); }}>
            {saved ? 'Place saved' : 'Save my place'}
          </button>
          {!example && studiedAction}
        </div>
        <ul className="pilot-reference-links">
          <li><a href={reference}>Full technical reference and sources</a></li>
          {exercise && <li><a href="#exercise">Try the JSON exercise</a></li>}
          <li><a href={lessonHref(guide.lessonId, 'lesson-check-title')}>Existing lesson check</a></li>
        </ul>
      </article>
    </GuidedReadingLayout>
  );
}