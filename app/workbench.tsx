"use client";
import { useState, useEffect, useMemo, useRef } from "react";
import {
  LayoutDashboard,
  BookOpen,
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
import { GuidedReader, GuidedReadingLayout, StudyHome } from './guided-reader';
import { GuidedPractice, GuidedPracticeProgress, GuidedReview } from './guided-practice';
import { featuredLessonId, guidedByLesson, guidedReviews, lessonHref } from '../content/guided-lessons';
import { guidedLocation, onwardFrom } from '../lib/guided-reader';
import { isGuidedReviewDue, oldestGuidedReview } from '../lib/guided-review';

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
const systemDarkQuery = '(prefers-color-scheme: dark)';

function measureStudyHeader(header: HTMLElement) {
  document.documentElement.style.setProperty('--study-header-height', `${header.getBoundingClientRect().height}px`);
}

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
    const read = (event?: HashChangeEvent) => {
      const parsed=parseStudyRoute(location.hash);
      setRoute(parsed.route);
      setSection(parsed.section);
      if (event && (parsed.route === 'home' || parsed.route.startsWith('review/'))) void refresh();
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [refresh]);
  const [systemDark, setSystemDark] = useState(() => window.matchMedia(systemDarkQuery).matches);
  const preference = state?.theme ?? 'system';
  const theme = preference === 'system' ? (systemDark ? 'dark' : 'light') : preference;
  const nextTheme = theme === 'dark' ? 'light' : 'dark';
  useEffect(() => {
    const media = window.matchMedia(systemDarkQuery);
    const update = () => setSystemDark(media.matches);
    media.addEventListener('change', update);
    update();
    return () => media.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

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
    if (searchOpen) setQuery('');
    setSearchOpen(false);
  };
  const [routeKind, id] = route.split("/");
  const mod = modules.find((m) => m.id === id),
    lesson = lessons.find((l) => l.id === id);
  const plannedLesson=modules.some(m=>m.lessons.some(l=>l.id===id));
  const review = routeKind === 'review' ? guidedReviews.find(item => item.id === id) : undefined;
  const reviewGuide = review && guidedByLesson.get(review.lessonId);
  const kind=(routeKind==='module'&&!mod)||(routeKind==='lesson'&&!plannedLesson)||(routeKind==='review'&&!review)?'not-found':routeKind;
  const reviewAnswer = review && state?.guidedReviewChecks?.[review.id];
  const reviewAvailable = !!(reviewAnswer || (review && state && isGuidedReviewDue(state, review, state.serverNow)));
  const guide = kind === 'lesson' && lesson ? guidedByLesson.get(lesson.id) : undefined;
  const { step, focusId, feedbackReturn } = guide ? guidedLocation(guide, section, state?.guidedReviewChecks) : {};
  const referenceSections = lesson && guide ? lesson.sections.filter(s => !guide.steps.some(step => step.id === s.id)) : undefined;
  const onward = lesson && onwardFrom(modules, lesson.id);
  const headerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const root = document.documentElement;
    const measure = () => measureStudyHeader(header);
    const observer = new ResizeObserver(measure);
    measure();
    observer.observe(header, { box: 'border-box' });
    return () => {
      observer.disconnect();
      root.style.removeProperty('--study-header-height');
    };
  }, []);
  const wasReview = useRef(false);
  useEffect(() => {
    window.history.scrollRestoration = "manual";
    if (!loaded) return;
    const returningToStudy = route === 'home' && wasReview.current;
    wasReview.current = !!review;
    const frame = requestAnimationFrame(() => {
      // A size change can reach this frame before its ResizeObserver callback.
      if (headerRef.current) measureStudyHeader(headerRef.current);
      if (step) {
        const target = document.getElementById(focusId ?? step.id);
        target?.focus({ preventScroll: true });
        if (focusId) target?.scrollIntoView({ block: 'start', behavior: 'instant' });
        else window.scrollTo({ top: 0, behavior: 'instant' });
      } else if (review) {
        document.getElementById('guided-review-title')?.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: 'instant' });
      } else if (section) {
        const target = document.getElementById(section);
        const heading = target?.querySelector<HTMLElement>(':scope.lesson-section > h2');
        (heading ?? target)?.focus({ preventScroll: true });
        target?.scrollIntoView({ block: 'start', behavior: 'instant' });
      } else {
        if (returningToStudy) document.getElementById('study-title')?.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [route, section, step, focusId, review, loaded]);
  const done = state?.studiedLessonIds || [],
    completed = state?.completedModuleIds || [],
    history = state?.history || [];
  const studied = !!lesson && done.includes(lesson.id);
  const studiedAction = lesson && (
    <button
      className={step ? "button" : "button primary"}
      disabled={pending > 0}
      onClick={() => act({ type: "markStudied", lessonId: lesson.id, studied: !studied })}
    >
      {studied ? <><Check size={16} />Studied · undo</> : "Mark lesson studied"}
    </button>
  );
  const results = useMemo(
    () => searchSections(lessons, query, enrichments, guidedByLesson),
    [lessons, query, enrichments],
  );
  const reading = state?.readingPosition;
  const savedLesson = lessons.find(l => l.id === reading?.lessonId);
  const savedGuide = savedLesson && guidedByLesson.get(savedLesson.id);
  const savedSection = savedGuide?.steps.find(s => s.id === reading?.sectionId) ?? savedLesson?.sections.find(s => s.id === reading?.sectionId);
  const resume = savedLesson && savedSection ? {
    href: lessonHref(savedLesson.id, savedSection.id),
    title: savedSection.title,
  } : undefined;
  const homeLesson = (resume && savedLesson) || lessons.find(l => l.id === featuredLessonId) || lessons[0];
  const homeGuide = homeLesson && guidedByLesson.get(homeLesson.id);
  const reviewOffer = state ? oldestGuidedReview(state, state.serverNow) : undefined;
  return (
    <div className="app-shell v2-shell">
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
        <nav aria-label="Workspace shortcuts">
          {([
            [LayoutDashboard, "home", "Study"],
            [Route, "path", "Learning path"],
            [ClipboardCheck, "practice", "Practice"],
            [ChartNoAxesCombined, "progress", "Progress & review"],
          ] as const).map(([Icon, r, label]) => (
            <button
              key={r}
              className={`nav-link ${kind === r ? "active" : ""}`}
              aria-current={kind === r ? 'page' : undefined}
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
        <header ref={headerRef} className="topbar v2-header">
          <div className="v2-brand-row">
            <button
              className="icon-button mobile-menu"
              aria-label="Open navigation"
              onClick={() => setMobile(true)}
            >
              <Menu size={21} />
            </button>
            <a className="v2-brand" href="#home" onClick={event => { event.preventDefault(); void go('home'); }}>
              <span className="v2-brand-icon"><BookOpen size={17} aria-hidden="true" /></span>
              <span>Guide for Microsoft AB-400<small>Independent study guide</small></span>
            </a>
          </div>
          <nav className="v2-nav" aria-label="Main navigation">
            {([[BookOpen, 'home', 'Study'], [Route, 'path', 'Learning path'], [ClipboardCheck, 'practice', 'Practice'], [ChartNoAxesCombined, 'progress', 'Progress']] as const).map(([Icon, destination, label]) => (
              <a key={destination} className={`nav-link${kind === destination ? ' active' : ''}`} aria-current={kind === destination ? 'page' : undefined} href={`#${destination}`}
                onClick={event => { event.preventDefault(); void go(destination); }}><Icon size={16} aria-hidden="true" />{label}</a>
            ))}
          </nav>
          <div className="topbar-actions">
            <button
              aria-label="Search the curriculum"
              className="search-trigger"
              onClick={() => setSearchOpen(true)}
            >
              <Search size={17} />
              <span>Search the curriculum</span>
            </button>
            <button
              className="button v2-theme"
              aria-label="Toggle light and dark theme"
              onClick={() => act({ type: "setTheme", theme: nextTheme })}
            >
              {nextTheme === 'light' ? <Sun size={16} /> : <Moon size={16} />}
              <span>{nextTheme === 'light' ? 'Light mode' : 'Dark mode'}</span>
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
          className={`main v2-main${kind === 'home' ? ' study-main' : ''}${kind === 'lesson' ? ' reader-main' : ''}`}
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
              {kind === "home" && (homeGuide ? <StudyHome guide={homeGuide} resume={resume}
                onward={onwardFrom(modules, homeGuide.lessonId)} review={reviewOffer} reviewTitle={lessons.find(l => l.id === reviewOffer?.lessonId)?.title} /> : (
                <div className="empty-state">
                  <h1 id="study-title" tabIndex={-1}>No guided lesson is available here</h1>
                  <p>Choose a lesson from the learning path. Your saved study record is unchanged.</p>
                  <a className="button" href="#path">Open learning path</a>
                </div>
              ))}
              {review && reviewGuide && <GuidedReview review={review} guide={reviewGuide} available={reviewAvailable} answer={reviewAnswer} pending={pending > 0}
                check={(questionId, optionId) => void act({ type: 'checkGuidedReview', questionId, optionId })} />}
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
              {guide && step && lesson && onward && (
                <GuidedReader
                  key={`${guide.lessonId}/${step.id}`}
                  guide={guide}
                  step={step}
                  saved={reading?.lessonId === lesson.id && reading.sectionId === step.id}
                  savePlace={() => void act({ type: 'savePlace', lessonId: lesson.id, sectionId: step.id })}
                  onward={onward}
                  pending={pending > 0}
                  studiedAction={studiedAction}
                  feedbackReturn={feedbackReturn}
                  reference={lessonHref(lesson.id, referenceSections?.[0]?.id ?? 'lesson-check-title')}
                  exercise={lesson.moduleId === 'M03'}
                  practice={<GuidedPractice guide={guide} checks={state.guidedChecks} pending={pending > 0}
                    check={(questionId, optionId) => void act({ type: 'checkGuided', questionId, optionId })} />}
                />
              )}
              {kind === "lesson" && !step &&
                (lesson && guide && referenceSections && onward ? (
                  <GuidedReadingLayout guide={guide}>
                    <article className="lesson-article pilot-paper">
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
                      <p className="callout neutral">Technical reference · <a href={lessonHref(lesson.id, guide.steps[1].id)}>Return to the guided lesson</a></p>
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
                      <ul className="pilot-reference-links">
                        {referenceSections.map(s => <li key={s.id}><a href={lessonHref(lesson.id, s.id)}>{s.title}</a></li>)}
                        <li><a href={lessonHref(lesson.id, 'lesson-check-title')}>Existing lesson check</a></li>
                      </ul>
                      {referenceSections.map((s, i) => (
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
                          <h2 tabIndex={-1}>{s.title}</h2>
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
                        <h2 id="lesson-check-title" tabIndex={-1}>Check your understanding</h2>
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
                          {studiedAction}
                          <a className="button" href={onward.href}>{onward.label}<ArrowRight size={16} aria-hidden="true" /></a>
                        </div>
                      </div>
                    </article>
                  </GuidedReadingLayout>
                ) : (
                  <div className="production-state">
                    <span className="badge">{lesson ? "GUIDE UNAVAILABLE" : "CONTENT IN PRODUCTION"}</span>
                    <h1>
                      {modules
                        .flatMap((m) => m.lessons)
                        .find((l) => l.id === id)?.title || "Lesson not found"}
                    </h1>
                    {lesson ? <p>The guided content could not be opened. Your saved study record is unchanged.</p> : <p>
                      This lesson is part of the 80-lesson path. Its detailed
                      teaching content and exercises have not been released yet;
                      it is not counted as an available lesson.
                    </p>}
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
                  <GuidedPracticeProgress checks={state.guidedChecks} reviewChecks={state.guidedReviewChecks} />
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
