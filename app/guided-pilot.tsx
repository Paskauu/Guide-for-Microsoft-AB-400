import { useState, type ReactNode } from 'react';
import { ArrowRight, FileText } from 'lucide-react';
import { pilotNextLessonId, pilotReviewHref, pilotRecord, pilotRuleId, pilotStepHref, pilotSteps, pilotTitle, type PilotReview } from '../content/guided-pilot';
import { update as updateTableRows } from '../content/m03';
import type { Lesson } from '../content/types';
import './guided-pilot.css';

type Step = (typeof pilotSteps)[number];
const [exampleStep] = pilotSteps;
const stepNumber = (index: number) => String(index + 1).padStart(2, '0');

function PurchaseRecord() {
  const [after, setAfter] = useState(false);
  return (
    <section className="pilot-record" aria-label={`Sample purchase request ${pilotRecord.id}`}>
      <div className="pilot-record-top">
        <span><FileText size={15} aria-hidden="true" /> Purchase request</span>
        <span>{pilotRecord.id}</span>
      </div>
      <div className="pilot-record-body">
        <h2>Maya’s request</h2>
        <div className="pilot-toggle" role="group" aria-label="Compare before and after the update">
          <button type="button" aria-pressed={!after} onClick={() => setAfter(false)}>Before</button>
          <button type="button" aria-pressed={after} onClick={() => setAfter(true)}>After</button>
        </div>
        <dl>
          <div><dt>Title</dt><dd>{after ? pilotRecord.after : pilotRecord.before}{after && <span className="pilot-change">Changed</span>}</dd></div>
          <div><dt>Amount</dt><dd>{pilotRecord.amount}</dd></div>
          <div><dt>Approval</dt><dd>{pilotRecord.approval}</dd></div>
        </dl>
        <p className="pilot-meta" role="status">{after ? 'After the update · Title changed' : 'Before the update'} · Sample record</p>
      </div>
    </section>
  );
}

export function StudyHome({ resume, nextLesson, review }: {
  resume?: { href: string; title: string };
  nextLesson: Lesson;
  review?: PilotReview;
}) {
  return (
    <>
      <section className="pilot-hero" aria-labelledby="study-title">
        <div>
          <p className="pilot-meta">Guided lesson · Dataverse</p>
          <h1 id="study-title" tabIndex={-1}>Update one <span>Dataverse field</span></h1>
          <p className="pilot-lead">Maya needs to fix a title on a purchase request. See how to keep its amount and approval status unchanged.</p>
          <a className="button primary" href={resume?.href ?? pilotStepHref(exampleStep.id)}>
            {resume ? 'Continue lesson' : 'Start lesson'} <ArrowRight size={17} aria-hidden="true" />
          </a>
          <p className="pilot-meta">{resume ? `Saved place: ${resume.title}` : `Up next: ${exampleStep.label}`}</p>
        </div>
        <PurchaseRecord />
      </section>
      {review && (
        <section className="pilot-roadmap" aria-labelledby="guided-review-offer">
          <div className="pilot-roadmap-heading">
            <h2 id="guided-review-offer">Optional review</h2>
          </div>
          <p>Try the same update rule on a different purchase request. Your saved lesson stays where it is.</p>
          <a className="button" href={pilotReviewHref(review.id)}>Start review</a>
        </section>
      )}
      <section className="pilot-roadmap" aria-labelledby="pilot-roadmap-title">
        <div className="pilot-roadmap-heading">
          <h2 id="pilot-roadmap-title">In this lesson</h2>
          <a href="#path">View learning path <ArrowRight size={16} aria-hidden="true" /></a>
        </div>
        <ol>
          {pilotSteps.map((step, index) => (
            <li key={step.id}><a href={pilotStepHref(step.id)}><span aria-hidden="true">{stepNumber(index)}</span>{step.label}</a></li>
          ))}
          <li><a href={`#lesson/${pilotNextLessonId}`}><span aria-hidden="true">{stepNumber(pilotSteps.length)}</span>Next: {nextLesson.title}</a></li>
        </ol>
      </section>
    </>
  );
}

export function GuidedPilot({ step, saved, pending, savePlace, nextLesson, studiedAction, practice, feedbackReturn }: {
  step: Step;
  saved: boolean;
  pending: boolean;
  savePlace: () => void;
  nextLesson: Lesson;
  studiedAction: ReactNode;
  practice: ReactNode;
  feedbackReturn?: { href: string; label: string };
}) {
  const example = step.id === exampleStep.id;
  const rule = step.id === pilotRuleId;
  const stepIndex = pilotSteps.findIndex(item => item.id === step.id);
  const nextStep = pilotSteps[stepIndex + 1];
  return (
    <div className="pilot-reader">
      <nav className="pilot-steps" aria-label="In this lesson">
        <a className="pilot-path" href="#path">← Learning path</a>
        <p className="pilot-reader-title">{pilotTitle}</p>
        <p className="pilot-meta">Step {stepIndex + 1} of {pilotSteps.length}</p>
        <ol>
          {pilotSteps.map((item, index) => (
            <li key={item.id}>
              <a href={pilotStepHref(item.id)} aria-current={item.id === step.id ? 'step' : undefined}>
                <span aria-hidden="true">{stepNumber(index)}</span>{item.label}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <article className="pilot-paper">
        <header>
          <p className="pilot-meta">{step.eyebrow} · M03.L01</p>
          <h1 id={step.id} tabIndex={-1}>{step.title}</h1>
        </header>
        <div className="pilot-copy" dangerouslySetInnerHTML={{ __html: step.html }} />
        {feedbackReturn && (
          <p><a href={feedbackReturn.href}>{feedbackReturn.label}</a></p>
        )}
        {example ? (
          <>
            <PurchaseRecord />
            <p>Dataverse saves the new title on the same record. The amount and approval status stay as they were.</p>
          </>
        ) : rule ? (
          <details className="pilot-depth">
            <summary>Read the PATCH request</summary>
            <p>In the creation example, <code>ab_name</code> was <strong>{pilotRecord.id}</strong>. For this update exercise, the existing row is already set up with “{pilotRecord.before}” as its title. The request reference stays {pilotRecord.id}, and the row ID stays the same. This PATCH changes only the title; no other field changes in this example.</p>
            <p>Here is the same change in HTTP, the rules a client and a service use to exchange messages. The body uses JSON, a text format for named values. The authorization header is omitted from this reading example.</p>
            <pre tabIndex={0} aria-label="Example Dataverse update request"><code>{`PATCH /api/data/v9.2/ab_purchaserequests(11111111-1111-1111-1111-111111111111)
If-Match: *
Content-Type: application/json

${JSON.stringify({ ab_name: pilotRecord.after })}`}</code></pre>
            <p>Leaving out a field is different from sending <code>null</code>, which can clear an optional field. Rules or automation in a real environment may change additional data.</p>
            <p><code>If-Match: *</code> prevents Dataverse from creating a missing row. It does not check a specific version; for that, use the row’s exact ETag where optimistic concurrency is supported.</p>
            <a href={updateTableRows.url} target="_blank" rel="noreferrer">Microsoft Learn: {updateTableRows.title}</a>
          </details>
        ) : practice}
        <div className="pilot-actions">
          <a className="button primary" href={nextStep ? pilotStepHref(nextStep.id) : `#lesson/${nextLesson.id}`}>
            {nextStep ? nextStep.label : `Next: ${nextLesson.title}`} <ArrowRight size={16} aria-hidden="true" />
          </a>
          {rule && <a className="button" href={`#lesson/${nextLesson.id}`}>Skip practice: {nextLesson.title}</a>}
          <button type="button" className="button" aria-disabled={pending || saved} onClick={() => { if (!pending && !saved) savePlace(); }}>
            {saved ? 'Place saved' : 'Save my place'}
          </button>
          {!example && studiedAction}
        </div>
        {!example && (
          <ul className="pilot-reference-links">
            <li><a href={pilotStepHref('request-envelope')}>Full technical reference and sources</a></li>
            <li><a href="#exercise">Try the JSON exercise</a></li>
            <li><a href={pilotStepHref('lesson-check-title')}>Existing lesson check</a></li>
          </ul>
        )}
      </article>
      <aside className="pilot-context">
        <p className="pilot-meta">Purchase request {pilotRecord.id}</p>
        <p>{example ? 'A record is one saved item. Here, it is Maya’s purchase request.' : 'The update changes a stored value. Approval is a separate business decision.'}</p>
      </aside>
    </div>
  );
}
