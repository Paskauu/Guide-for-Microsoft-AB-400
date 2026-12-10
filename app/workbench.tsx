"use client";
import { useState, useEffect, useMemo, useRef } from "react";
import type {CSSProperties} from 'react';
import {
  BookOpen,
  LayoutDashboard,
  Route,
  ClipboardCheck,
  ChartNoAxesCombined,
  Search,
  Sun,
  Moon,
  Menu,
  ArrowUpRight,
  ArrowRight,
  Check,
  Clock,
  ChevronRight,
  Code2,
  ShieldCheck,
  X,
  RefreshCw,
} from "lucide-react";
import type { Lesson, Module, LessonEnrichment } from "../content/types";
import { searchSections, shouldPauseOnRouteChange, parseStudyRoute } from "../lib/learning";
import { useStudy } from "./use-study";
import Assessment from "./assessment";
import Exercise from "./exercise";
import {ConceptFigure,PracticeTrace,PurchaseDecisionPractice} from './learning-resources';
import {useDialogFocus,useSmallScreen} from './accessibility';
import ProgressTrend from './progress-trend';
import ComparisonPractice from './comparison-practice';
import {moduleCompletionReady} from '../lib/study-view';
type Coverage = {
  id: string;
  topic: string;
  source: string;
  primary: string[];
  reinforcement: string[];
};
type Props = {
  modules: Module[];
  lessons: Lesson[];
  bankCounts: Record<string, number>;
  coverage: Coverage[];
  lessonQuestionCounts: Record<string,number>;
  enrichments: LessonEnrichment[];
};
export default function Workbench({
  modules,
  lessons,
  bankCounts,
  coverage,
  lessonQuestionCounts,
  enrichments,
}: Props) {
  const { state, error, pending, act, refresh, receivedAt, readState } = useStudy();
  const [route, setRoute] = useState("home"),
    [query, setQuery] = useState(""),
    [searchOpen, setSearchOpen] = useState(false),
    [mobile, setMobile] = useState(false);
  const [section, setSection] = useState("");
  const loaded=!!state;
  const small=useSmallScreen();
  const searchDialog=useDialogFocus<HTMLElement>(searchOpen,()=>setSearchOpen(false));
  const mobileDialog=useDialogFocus<HTMLElement>(mobile&&small,()=>setMobile(false));
  const previousRoute = useRef("home");
  useEffect(() => {
    if (
      shouldPauseOnRouteChange(previousRoute.current, route) &&
      state?.activeAttempt?.running &&
      state.activeAttempt.controlToken
    )
      act({ type: "pause" }, { background: true });
    previousRoute.current = route;
  }, [route, state, act]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMobile(false);
      }
      if (
        e.key === "/" &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault();
        setMobile(false);
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    const read = () => {
      const parsed=parseStudyRoute(location.hash);
      setRoute(parsed.route);
      setSection(parsed.section);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  useEffect(() => {
    const theme = state?.theme || "system";
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () =>
      (document.documentElement.dataset.theme =
        theme === "system" ? (media.matches ? "dark" : "light") : theme);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [state?.theme]);
  useEffect(() => {
    window.history.scrollRestoration = "manual";
    if (!loaded) return;
    const frame = requestAnimationFrame(() => {
      if (section)
        document
          .getElementById(section)
          ?.scrollIntoView({ block: "start", behavior: "instant" });
      else window.scrollTo({ top: 0, behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [route, section, loaded]);
  const go = async (r: string) => {
    const latestAttempt = readState()?.activeAttempt;
    if (
      latestAttempt?.running &&
      latestAttempt.controlToken &&
      route === "session" &&
      r !== "session"
    ) {
      if (!(await act({ type: "pause" }))) return;
    }
    location.hash = encodeURI(r);
    setMobile(false);
    setSearchOpen(false);
  };
  const [routeKind, id] = route.split("/");
  const mod = modules.find((m) => m.id === id),
    lesson = lessons.find((l) => l.id === id);
  const plannedLesson=modules.some(m=>m.lessons.some(l=>l.id===id));
  const kind=(routeKind==='module'&&!mod)||(routeKind==='lesson'&&!plannedLesson)?'not-found':routeKind;
  const done = state?.studiedLessonIds || [],
    completed = state?.completedModuleIds || [],
    history = state?.history || [];
  const results = useMemo(
    () => searchSections(lessons, query,enrichments),
    [lessons, query,enrichments],
  );
  const reading = state?.readingPosition;
  const next = (reading
    ? lessons.find((l) => l.id === reading.lessonId)
    : lessons.find((l) => !done.includes(l.id)))??lessons[0];
  const getTitle = () =>
    kind === "lesson"
      ? lesson?.title
      : kind === "module"
        ? mod?.title
        : (
            {
              home: "Your study space",
              path: "Learning path",
              practice: "Practice & mock exams",
              progress: "Progress & review",
              session: "Assessment",
              result: "Attempt review",
              exercise: "Code practice",
            } as Record<string, string>
          )[kind] || "Your study space";
  return (
    <div className="app-shell">
      <a
        className="skip"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main-content")?.focus();
          document.getElementById("main-content")?.scrollIntoView();
        }}
      >
        Skip to content
      </a>
      <aside ref={mobileDialog} tabIndex={-1} role={mobile&&small?'dialog':undefined} aria-modal={mobile&&small?true:undefined} aria-label="Study navigation" className={`sidebar ${mobile ? "is-open" : ""}`}>
        {mobile&&small&&<button className="icon-button mobile-close" aria-label="Close navigation" onClick={()=>setMobile(false)}><X size={20}/></button>}
        <a
          className="brand"
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            go("home");
          }}
        >
          <span className="brand-mark">
            <i />
            <i />
            <i />
            <i />
          </span>
          <span>
            Study Workbench<small>MICROSOFT AB-400</small>
          </span>
        </a>
        <div className="sidebar-label">WORKSPACE</div>
        <nav aria-label="Main navigation">
          {([
            [LayoutDashboard, "home", "Overview"],
            [Route, "path", "Learning path"],
            [ClipboardCheck, "practice", "Practice"],
            [ChartNoAxesCombined, "progress", "Progress & review"],
          ] as const).map(([Icon, r, label]) => (
            <button
              key={r}
              className={`nav-link ${kind === r ? "active" : ""}`}
              onClick={() => go(r)}
            >
              <Icon size={19} />
              {label}
              {r === "path" && <small>16</small>}
            </button>
          ))}
        </nav>
        <div className="sidebar-label">
          YOUR CURRICULUM <span>80 lessons</span>
        </div>
        <nav className="module-nav" aria-label="Modules">
          {modules.map((m) => (
            <button
              key={m.id}
              className={`module-link ${id?.startsWith(m.id) ? "active" : ""}`}
              onClick={() => go(`module/${m.id}`)}
            >
              <span
                className={
                  completed.includes(m.id)
                    ? "module-number complete"
                    : "module-number"
                }
              >
                {completed.includes(m.id) ? <Check size={12} /> : m.id.slice(1)}
              </span>
              <span>
                {m.title
                  .replace(
                    "Dataverse Foundations for Power Platform Developers",
                    "Dataverse foundations",
                  )
                  .replace(
                    "Technical Architecture, Security, and Solution Design",
                    "Architecture & security",
                  )
                  .replace(
                    "Dataverse APIs, HTTP, JSON, and OAuth",
                    "APIs, HTTP, JSON & OAuth",
                  )}
              </span>
              {!bankCounts[m.id] && (
                <span
                  className="production-dot"
                  title="Content in production"
                />
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <ShieldCheck size={16} />
          <span>
            Public study guide<small>Progress stays in this browser</small>
          </span>
        </div>
      </aside>
      {mobile && (
        <button
          className="scrim"
          data-dialog-dismiss
          tabIndex={-1}
          aria-label="Close navigation"
          onClick={() => setMobile(false)}
        />
      )}
      <div className="workspace">
        <header className="topbar">
          <div className="topbar-context">
            <button
              className="icon-button mobile-menu"
              aria-label="Open navigation"
              onClick={() => setMobile(true)}
            >
              <Menu size={21} />
            </button>
            <span>AB-400</span>
            <ChevronRight size={14} />
            <b>{kind === "lesson" ? "Lesson" : getTitle()}</b>
          </div>
          <div className="topbar-actions">
            <button
              aria-label="Search the curriculum"
              className="search-trigger"
              onClick={() => setSearchOpen(true)}
            >
              <Search size={17} />
              <span>Search the curriculum</span>
              <kbd>/</kbd>
            </button>
            <button
              className="icon-button"
              aria-label="Toggle light and dark theme"
              onClick={() =>
                act({
                  type: "setTheme",
                  theme:
                    document.documentElement.dataset.theme === "dark"
                      ? "light"
                      : "dark",
                })
              }
            >
              {state?.theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <div
              className={`sync-indicator ${error ? "failed" : ""}`}
              title={error || "Your study record stays in this browser"}
            >
              <span />
              {error
                ? "Not saved"
                : pending
                  ? "Saving…"
                  : state
                    ? "Saved locally"
                    : "Loading…"}
            </div>
          </div>
        </header>
        {error && (
          <div className="error-banner" role="alert">
            <span>{error}</span>
            <button className="text-button" onClick={() => void refresh()}>
              <RefreshCw size={14} />
              Reload saved record
            </button>
          </div>
        )}
        <main
          tabIndex={-1}
          id="main-content"
          className={`main ${kind === "lesson" ? "reader-main" : ""}`}
        >
          {!state ? (
            <div className="loading">
              <span className="loading-dot" />
              <p>Opening your private study record…</p>
              {error && (
                <button className="button" onClick={() => void refresh()}>
                  Try again
                </button>
              )}
            </div>
          ) : (
            <>
              {kind === "home" && (
                <>
                  <div className="page-intro">
                    <p className="eyebrow">
                      A LITTLE PROGRESS, EVERY STUDY DAY
                    </p>
                    <h1>
                      Build understanding.
                      <br />
                      <span>Then build confidence.</span>
                    </h1>
                    <p>
                      Go beyond memorizing answers. Learn how Power Platform
                      works,
                      <br className="desktop" /> and why the right architectural
                      decisions hold up.
                    </p>
                  </div>
                  <div className="home-grid">
                    <section className="continue-card">
                      <div className="continue-meta">
                        <span className="badge blue">YOUR NEXT CHAPTER</span>
                        <span>
                          <Clock size={14} />
                          {next?.minutes || 45} min · take it at your pace
                        </span>
                      </div>
                      <div className="continue-illustration" aria-hidden="true">
                        <div className="node n1">APP</div>
                        <div className="connector-line" />
                        <div className="node n2">DATA</div>
                        <div className="node n3">LOGIC</div>
                        <div className="grid-dots" />
                      </div>
                      <p className="eyebrow">
                        {next?.moduleId || "M01"} ·{" "}
                        {state.readingPosition
                          ? "CONTINUE LEARNING"
                          : "START WITH THE FOUNDATIONS"}
                      </p>
                      <h2>
                        {next?.title ||
                          "From SharePoint Lists to Dataverse Concepts"}
                      </h2>
                      <p>
                        {next?.outcome ||
                          "Connect what you already know with the platform you are about to explore."}
                      </p>
                      <button
                        className="button primary"
                        onClick={() =>
                          go(
                            `lesson/${next?.id || "M01.L01"}/${state.readingPosition?.sectionId || next?.sections[0]?.id || ""}`,
                          )
                        }
                      >
                        {state.readingPosition
                          ? "Continue lesson"
                          : "Begin your first lesson"}
                        <ArrowRight size={17} />
                      </button>
                    </section>
                    <section className="journey-card">
                      <p className="eyebrow">YOUR JOURNEY</p>
                      <div
                        className="progress-orbit"
                        style={
                          {
                            "--progress": `${(done.length / 80) * 360}deg`,
                          } as CSSProperties
                        }
                      >
                        <div>
                          <strong>
                            {done.length}
                            <span>/80</span>
                          </strong>
                          <small>lessons studied</small>
                        </div>
                      </div>
                      <p>
                        Good reasoning grows
                        <br />
                        one concept at a time.
                      </p>
                      <div className="journey-foot">
                        <span>
                          <b>{completed.length}</b> modules completed
                        </span>
                        <span>
                          <b>{history.length}</b> finished attempts
                        </span>
                      </div>
                    </section>
                  </div>
                  <section className="learning-section">
                    <div className="section-heading">
                      <div>
                        <p className="eyebrow">THE BIG PICTURE</p>
                        <h2>Your learning path</h2>
                      </div>
                      <button
                        className="text-button"
                        onClick={() => go("path")}
                      >
                        Explore all 16 modules
                        <ArrowUpRight size={17} />
                      </button>
                    </div>
                    <div className="path-preview">
                      {modules.slice(0, 4).map((m, i) => (
                        <button
                          className="preview-row"
                          key={m.id}
                          onClick={() => go(`module/${m.id}`)}
                        >
                          <span className={`path-index color-${i}`}>
                            {m.id.slice(1)}
                          </span>
                          <div>
                            <h3>{m.title}</h3>
                            <p>
                              5 lessons ·{" "}
                              {bankCounts[m.id]} module questions
                            </p>
                          </div>
                          <ChevronRight size={18} />
                        </button>
                      ))}
                    </div>
                  </section>
                  <div className="editorial-note">
                    <BookOpen size={18} />
                    <p>
                      <strong>{lessons.length} of 80 lessons available.</strong>{" "}
                      {lessons.length===80?'The complete planned path is available.':`${80-lessons.length} lessons remain in production.`}
                      Available lessons and original questions have source
                      references. The 50-question mock is a training choice, not
                      a confirmed exam length.
                    </p>
                  </div>
                </>
              )}
              {kind === "path" && (
                <>
                  <div className="page-heading">
                    <p className="eyebrow">RECOMMENDED ORDER · OPEN ACCESS</p>
                    <h1>Your learning path</h1>
                    <p>
                      Sixteen modules. One evolving purchase process. Explore
                      any topic at any time.
                    </p>
                  </div>
                  <div className="curriculum-status">
                    <span className="badge blue">
                      {lessons.length} lessons available
                    </span>
                    <span>{80 - lessons.length} lessons in production</span>
                    <span>88 internal coverage references</span>
                  </div>
                  <div className="path-list">
                    {modules.map((m, i) => {
                      const available = lessons.filter(
                        (l) => l.moduleId === m.id,
                      ).length;
                      return (
                        <button
                          key={m.id}
                          className="path-row"
                          onClick={() => go(`module/${m.id}`)}
                        >
                          <span className={`path-index color-${i % 4}`}>
                            {m.id.slice(1)}
                          </span>
                          <div>
                            <h2>{m.title}</h2>
                            <p>
                              {m.lessons.length} lessons ·{" "}
                              {Math.floor(m.minutes / 60)}h{" "}
                              {m.minutes % 60 ? (m.minutes % 60) + "m" : ""}{" "}
                              estimated ·{" "}
                              {available
                                ? `${available} available`
                                : "In production"}
                            </p>
                          </div>
                          <span
                            className={`badge ${completed.includes(m.id) ? "green" : ""}`}
                          >
                            {completed.includes(m.id)
                              ? "Completed"
                              : available
                                ? "Available"
                                : "In production"}
                          </span>
                          <ChevronRight size={18} />
                        </button>
                      );
                    })}
                  </div>
                  <p className="caption">
                    Estimates include deliberate reading and reflection. They
                    are flexible planning aids. Curriculum IDs and coverage
                    codes are internal references, not Microsoft identifiers.
                  </p>
                </>
              )}
              {kind === "module" && mod && (
                <>
                  <button
                    className="text-button back"
                    onClick={() => go("path")}
                  >
                    ← Learning path
                  </button>
                  <div className="page-heading">
                    <p className="eyebrow">
                      MODULE {mod.id.slice(1)} · 5 LESSONS
                    </p>
                    <h1>{mod.title}</h1>
                    <p>{mod.summary}</p>
                    <p>
                      Estimated study time is {Math.floor(mod.minutes / 60)}h
                      {mod.minutes % 60 > 0 ? ` ${mod.minutes % 60}m` : ""}.
                      Open any lesson below.
                    </p>
                  </div>
                  <div className="scenario-strip">
                    <span className="scenario-icon">PR</span>
                    <div>
                      <strong>Purchase Request Management</strong>
                      <p>
                        Follow a fictional purchase request through the lessons.
                        You can study the examples without a Microsoft account.
                      </p>
                    </div>
                  </div>
                  <div className="lesson-list">
                    {mod.lessons.map((l, i) => {
                      const real = lessons.find((x) => x.id === l.id);
                      return (
                        <button
                          key={l.id}
                          className="lesson-row"
                          onClick={() => go(`lesson/${l.id}`)}
                        >
                          <span
                            className={`lesson-status ${done.includes(l.id) ? "studied" : ""}`}
                          >
                            {done.includes(l.id) ? (
                              <Check size={18} />
                            ) : (
                              String(i + 1).padStart(2, "0")
                            )}
                          </span>
                          <div>
                            <small>{l.id}</small>
                            <h3>{l.title}</h3>
                            <p>
                              {real?.outcome ||
                                "The detailed lesson is in production. You can inspect its planned place in the curriculum."}
                            </p>
                          </div>
                          <span className="lesson-time">
                            {l.minutes} min
                            {!real && <small>In production</small>}
                          </span>
                          <ChevronRight size={18} />
                        </button>
                      );
                    })}
                  </div>
                  <section className="module-check">
                    <div>
                      <p className="eyebrow">REFLECT & APPLY</p>
                      <h2>Module knowledge check</h2>
                      <p>
                        {bankCounts[mod.id]
                          ? `Answer ${bankCounts[mod.id]} questions. After each answer, read the feedback for every option. You can retake the check. Finish the check after answering every question. Any score counts toward module completion.`
                          : "Questions will be added after this module’s lessons are authored and reviewed."}
                      </p>
                    </div>
                    <button
                      className="button primary"
                      disabled={
                        !bankCounts[mod.id] ||
                        !!state.activeAttempt ||
                        pending > 0
                      }
                      onClick={async () => {
                        if (
                          await act({
                            type: "start",
                            mode: "module",
                            moduleIds: [mod.id],
                          })
                        )
                          go("session");
                      }}
                    >
                      Start knowledge check
                      <ArrowRight size={16} />
                    </button>
                  </section>
                  {state.activeAttempt && (
                    <p className="callout">
                      An assessment is already in progress.{" "}
                      <button
                        className="text-button"
                        onClick={() => go("session")}
                      >
                        Return to it
                      </button>{" "}
                      before starting another.
                    </p>
                  )}
                  <div className="completion-row">
                    <p>
                      {completed.includes(mod.id)
                        ? "You completed this module. All lessons and new attempts remain available."
                        : "Study all five lessons and answer the module check, then mark the module complete."}
                    </p>
                    <button
                      className="button"
                      disabled={completed.includes(mod.id) || pending > 0 || !moduleCompletionReady(mod,done,history)}
                      onClick={() =>
                        act({ type: "completeModule", moduleId: mod.id })
                      }
                    >
                      {completed.includes(mod.id) ? (
                        <>
                          <Check size={16} />
                          Completed
                        </>
                      ) : (
                        "Mark module complete"
                      )}
                    </button>
                  </div>
                  <details className="coverage-details">
                    <summary>Coverage & sources</summary>
                    <p className="caption">
                      These are internal references to public objectives.
                      Mapping does not by itself prove complete teaching or
                      mastery.
                    </p>
                    {coverage
                      .filter((c) =>
                        c.primary.some((l) => l.startsWith(mod.id)),
                      )
                      .map((c) => (
                        <p key={c.id}>
                          <a href={c.source} target="_blank" rel="noreferrer">
                            {c.id} · {c.topic}
                            <ArrowUpRight size={12} />
                          </a>
                        </p>
                      ))}
                  </details>
                </>
              )}
              {kind === "lesson" &&
                (lesson ? (
                  <div className="reader-layout">
                    <article className="lesson-article">
                      <button
                        className="text-button back"
                        onClick={() => go(`module/${lesson.moduleId}`)}
                      >
                        ← {lesson.moduleId} · Module overview
                      </button>
                      <p className="eyebrow">
                        {lesson.id} · {lesson.minutes} MIN ESTIMATED
                      </p>
                      <h1>{lesson.title}</h1>
                      <p className="lesson-outcome">{lesson.outcome}</p>
                      <div className="lesson-source-label">
                        <span className="badge green">Available lesson</span>
                        <span>
                          Reviewed {lesson.reviewedAt} · v{lesson.version}
                        </span>
                      </div>
                      <div className="callout neutral">
                        Follow the fictional purchase case on this page. You
                        can study the examples without a Microsoft account or
                        environment.
                      </div>
                      {lesson.sections.map((s, i) => (
                        <section
                          className="lesson-section"
                          id={s.id}
                          key={s.id}
                        >
                          <div className="section-kicker">
                            <span>PART {String(i + 1).padStart(2, "0")}</span>
                            <span>{s.minutes} min</span>
                            <button
                              className="text-button"
                              onClick={() =>
                                act({
                                  type: "savePlace",
                                  lessonId: lesson.id,
                                  sectionId: s.id,
                                })
                              }
                            >
                              {state.readingPosition?.lessonId === lesson.id &&
                              state.readingPosition?.sectionId === s.id ? (
                                <>
                                  <Check size={13} />
                                  Place saved
                                </>
                              ) : (
                                "Save my place"
                              )}
                            </button>
                          </div>
                          <h2>{s.title}</h2>
                          <div
                            className="prose"
                            dangerouslySetInnerHTML={{ __html: s.html.replaceAll('<pre>','<pre tabindex="0" aria-label="Code example. Scroll horizontally when needed.">').replaceAll('<table>','<table tabindex="0">') }}
                          />
                          {enrichments.find(e=>e.lessonId===lesson.id)?.figures.filter(f=>f.sectionId===s.id).map(f=><ConceptFigure key={f.id} figure={f}/>)}
                          {enrichments.find(e=>e.lessonId===lesson.id)?.practices?.filter(p=>p.sectionId===s.id).map(p=><PracticeTrace key={p.id} practice={p}/>)}
                          {lesson.id==='M05.L01'&&s.id==='conditions'&&<ComparisonPractice/>}
                          {lesson.id==='M02.L03'&&s.id==='determinism'&&<PurchaseDecisionPractice/>}
                          {s.pause && (
                            <div className="pause-point">
                              <Clock size={18} />
                              <div>
                                <strong>Pause and review</strong>
                                <p>{s.pause}</p>
                                <button
                                  className="text-button"
                                  onClick={() =>
                                    act({
                                      type: "savePlace",
                                      lessonId: lesson.id,
                                      sectionId: s.id,
                                    })
                                  }
                                >
                                  Save this study point
                                </button>
                              </div>
                            </div>
                          )}
                        </section>
                      ))}
                      <section className="lesson-sources">
                        <h2>Lesson sources</h2>
                        {lesson.sources.map((s) => (
                          <a
                            key={s.url}
                            href={s.url}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {s.title}
                            <ArrowUpRight size={15} />
                          </a>
                        ))}
                      </section>
                      <section className="lesson-check-panel" aria-labelledby="lesson-check-title">
                        <p className="eyebrow">APPLY THIS LESSON · {lesson.id}</p>
                        <h2 id="lesson-check-title">Check your understanding</h2>
                        <p>{lessonQuestionCounts[lesson.id]||0} original questions about this lesson. Each confirmed answer explains every alternative. Allow about 8–12 extra minutes, including feedback, and retake whenever useful.</p>
                        <p className="caption">This check does not add a module-completion requirement. Lesson study and the module check remain separate.</p>
                        {state.activeAttempt?.mode==='lesson'&&state.activeAttempt.lessonId===lesson.id?<button className="button primary" onClick={()=>go('session')}>Continue this lesson check<ArrowRight size={15}/></button>:<button className="button primary" disabled={pending>0||!!state.activeAttempt||!lessonQuestionCounts[lesson.id]} onClick={async()=>{if(await act({type:'start',mode:'lesson',lessonId:lesson.id,moduleIds:[lesson.moduleId]}))go('session');}}>Start lesson check<ArrowRight size={15}/></button>}
                        {state.activeAttempt&&!(state.activeAttempt.mode==='lesson'&&state.activeAttempt.lessonId===lesson.id)&&<p className="caption">An assessment is already saved. <button className="text-button" onClick={()=>go('session')}>Return to the current assessment</button> before starting another.</p>}
                      </section>
                      <div className="lesson-finish">
                        <h2>Ready to put this lesson down?</h2>
                        <p>
                          Marking it studied is your own declaration. Reading
                          position and knowledge-check results remain separate.
                        </p>
                        <div className="button-row">
                          <button
                            className="button primary"
                            disabled={pending > 0}
                            onClick={() =>
                              act({
                                type: "markStudied",
                                lessonId: lesson.id,
                                studied: !done.includes(lesson.id),
                              })
                            }
                          >
                            {done.includes(lesson.id) ? (
                              <>
                                <Check size={16} />
                                Studied · undo
                              </>
                            ) : (
                              "Mark lesson studied"
                            )}
                          </button>
                          <button
                            className="button"
                            onClick={() => {
                              const n =
                                modules
                                  .find((m) => m.id === lesson.moduleId)
                                  ?.lessons.findIndex(
                                    (l) => l.id === lesson.id,
                                  ) ?? 0;
                              const nextId = modules.find(
                                (m) => m.id === lesson.moduleId,
                              )?.lessons[n + 1]?.id;
                              go(
                                nextId
                                  ? `lesson/${nextId}`
                                  : `module/${lesson.moduleId}`,
                              );
                            }}
                          >
                            Continue
                            <ArrowRight size={16} />
                          </button>
                        </div>
                      </div>
                    </article>
                    <aside className="lesson-toc">
                      <p className="eyebrow">IN THIS LESSON</p>
                      {lesson.sections.map((s, i) => (
                        <button
                          className={section === s.id ? "active" : ""}
                          key={s.id}
                          onClick={() => go(`lesson/${lesson.id}/${s.id}`)}
                        >
                          <span>{String(i + 1).padStart(2, "0")}</span>
                          {s.title}
                        </button>
                      ))}
                      {lesson.moduleId === "M03" && (
                        <button
                          className="toc-exercise"
                          onClick={() => go("exercise")}
                        >
                          <Code2 size={16} />
                          Try the JSON exercise
                        </button>
                      )}
                      <p className="caption">
                        Use “Save my place” to resume at this section in the same browser.
                      </p>
                    </aside>
                  </div>
                ) : (
                  <div className="production-state">
                    <span className="badge">CONTENT IN PRODUCTION</span>
                    <h1>
                      {modules
                        .flatMap((m) => m.lessons)
                        .find((l) => l.id === id)?.title || "Lesson not found"}
                    </h1>
                    <p>
                      This lesson is part of the 80-lesson path. Its detailed
                      teaching content and exercises have not been released yet;
                      it is not counted as an available lesson.
                    </p>
                    <button
                      className="button"
                      onClick={() => go(`module/${id?.slice(0, 3)}`)}
                    >
                      View module
                    </button>
                    <button className="text-button" onClick={() => go("path")}>
                      Explore available lessons →
                    </button>
                  </div>
                ))}
              {(kind === "practice" ||
                kind === "session" ||
                kind === "result") && (
                <Assessment
                  key={kind}
                  view={kind}
                  resultId={id}
                  state={state}
                  act={act}
                  pending={pending}
                  receivedAt={receivedAt}
                  modules={modules}
                  bankCounts={bankCounts}
                  go={go}
                />
              )}
              {kind === "progress" && (
                <>
                  <div className="page-heading">
                    <p className="eyebrow">EVIDENCE, NOT GUESSWORK</p>
                    <h1>Your progress & review</h1>
                    <p>
                      Use your latest reasoning, earlier attempts and hint usage
                      to choose what to revisit.
                    </p>
                  </div>
                  <div className="stats-row">
                    <div>
                      <strong>
                        {done.length}
                        <small>/80</small>
                      </strong>
                      <span>Lessons studied</span>
                    </div>
                    <div>
                      <strong>
                        {completed.length}
                        <small>/16</small>
                      </strong>
                      <span>Modules completed</span>
                    </div>
                    <div>
                      <strong>{history.length}</strong>
                      <span>Finished assessments</span>
                    </div>
                  </div>
                  <ProgressTrend history={history} go={go}/>
                  <div className="section-heading">
                    <h2>Latest result by topic</h2>
                    <span className="caption">
                      Most recent finished attempt that includes each topic
                    </span>
                  </div>
                  {Object.keys(state.topicResults || {}).length ? (
                    <div className="topic-list">
                      {Object.entries(state.topicResults).map(
                        ([key, value]) => (
                          <div className="topic-row" key={key}>
                            <div>
                              <strong>{value.topic}</strong>
                              <small>
                                {value.correct}/{value.total} correct ·{" "}
                                {new Date(value.finishedAt).toLocaleDateString(
                                  "en-GB",
                                )}{" "}
                                ·{" "}
                                <button
                                  className="text-button"
                                  onClick={() =>
                                    go(`result/${value.attemptId}`)
                                  }
                                >
                                  View attempt
                                </button>
                              </small>
                            </div>
                            <div className="topic-meter">
                              <span style={{ width: `${value.percent}%` }} />
                            </div>
                            <b>{Math.round(value.percent)}%</b>
                          </div>
                        ),
                      )}
                    </div>
                  ) : (
                    <div className="empty-state">
                      <ChartNoAxesCombined size={27} />
                      <h3>Your first attempt starts the picture</h3>
                      <p>
                        Finished lesson checks, module checks and mock exams feed these
                        indicators. Partial attempts do not change them.
                      </p>
                      <button className="button" onClick={() => go("practice")}>
                        Explore practice
                      </button>
                    </div>
                  )}
                  <div className="section-heading">
                    <h2>Attempt history</h2>
                    <span className="caption">
                      Earlier results stay available
                    </span>
                  </div>
                  {history.length ? (
                    <div className="history-list">
                      {[...history].reverse().map((a) => (
                        <button key={a.id} onClick={() => go(`result/${a.id}`)}>
                          <span className="history-icon">
                            <ClipboardCheck size={21} />
                          </span>
                          <div>
                            <h3>
                              {a.mode === "mock"
                                ? "Mock exam"
                                : a.mode==='lesson'?'Lesson knowledge check':"Module knowledge check"}{" "}
                              · {a.lessonId||a.moduleIds.join(", ")}
                            </h3>
                            <p>
                              {new Date(a.finishedAt).toLocaleString("en-GB")} ·{" "}
                              {a.total} questions
                            </p>
                          </div>
                          <strong>
                            {Math.round(
                              a.percent ??
                                ((a.correct ?? 0) / a.total) * 100,
                            )}
                            %
                          </strong>
                          <ChevronRight size={18} />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="muted">No finished attempts yet.</p>
                  )}
                  <p className="caption">
                    There is no minimum score for module completion. Your latest
                    topic result is neither your best score nor a historical
                    average. Hints and overtime do not reduce points.
                  </p>
                </>
              )}
              {kind === "exercise" && (
                <>
                  <div className="page-heading">
                    <p className="eyebrow">LEARN BY REPAIRING</p>
                    <h1>Make the contract explicit.</h1>
                    <p>
                      A small, supported exercise with useful diagnostics and a
                      solution you choose when to open.
                    </p>
                  </div>
                  <Exercise />
                </>
              )}
              {kind==='not-found'&&<div className="empty-state"><h1>This study link could not be opened</h1><p>Choose a module or search the available lessons. Your saved study record is unchanged.</p><button className="button" onClick={()=>go('path')}>Open learning path</button></div>}
            </>
          )}
        </main>
        <footer className="site-footer">
          <span>AB-400 Study Workbench</span>
          <span>
            Personal study · Unofficial preparation · Guide checked 17 Nov 2026
          </span>
          <a
            href="https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ab-400"
            target="_blank"
            rel="noreferrer"
          >
            Official study guide
            <ArrowUpRight size={12} />
          </a>
        </footer>
      </div>
      {searchOpen && (
        <div className="search-overlay" onClick={() => setSearchOpen(false)}>
          <section
            ref={searchDialog}
            tabIndex={-1}
            className="search-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Search lessons"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="search-field">
              <Search size={21} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search topics, code, or a phrase…"
                aria-label="Search curriculum"
                onKeyDown={(e) => {
                  if (e.key === "Escape") setSearchOpen(false);
                }}
              />
              <button
                className="icon-button"
                aria-label="Close search"
                onClick={() => setSearchOpen(false)}
              >
                <X size={19} />
              </button>
            </div>
            <p className="search-scope">
              Searches the text and headings of {lessons.length} available
              lessons. Links open the matching section.
            </p>
            <div className="search-results">
              {query.trim() ? (
                results.length ? (
                  results.map((r, i) => (
                    <button
                      key={i}
                      onClick={() => go(`lesson/${r.lessonId}/${r.sectionId}`)}
                    >
                      <small>
                        {r.lessonId} · {r.lesson}
                      </small>
                      <h3>{r.title}</h3>
                      <p>{r.snippet}</p>
                      <ArrowUpRight size={17} />
                    </button>
                  ))
                ) : (
                  <p className="empty-state">
                    No matching sections. Try a shorter keyword.
                  </p>
                )
              ) : (
                <div className="search-suggestions">
                  <p className="eyebrow">TRY A CONCEPT</p>
                  {["Dataverse", "ownership", "OAuth", "retry", "workflow"].map(
                    (t) => (
                      <button
                        className="badge"
                        key={t}
                        onClick={() => setQuery(t)}
                      >
                        {t}
                      </button>
                    ),
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
