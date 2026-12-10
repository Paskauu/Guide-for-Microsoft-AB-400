"use client";
import { useEffect, useState, useRef } from "react";
import {useDialogFocus} from './accessibility';
import {loadAttempt} from '../lib/result-client';
import {
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  Pause,
  Play,
  Check,
  Lightbulb,
  Clock,
  ClipboardCheck,
  ChevronRight,
} from "lucide-react";
import type { Module } from "../content/types";
import type {
  CompactPublicState as PublicState,
  PublicQuestion,
  FinishedAttempt,
  StudyAction,
} from "../lib/types";
import { formatClock } from "../lib/learning";
type Props = {
  view: string;
  resultId?: string;
  state: PublicState;
  act: (a: StudyAction) => Promise<boolean>;
  pending: number;
  receivedAt: number;
  modules: Module[];
  bankCounts: Record<string, number>;
  go: (r: string) => void;
};
export default function Assessment({
  view,
  resultId,
  state,
  act,
  pending,
  receivedAt,
  modules,
  bankCounts,
  go,
}: Props) {
  const eligible = modules.filter((m) => bankCounts[m.id] > 0);
  const [selected, setSelected] = useState(eligible.map((m) => m.id)),
    [count, setCount] = useState(50),
    [minutes, setMinutes] = useState(100),
    [limited, setLimited] = useState(true),
    [index, setIndex] = useState(0),
    [draft, setDraft] = useState({attemptId:'',questionId:'',optionId:''}),
    [finishOpen, setFinishOpen] = useState(false),
    [tick, setTick] = useState(()=>Date.now());
  const active = state.activeAttempt;
  const finishDialog=useDialogFocus<HTMLDivElement>(finishOpen&&view==='session'&&!!active,()=>setFinishOpen(false));
  const promptRef=useRef<HTMLHeadingElement>(null);
  const sessionIndex =
    active?.questions.findIndex((q) => q.id === active.currentQuestionId) ?? -1;
  const currentIndex = sessionIndex >= 0 ? sessionIndex : index;
  const q = active?.questions[currentIndex],
    answer = q ? active?.answers[q.id] : undefined;
  const choice=answer?.optionId??(draft.attemptId===active?.id&&draft.questionId===q?.id?draft.optionId:'');
  const running=active?.running;
  useEffect(()=>{if(view!=='session'||!running)return;const frame=requestAnimationFrame(()=>{promptRef.current?.focus({preventScroll:true});promptRef.current?.scrollIntoView({block:'start'});});return()=>cancelAnimationFrame(frame);},[q?.id,view,running]);
  useEffect(() => {
    const id = setInterval(() => setTick(Date.now()), 250);
    return () => clearInterval(id);
  }, []);
  const available = selected.reduce((s, id) => s + (bankCounts[id] || 0), 0),
    valid =
      Number.isSafeInteger(count) &&
      count > 0 &&
      count <= available &&
      (!limited || (minutes > 0 && minutes <= 1440));
  const totalHints = active
    ? Object.values(active.hintCounts).reduce((a, b) => a + b, 0)
    : 0;
  const elapsedDelta = active?.running
    ? Math.max(
        0,
        Math.min(
          tick - receivedAt,
          (active.leaseUntil ?? state.serverNow) - state.serverNow,
        ),
      )
    : 0;
  const remaining =
    active?.remainingMs === null
      ? null
      : (active?.remainingMs || 0) - elapsedDelta;
  const elapsed = (active?.elapsedMs || 0) + elapsedDelta;
  const move = async (n: number) => {
    if (!active || n < 0 || n >= active.questions.length) return;
    if (
      await act({ type: "navigateQuestion", questionId: active.questions[n].id })
    ) {
      setIndex(n);
      setFinishOpen(false);
    }
  };
  const finish = async () => {
    if (!active) return;
    const id = active.id;
    if (await act({ type: "finish", attemptId: id })) {
      setFinishOpen(false);
      go(`result/${id}`);
    }
  };
  if (view === "result") {
    return <SavedResult key={resultId} id={resultId??''} go={go}/>;
  }
  if (view === "session") {
    if (!active || !q)
      return (
        <div className="empty-state">
          <ClipboardCheck size={35} />
          <h1>No assessment in progress</h1>
          <p>Choose a module check or configure a mock exam to begin.</p>
          <button className="button primary" onClick={() => go("practice")}>
            Explore practice
          </button>
        </div>
      );
    const owns = Boolean(active.controlToken),
      canAnswer = owns && active.running;
    return (
      <>
        <div className="assessment-header">
          <div>
            <p className="eyebrow">
              {active.mode === "mock"
                ? "MOCK EXAM · FEEDBACK AT THE END"
                : active.mode==='lesson'?"LESSON CHECK · IMMEDIATE FEEDBACK":"MODULE CHECK · IMMEDIATE FEEDBACK"}
            </p>
            <h1>One decision at a time.</h1>
            <p>
              {active.lessonId||active.moduleIds.join(" · ")} ·{" "}
              {Object.keys(active.answers).length} of {active.questions.length}{" "}
              answered
            </p>
          </div>
          <div
            className={`timer ${remaining !== null && remaining < 0 ? "overtime" : ""}`}
          >
            <Clock size={19} />
            <strong
              aria-label={
                remaining !== null && remaining < 0
                  ? "Time exceeded"
                  : "Assessment time"
              }
            >
              {formatClock(remaining ?? elapsed)}
            </strong>
            <small>
              {!active.running
                ? "Paused"
                : remaining === null
                  ? "Elapsed"
                  : remaining < 0
                    ? "Over the limit · keep going"
                    : "Time remaining"}
            </small>
          </div>
        </div>
        <div className="assessment-layout">
          <section className="question-panel">
            {!active.running || !owns ? (
              <div className="pause-cover">
                <div className="pause-icon">
                  <Pause size={28} />
                </div>
                <h2>
                  {!owns
                    ? "Continue in this tab"
                    : "Take a breath. Your place is safe."}
                </h2>
                <p>
                  {!owns
                    ? "Resume in this tab to keep your saved responses and time. Progress is not shared with other browsers."
                    : "Your saved answers and elapsed time are preserved. The timer, including any overtime, is frozen."}
                </p>
                <button
                  className="button primary"
                  disabled={pending > 0}
                  onClick={() => act({ type: "resume" })}
                >
                  <Play size={16} />
                  Resume assessment
                </button>
              </div>
            ) : (
              <>
                <div className="question-topline">
                  <span>
                    QUESTION {currentIndex + 1} OF {active.questions.length}
                  </span>
                  <span className="badge">
                    {q.moduleId} · {q.topic}
                  </span>
                </div>
                {q.objectives?.length===0&&<p className="caption">Foundation support · This question checks a prerequisite concept rather than a separate exam objective.</p>}
                <h2 ref={promptRef} tabIndex={-1} className="question-prompt">{q.prompt}</h2>
                <p className="caption">
                  Select one answer.
                  {active.mode !== "mock"
                    ? " Confirm it to see the explanation for every option."
                    : " You can change your choice before finishing."}
                </p>
                <fieldset className="answer-options">
                  <legend className="sr-only">Answer options</legend>
                  {q.options.map((o, i) => (
                    <label
                      className={`answer-option ${choice === o.id ? "selected" : ""} ${q.correctOption === o.id ? "revealed-correct" : ""}`}
                      key={o.id}
                    >
                      <input
                        type="radio"
                        name="answer"
                        value={o.id}
                        checked={
                          (active.mode === "mock"
                            ? answer?.optionId
                            : choice) === o.id
                        }
                        disabled={
                          !canAnswer ||
                          pending > 0 ||
                          (active.mode !== "mock" && !!answer)
                        }
                        onChange={async () => {
                          if (active.mode === "mock") {
                            await act({
                              type: "answer",
                              questionId: q.id,
                              optionId: o.id,
                            });
                          } else setDraft({attemptId:active.id,questionId:q.id,optionId:o.id});
                        }}
                      />
                      <span className="option-letter">
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span>{o.text}</span>
                      {q.correctOption === o.id && <Check size={18} />}
                    </label>
                  ))}
                </fieldset>
                {active.mode !== "mock" && !answer && (
                  <button
                    className="button primary check-answer"
                    disabled={!choice || pending > 0 || !canAnswer}
                    onClick={() =>
                      act({
                        type: "answer",
                        questionId: q.id,
                        optionId: choice,
                      })
                    }
                  >
                    Check answer
                    <ArrowRight size={16} />
                  </button>
                )}
                {q.correctOption && (
                  <Feedback question={q} selected={answer?.optionId} go={go} />
                )}
                <div className="question-hints">
                  <button
                    className="text-button"
                    disabled={pending > 0 || q.hintCount >= q.hintLimit}
                    onClick={() => act({ type: "hint", questionId: q.id })}
                  >
                    <Lightbulb size={17} />
                    {q.hintCount >= q.hintLimit
                      ? "All hints shown"
                      : "Help me reason through it"}
                    <span>
                      {q.hintCount}/{q.hintLimit}
                    </span>
                  </button>
                  {q.hints.map((h, i) => (
                    <p className="callout" key={i}>
                      <b>Hint {i + 1}.</b> {h}
                    </p>
                  ))}
                  <p className="caption">
                    Hints guide your reasoning. They are recorded and never
                    reduce your score.
                  </p>
                </div>
              </>
            )}
            <div className="question-bottom">
              <button
                className="button"
                disabled={currentIndex === 0 || pending > 0 || !canAnswer}
                onClick={() => move(currentIndex - 1)}
              >
                <ArrowLeft size={16} />
                Previous
              </button>
              {currentIndex < active.questions.length - 1 ? (
                <button
                  className="button primary"
                  disabled={pending > 0 || !canAnswer}
                  onClick={() => move(currentIndex + 1)}
                >
                  Next question
                  <ArrowRight size={16} />
                </button>
              ) : (
                <button
                  className="button primary"
                  disabled={pending > 0 || !owns}
                  onClick={() => setFinishOpen(true)}
                >
                  Review & finish
                  <Check size={16} />
                </button>
              )}
            </div>
          </section>
          <aside className="question-sidebar">
            <h3>Your questions</h3>
            <div className="question-grid">
              {active.questions.map((item, i) => (
                <button
                  key={item.id}
                  aria-label={`Question ${i + 1}${active.answers[item.id] ? ", answered" : ""}`}
                  className={`${active.answers[item.id] ? "answered" : ""} ${i === currentIndex ? "current" : ""}`}
                  disabled={pending > 0 || !canAnswer}
                  onClick={() => move(i)}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <div className="question-key">
              <span>
                <i />
                Answered
              </span>
              <span>{totalHints} hints used</span>
            </div>
            <button
              className="button full-width"
              disabled={!active.running || !owns || pending > 0}
              onClick={() => act({ type: "pause" })}
            >
              <Pause size={16} />
              Pause & save
            </button>
            <button
              className="text-button full-width"
              disabled={!owns || pending > 0}
              onClick={() => setFinishOpen(true)}
            >
              Finish assessment
            </button>
            <p className="caption">
              Switching tabs or leaving requests a pause. If the page closes abruptly,
              the timer may run for up to 30 more seconds. Resume in the same browser.
            </p>
            {active.mode === "mock" && (
              <p className="caption">
                Corrections stay hidden until you finish. Reaching zero keeps
                the assessment open with a negative timer.
              </p>
            )}
          </aside>
        </div>
        {finishOpen && (
          <div
            ref={finishDialog}
            tabIndex={-1}
            className="confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="finish-title"
          >
            <h2 id="finish-title">Finish this attempt?</h2>
            <p>
              {active.questions.length - Object.keys(active.answers).length}{" "}
              questions are unanswered.{" "}
              {active.mode === "mock"
                ? "Unanswered questions count as incorrect."
                : "Answer every question before finishing this check."}{" "}
              This attempt and every explanation will be saved in your history.
            </p>
            <div className="button-row">
              <button
                className="button primary"
                disabled={
                  pending > 0 ||
                  (active.mode !== "mock" &&
                    Object.keys(active.answers).length <
                      active.questions.length)
                }
                onClick={finish}
              >
                Finish & view results
              </button>
              <button className="button" onClick={() => setFinishOpen(false)}>
                Keep working
              </button>
            </div>
          </div>
        )}
      </>
    );
  }
  return (
    <>
      <div className="page-heading">
        <p className="eyebrow">PRACTICE WITH PURPOSE</p>
        <h1>
          Train the reasoning.
          <br />
          Keep the evidence.
        </h1>
        <p>
          Lesson and module checks explain each answer immediately. Mock exams save all
          correction for the end.
        </p>
      </div>
      {active && (
        <div className="resume-assessment">
          <div>
            <p className="eyebrow">IN PROGRESS</p>
            <h2>
              {active.mode === "mock" ? "Your mock exam" : active.mode==='lesson'?`Your lesson check · ${active.lessonId}`:"Your module check"}{" "}
              is waiting
            </h2>
            <p>
              {Object.keys(active.answers).length}/{active.questions.length}{" "}
              answered · {active.running ? "Active" : "Paused"} · Responses
              saved to this site
            </p>
          </div>
          <button className="button primary" onClick={() => go("session")}>
            Return to assessment
            <ArrowRight size={16} />
          </button>
        </div>
      )}
      <div className="practice-layout">
        <section className="setup-panel">
          <p className="eyebrow">CONFIGURE A MOCK EXAM</p>
          <h2>Your session, your pace.</h2>
          <p>
            Choose the scope and duration before you begin. Available questions
            are sampled without duplicates, balanced across your selected
            modules.
          </p>
          <div className="form-section">
            <div className="field-heading">
              <label>Modules</label>
              <button
                className="text-button"
                onClick={() =>
                  setSelected(
                    selected.length === eligible.length
                      ? []
                      : eligible.map((m) => m.id),
                  )
                }
              >
                {selected.length === eligible.length
                  ? "Clear selection"
                  : "All available modules"}
              </button>
            </div>
            <div className="module-choices">
              {modules.map((m) => (
                <label
                  key={m.id}
                  className={!bankCounts[m.id] ? "unavailable" : ""}
                >
                  <input
                    type="checkbox"
                    checked={selected.includes(m.id)}
                    disabled={!bankCounts[m.id]}
                    onChange={(e) =>
                      setSelected(
                        e.target.checked
                          ? [...selected, m.id]
                          : selected.filter((x) => x !== m.id),
                      )
                    }
                  />
                  <span>
                    <b>{m.id}</b> {m.title}
                  </span>
                  <small>{bankCounts[m.id] || "In production"}</small>
                </label>
              ))}
            </div>
            <p className="caption">
              {eligible.length < modules.length && <>Modules in production have no bank items yet and cannot contribute questions. </>}
              Selecting all currently includes {eligible.length} available modules.
            </p>
          </div>
          <div className="form-section">
            <label htmlFor="question-count">Number of questions</label>
            <div className="preset-buttons">
              {[10, 25, 50, 75].map((n) => (
                <button
                  className={count === n ? "selected" : ""}
                  key={n}
                  onClick={() => setCount(n)}
                >
                  {n}
                  {n === 50 ? " · default" : ""}
                </button>
              ))}
            </div>
            <div className="custom-field">
              <span>Custom</span>
              <input
                id="question-count"
                type="number"
                min={1}
                max={available || 1}
                value={Number.isNaN(count) ? "" : count}
                onChange={(e) => setCount(Number(e.target.value))}
              />
              <span>{available} unique questions available</span>
            </div>
            {count > available && (
              <div className="callout warning">
                Your selection contains {available} questions. Choose fewer or{" "}
                <button
                  className="text-button"
                  onClick={() => setCount(available)}
                >
                  use all {available} available
                </button>
                . Questions are never duplicated to fill an attempt.
              </div>
            )}
          </div>
          <div className="form-section">
            <label>Timing</label>
            <div className="segmented">
              <button
                className={limited ? "selected" : ""}
                onClick={() => setLimited(true)}
              >
                Time limit
              </button>
              <button
                className={!limited ? "selected" : ""}
                onClick={() => setLimited(false)}
              >
                Unlimited
              </button>
            </div>
            {limited && (
              <>
                <div className="preset-buttons">
                  {[30, 60, 100, 150].map((n) => (
                    <button
                      className={minutes === n ? "selected" : ""}
                      key={n}
                      onClick={() => setMinutes(n)}
                    >
                      {n} min
                    </button>
                  ))}
                </div>
                <div className="custom-field">
                  <label htmlFor="duration">Custom minutes</label>
                  <input
                    id="duration"
                    type="number"
                    min={1}
                    max={1440}
                    value={Number.isNaN(minutes) ? "" : minutes}
                    onChange={(e) => setMinutes(Number(e.target.value))}
                  />
                </div>
              </>
            )}
            <p className="caption">
              The training default is 50 questions in 100 minutes. Changing the
              number of questions does not change the time limit. Overtime
              continues until you finish and does not reduce your score.
            </p>
          </div>
          <button
            className="button primary full-width"
            disabled={!valid || !!active || pending > 0}
            onClick={async () => {
              if (
                await act({
                  type: "start",
                  mode: "mock",
                  moduleIds: selected,
                  count,
                  durationMinutes: limited ? minutes : null,
                })
              ) {
                setIndex(0);
                go("session");
              }
            }}
          >
            Begin mock exam
            <ArrowRight size={17} />
          </button>
          <p className="caption">
            All questions are original practice items, not past or predicted
            exam questions. The current mock pool contains {Object.values(bankCounts).reduce((a,b)=>a+b,0)} module-level items across {eligible.length} available modules. Lesson-only items are kept separate. No question count or practice score guarantees exam readiness.
          </p>
        </section>
        <aside className="practice-aside">
          <span className="feature-icon">
            <BookIcon />
          </span>
          <h2>Want feedback as you go?</h2>
          <p>
            Take a short lesson check at the end of any available lesson, or review the connections between lessons in a module check. Every confirmed
            answer opens the reasoning for all alternatives.
          </p>
          {eligible.map((m) => (
            <button
              className="module-practice-link"
              key={m.id}
              onClick={() => go(`module/${m.id}`)}
            >
              <span>
                {m.id} knowledge check
                <small>{bankCounts[m.id]} original questions</small>
              </span>
              <ChevronRight size={16} />
            </button>
          ))}
          <div className="aside-rule" />
          <p className="eyebrow">CODE PRACTICE</p>
          <h3>Read it. Repair it. Explain it.</h3>
          <p>
            Try the JSON request-body exercise with specific diagnostics,
            prepared hints and an optional solution.
          </p>
          <button className="button" onClick={() => go("exercise")}>
            Open exercise
            <ArrowUpRight size={15} />
          </button>
          <div className="aside-rule" />
          <a
            className="text-button"
            href="https://aka.ms/AB400-PA"
            target="_blank"
            rel="noreferrer"
          >
            Microsoft’s official practice
            <ArrowUpRight size={15} />
          </a>
          <p className="caption">
            External resource; may require sign-in. Its questions are not copied
            into this bank.
          </p>
        </aside>
      </div>
    </>
  );
}
function BookIcon() {
  return <ClipboardCheck size={24} />;
}
function Feedback({
  question,
  selected,
  go,
}: {
  question: PublicQuestion;
  selected?: string;
  go: (r: string) => void;
}) {
  return (
    <section className="question-feedback">
      <div
        role="status"
        aria-live="polite"
        className={`feedback ${selected === question.correctOption ? "correct" : "incorrect"}`}
      >
        <strong>
          {selected === question.correctOption
            ? "Correct. Now check the reasoning."
            : selected
              ? "There is a stronger answer."
              : "This question was not answered."}
        </strong>
      </div>
      {question.options.map((o, i) => (
        <div className="option-explanation" key={o.id}>
          <span
            className={question.correctOption === o.id ? "correct-label" : ""}
          >
            {String.fromCharCode(65 + i)} ·{" "}
            {question.correctOption === o.id ? "Correct" : "Incorrect"}
            {selected === o.id ? " · Your choice" : ""}
          </span>
          <h4>{o.text}</h4>
          <p>{o.explanation}</p>
        </div>
      ))}
      <button
        className="text-button review-link"
        onClick={() =>
          go(`lesson/${question.review.lessonId}/${question.review.sectionId}`)
        }
      >
        Review the relevant lesson section
        <ArrowUpRight size={15} />
      </button>
      <div className="question-sources">
        {question.sources.map((s) => (
          <a href={s.url} key={s.url} target="_blank" rel="noreferrer">
            {s.title}
            <ArrowUpRight size={12} />
          </a>
        ))}
        <small>
          {question.objectives?.length===0?'Foundation support · ':''}{question.provenance} · v{question.version} · Reviewed{" "}
          {question.reviewedAt}
        </small>
      </div>
    </section>
  );
}
function SavedResult({id,go}:{id:string;go:(route:string)=>void}){
 const [loaded,setLoaded]=useState<{kind:'loading'}|{kind:'ready';attempt:FinishedAttempt}|{kind:'error';message:string}>({kind:'loading'});
 const [retry,setRetry]=useState(0);
 useEffect(()=>{const controller=new AbortController();loadAttempt(id,controller.signal).then(attempt=>{if(!controller.signal.aborted)setLoaded({kind:'ready',attempt});}).catch(error=>{if(!controller.signal.aborted)setLoaded({kind:'error',message:error instanceof Error?error.message:'Your saved result could not be loaded.'});});return()=>controller.abort();},[id,retry]);
 if(loaded.kind==='loading')return <div className="empty-state" role="status"><h1>Opening your saved attempt…</h1><p>Your original questions, choices and explanations are being loaded.</p></div>;
 if(loaded.kind==='error')return <div className="empty-state"><h1>Saved attempt unavailable</h1><p role="alert">{loaded.message}</p><div className="button-row"><button className="button" onClick={()=>{setLoaded({kind:'loading'});setRetry(retry+1);}}>Try again</button><button className="button" onClick={()=>go('progress')}>View history</button></div></div>;
 return <><p className="sr-only" role="status">Saved attempt loaded.</p><Result attempt={loaded.attempt} go={go}/></>;
}
function Result({
  attempt,
  go,
}: {
  attempt: FinishedAttempt;
  go: (r: string) => void;
}) {
  const overtime =
    attempt.durationMs === null
      ? 0
      : Math.max(0, attempt.elapsedMs - attempt.durationMs);
  const review = attempt.questions.filter(
    (q) =>
      !attempt.answers[q.id]?.correct || (attempt.hintCounts[q.id] || 0) > 0,
  );
  return (
    <>
      <button className="text-button back" onClick={() => go("progress")}>
        ← All attempts
      </button>
      <div className="page-heading">
        <p className="eyebrow">
          {attempt.mode === "mock" ? "MOCK EXAM" : attempt.mode==='lesson'?"LESSON CHECK":"MODULE CHECK"} · ATTEMPT
          SAVED
        </p>
        <h1>Make the result useful.</h1>
        <p>
          {attempt.lessonId||attempt.moduleIds.join(" · ")} ·{" "}
          {new Date(attempt.finishedAt).toLocaleString("en-GB")}
        </p>
      </div>
      <div className="result-summary">
        <div className="result-score">
          <strong>
            {Math.round(attempt.percent)}
            <span>%</span>
          </strong>
          <p>
            {attempt.correct} of {attempt.total} correct
          </p>
        </div>
        <div>
          <span>Study time</span>
          <b>{formatClock(attempt.elapsedMs)}</b>
          <small>
            {attempt.durationMs === null
              ? "Unlimited"
              : `${attempt.durationMs / 60000} min configured`}
          </small>
        </div>
        <div>
          <span>Overtime</span>
          <b>{overtime ? formatClock(overtime) : "None"}</b>
          <small>Never reduces points</small>
        </div>
        <div>
          <span>Hints used</span>
          <b>{attempt.hintsUsed}</b>
          <small>No score penalty</small>
        </div>
      </div>
      <section className="revision-panel">
        <p className="eyebrow">WHAT TO REVISIT</p>
        <h2>
          {review.length
            ? "Follow the places where reasoning needed support."
            : "Keep testing your reasoning in new cases."}
        </h2>
        <p>
          {review.length
            ? "Incorrect or unanswered questions and correct answers with hints are listed below."
            : "You answered these questions without recorded errors or hints. This is evidence for this attempt, not a guarantee of exam readiness."}
        </p>
        <div className="review-chips">
          {review.map((q) => (
            <button
              key={q.id}
              onClick={() =>
                (()=>{const details=document.getElementById(`result-${q.id}`) as HTMLDetailsElement|null;if(details){details.open=true;details.scrollIntoView({block:'start'});details.querySelector('summary')?.focus();}})()
              }
            >
              {q.topic}
              <span>
                {attempt.hintCounts[q.id]
                  ? `${attempt.hintCounts[q.id]} hints`
                  : "Review answer"}
              </span>
            </button>
          ))}
        </div>
      </section>
      <div className="section-heading">
        <h2>Every answer, explained</h2>
        <span className="caption">
          Question versions and choices preserved with this attempt
        </span>
      </div>
      <div className="result-questions">
        {attempt.questions.map((q, i) => (
          <details key={q.id} id={`result-${q.id}`} open={undefined}>
            <summary>
              <span
                className={`result-status ${attempt.answers[q.id]?.correct ? "ok" : ""}`}
              >
                {attempt.answers[q.id]?.correct ? <Check size={16} /> : i + 1}
              </span>
              <div>
                <small>
                  QUESTION {i + 1} · {q.topic}
                  {attempt.hintCounts[q.id]
                    ? ` · ${attempt.hintCounts[q.id]} hints used`
                    : ""}
                </small>
                <h3>{q.prompt}</h3>
              </div>
              <ChevronRight size={18} />
            </summary>
            <Feedback
              question={{
                ...q,
                hintCount: attempt.hintCounts[q.id] || 0,
                hintLimit: q.hints.length,
              }}
              selected={attempt.answers[q.id]?.optionId}
              go={go}
            />
          </details>
        ))}
      </div>
      <div className="button-row">
        <button className="button primary" onClick={() => go(attempt.mode==='lesson'&&attempt.lessonId?`lesson/${attempt.lessonId}`:attempt.mode==='module'?`module/${attempt.moduleIds[0]}`:"practice")}>
          {attempt.mode==='lesson'?'Return to lesson':attempt.mode==='module'?'Return to module':'Configure another mock'}
          <ArrowRight size={16} />
        </button>
        <button className="button" onClick={() => go("progress")}>
          View progress
        </button>
      </div>
    </>
  );
}
