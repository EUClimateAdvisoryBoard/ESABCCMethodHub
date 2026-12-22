/**
 * Indicator Database — main module M · 57 (route `/indicator-database`).
 *
 * One place for every progress indicator of the Secretariat: description,
 * source, yearly values, place in the assessment frameworks (system ›
 * goal / outcome / lever / enabling condition), benchmarks for 2030, 2040
 * and 2050 with their source, and projections (WEM/WAM) where they exist.
 * For each indicator the reader chooses the benchmarks, the years and the
 * method; the page shows a plain summary, charts in several configurations,
 * the change so far per year (unit, % and percentage points), the change
 * needed towards each benchmark and the score (Advisory Board 2024, Table 1).
 *
 * One name for one thing on this page: yearly values, change so far, change
 * needed, ratio (change needed ÷ change so far), score, benchmark, pathway
 * set, projections (WEM/WAM), validated, general database, project database.
 *
 * The same data and calculations ship as an Excel workbook ("Indicator
 * database v1", public/data/indicator-database/) whose formulas are checked
 * against this page's calculations by scripts/indicator-database/check_xlsx.py.
 *
 * Changes by the team ("Add data", ContributeView.tsx): signed-in users add,
 * edit and delete indicators, yearly values and benchmarks on the page. The
 * changes are stored append-only in Supabase (idb_submissions, migration 092)
 * and laid over the built data at once. The mark "Validated" / "Not validated"
 * (Validation.tsx) says whether someone has compared the data with the source.
 *
 * Databases: the general one, and a project database that starts empty and
 * takes indicators from the general one (DatabaseSwitch, PickIndicators).
 *
 * Data: public/data/indicator-database/indicators.json, built by
 * scripts/indicator-database/build.ts and fetched at runtime (behind the
 * site-auth middleware: the system indicators carry pathway values from
 * embargoed Scenario Compass data).
 *
 * Epistemic status: indicator series as curated in the Policy Gap 2.0
 * database; benchmarks from the 2024 report's underlying data and the
 * pathway screening of November 2026. AI-compiled — pending Secretariat
 * verification.
 */
'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import ModeSwitcher from '@/components/ui/ModeSwitcher';
import { FilterPill } from '@/components/ui/FilterPill';
import { EmptyState, ErrorState, LoadingState, PartialState } from '@/components/ui/StateView';
import Skeleton from '@/components/ui/Skeleton';
import { showToast } from '@/components/ui/ToastHost';
import { codecs, useUrlState } from '@/lib/useUrlState';
import {
  KIND_LABEL, SYSTEMS, SYSTEM_BY_ID,
  type Benchmark, type BenchmarkCategory, type DbIndicator, type FrameworkLayer, type IndicatorDatabaseFile,
} from '@/lib/indicator-database/types';
import {
  CATEGORIES, METHOD_LABEL, REQUIRED_LABEL, fmt, fmtSigned, historicRate, pctMeaningful, requiredChanges,
  type HistoricRate, type Method, type Required, type RequiredMode,
} from '@/lib/indicator-database/calc';
import { IndicatorChart, ScoreChip, Sparkline, SystemTile, chartLayers, usePalette, type ChartMode } from './charts';
import BenchmarksView from './BenchmarksView';
import type { PickedBenchmarks } from './ScenarioSource';
import ContributeView, { TeamHistory, type Task } from './ContributeView';
import DatabaseSwitch from './DatabaseSwitch';
import { savePick } from './PickIndicators';
import { DerivationTable, DerivationText } from './RawData';
import { ValidatedIcon, ValidationControl } from './Validation';
import { useSubmissions } from './useSubmissions';
import { useAuth } from '@/lib/auth-context';
import { GENERAL, PROJECTS, applySubmissions, projectOf, scopeTo, type Submission } from '@/lib/indicator-database/submissions';

const DATA_URL = '/data/indicator-database/indicators.json';
const XLSX_URL = '/data/indicator-database/Indicator_database_v1.xlsx';
const XLSX_TITLE =
  'Indicator database v1 — master Excel workbook. Tabs: Dashboard (settings + every indicator by system, scored live) · Indicator dashboard (one indicator in detail, with chart) · How to add an indicator · Derivations (live formulas from source data) · Sources · Derivation check · Indicators · Time series · Benchmarks · Projections · Framework · Scenario points (embargoed) · Scenario coverage · Scoring · About.';

const SOURCES: { label: string; url: string }[] = [
  { label: 'ESABCC (2024) — Towards EU climate neutrality: progress, policy gaps and opportunities (method: Table 1; indicators and benchmarks)', url: 'https://climate-advisory-board.europa.eu/reports-and-publications/towards-eu-climate-neutrality-progress-policy-gaps-and-opportunities' },
  { label: 'ESABCC (2023) — Scientific advice for the determination of an EU-wide 2040 climate target (2040 advice scenarios)', url: 'https://climate-advisory-board.europa.eu/reports-and-publications/scientific-advice-for-the-determination-of-an-eu-wide-2040' },
  { label: 'Eurostat — greenhouse gas emissions by source sector (env_air_gge)', url: 'https://doi.org/10.2908/ENV_AIR_GGE' },
  { label: 'EEA — EU greenhouse gas inventory', url: 'https://www.eea.europa.eu/en/datahub/datahubitem-view/3b7fe76c-524a-439a-bfd2-a6e4046302a2' },
];

const VIEWS = ['find', 'analyse', 'overview', 'compare', 'benchmarks', 'contribute'] as const;
type View = (typeof VIEWS)[number];
const SORTS = ['default', 'name', 'name-desc', 'latest', 'latest-asc', 'score', 'score-best'] as const;
type Sort = (typeof SORTS)[number];
const SCHEMA = {
  view: codecs.enum(VIEWS, 'find'),
  /** The database that is open: the general one or a project. */
  db: codecs.enum([GENERAL, ...PROJECTS.map((p) => p.id)], GENERAL),
  /** Only validated or only not validated indicators. */
  val: codecs.enum(['all', 'yes', 'no'] as const, 'all'),
  id: codecs.string('system-supply'),
  sys: codecs.string('all'),
  q: codecs.string(''),
  bmOnly: codecs.boolean(false),
  bm: codecs.csv(['default']),
  from: codecs.number(0),
  to: codecs.number(0),
  method: codecs.enum(['endpoints', 'regression', 'cagr'] as const, 'endpoints'),
  mode: codecs.enum(['chained', 'from-latest'] as const, 'chained'),
  chart: codecs.enum(['levels', 'index', 'change'] as const, 'levels'),
  pace: codecs.boolean(true),
  /** Projections (WEM/WAM) and single pathways start switched off, so that the first chart is calm. */
  proj: codecs.boolean(false),
  pts: codecs.boolean(false),
  rng: codecs.boolean(true),
  set: codecs.enum(['g1', 'g2'] as const, 'g1'),
  task: codecs.enum(['home', 'new', 'values', 'benchmark', 'pick', 'changes', 'edit', 'delete', 'edit-bm', 'delete-bm'] as const, 'home'),
  /** Indicator preselected in the Contribute tasks, or the only one shown on the Benchmarks page. */
  cid: codecs.string(''),
  /** Benchmark to edit or delete, within the indicator `cid`. */
  bid: codecs.string(''),
  /** Category on the Benchmarks page. */
  cat: codecs.enum(['all', 'point', 'policy', 'scenario'] as const, 'all'),
  /** Order of the list in “Find an indicator”. */
  sort: codecs.enum(SORTS, 'default'),
};

// ── shared wording and styles ────────────────────────────────────────────

const VIEW_LABEL: Record<View, string> = {
  find: 'Indicators',
  analyse: 'Indicator',
  overview: 'By system',
  compare: 'Compare',
  benchmarks: 'Benchmarks',
  contribute: 'Add data',
};

/** What a pathway set is, in the words of the benchmark descriptions in the data. Shown once in each view that uses the sets. */
const SETS_NOTE =
  'A pathway set is a group of modelled EU pathways that reach net zero by 2050. The 85–90 % set cuts EU net greenhouse gas emissions by 85–90 % by 2040, compared with 1990. The 90–95 % set cuts them by 90–95 %. The benchmark of a set is its median, the middle value of its pathways.';
const PROJECTIONS_NOTE =
  'Projections (WEM/WAM) are the Member States’ own greenhouse gas projections: WEM = with existing measures, WAM = with additional measures.';
const NM_NOTE = 'Not meaningful: the starting value is too small for a change in %.';
const CAP_NOTE = '* Score lowered to that of the first benchmark. A later benchmark cannot score better than the first one.';

const LAYER_LABEL: Record<FrameworkLayer, string> = { goal: 'Goal', outcome: 'Outcome', lever: 'Lever', enabling: 'Enabling condition' };

const muted = 'text-tertiary dark:text-[var(--mh-muted)]';
const strong = 'text-tertiary-dark dark:text-[var(--mh-fg)]';
const link = 'mh-focus rounded-sm text-primary underline-offset-2 hover:underline dark:text-secondary-lighter';
const card = 'rounded-lg border border-grey-200 p-4 dark:border-[var(--mh-border)]';
const field = 'mh-focus rounded-md border border-grey-300 px-3 py-2 text-[13px] dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]';
const outlineBtn = 'mh-focus rounded-md border border-secondary px-3 py-1.5 text-[12.5px] font-semibold text-secondary hover:bg-secondary/5 dark:border-secondary-lighter dark:text-secondary-lighter';
const summaryCls = `${link} cursor-pointer py-1 text-[12px] font-semibold`;

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en-GB')} ${n === 1 ? one : many}`;

/** “2026-12-11” → “11 December 2026”; anything else is returned as it is. */
function longDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return iso;
  return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

/** Unit of a change per year: percentage points for indicators measured in %, the indicator's unit otherwise. */
const perYear = (d: DbIndicator) => (d.isShare ? 'percentage points per year' : `${d.unit} per year`);

// ── analysis ─────────────────────────────────────────────────────────────

interface Analysis {
  from: number;
  to: number;
  selected: Benchmark[];
  hist: HistoricRate | null;
  req: Required[];
}

function selectedBenchmarks(d: DbIndicator, bm: string[] | null): Benchmark[] {
  if (!bm || (bm.length === 1 && bm[0] === 'default')) return d.benchmarks.filter((b) => b.defaultOn);
  return d.benchmarks.filter((b) => bm.includes(b.id));
}

function analyse(d: DbIndicator, o: { from?: number; to?: number; method: Method; mode: RequiredMode; bm: string[] | null }): Analysis {
  const first = d.series[0]?.year ?? 2005;
  const last = d.series[d.series.length - 1]?.year ?? 2024;
  const from = o.from || Math.max(2005, first);
  const to = o.to || last;
  const selected = selectedBenchmarks(d, o.bm);
  const hist = historicRate(d.series, from, to, o.method, d.isShare);
  return { from, to, selected, hist, req: requiredChanges(d.series, selected, hist, d.direction, d.isShare, o.mode) };
}

/** True when the benchmark is already met: no further change is needed (the same test as in the score). */
const isMet = (r: Required, d: DbIndicator) => r.abs * (d.direction === 'down' ? -1 : 1) <= 0;

/** In words, which settings the scores use. Built from the settings, so the text is always true. */
function settingsSentences(method: Method, mode: RequiredMode): [string, string] {
  return [
    `Change so far: ${METHOD_LABEL[method].charAt(0).toLowerCase()}${METHOD_LABEL[method].slice(1)}.`,
    mode === 'chained'
      ? 'Change needed: from the latest value to the first benchmark, then from one benchmark to the next.'
      : 'Change needed: from the latest value to each benchmark.',
  ];
}

// ── data hook ────────────────────────────────────────────────────────────

type Load = { state: 'loading' } | { state: 'error'; message: string } | { state: 'ready'; file: IndicatorDatabaseFile };

/** An error whose message is already written for the reader. */
class ReadableError extends Error {}

function useData(): [Load, () => void] {
  const [load, setLoad] = useState<Load>({ state: 'loading' });
  const [nonce, setNonce] = useState(0);
  useEffect(() => {
    let cancelled = false;
    setLoad({ state: 'loading' });
    (async () => {
      try {
        const res = await fetch(DATA_URL, { cache: 'no-store' });
        if (!res.ok) throw new ReadableError(`The server did not respond as expected (code ${res.status}). Try again. If it fails again, tell the MethodHub administrator.`);
        const file = (await res.json()) as IndicatorDatabaseFile;
        // A 200 with an empty or truncated body must not look like an empty database.
        if (!file?.indicators?.length) throw new ReadableError('The indicator data arrived empty. Try again. If it stays empty, tell the MethodHub administrator.');
        if (!cancelled) setLoad({ state: 'ready', file });
      } catch (e) {
        const message = e instanceof ReadableError
          ? e.message
          : `The indicator data could not be read. Check your connection and try again. If it fails again, tell the MethodHub administrator. (Detail: ${(e as Error).message})`;
        if (!cancelled) setLoad({ state: 'error', message });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [nonce]);
  return [load, useCallback(() => setNonce((n) => n + 1), [])];
}

// ── page ─────────────────────────────────────────────────────────────────

export default function IndicatorDatabase() {
  const [load, retry] = useData();
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 sm:py-8">
        <h1 className={`mb-3 text-2xl font-bold ${strong}`}>Indicator Database</h1>
        {load.state === 'loading' && (
          <div className="mt-6 space-y-4">
            <LoadingState label="Loading the indicator database…" />
            <Skeleton.Block />
          </div>
        )}
        {load.state === 'error' && (
          <div className="mt-6">
            <ErrorState title="The indicator database could not be loaded" body={load.message} primaryAction={{ label: 'Try again', onClick: retry }} />
          </div>
        )}
        {load.state === 'ready' && <Explorer file={load.file} />}
        <SourcesPanel />
      </main>
      <SiteFooter />
    </>
  );
}

/** Caveats and sources, folded: the one line that must be seen stays visible. */
function SourcesPanel() {
  return (
    <section className={`mt-10 border-t border-grey-200 pt-3 text-[12px] dark:border-[var(--mh-border)] ${muted}`}>
      <p>Internal only: the system indicators contain embargoed pathway data. Scores are an aid to judgement and have not been fact-checked.</p>
      <details>
        <summary className={summaryCls}>Caveats &amp; sources</summary>
        <ul className="mt-2 max-w-4xl list-disc space-y-1.5 pl-4 leading-relaxed">
          <li>
            Indicators and descriptions: Policy Gap 2.0 indicator database. Benchmarks: the data behind the Advisory Board&apos;s
            2024 report, converted to the unit used here; for the seven system indicators, two sets of pathways screened in November 2026.
          </li>
          <li><ScoreRule /></li>
          <li>
            A change in % per year is the change per year divided by the value in the first of the years used (with the trend-line
            method, the value of the line in that year; with compound growth, the change so far is the compound rate).
          </li>
          <li>The system indicators use the system boundaries of the industry report (chapter 1), those of the 2024 report the sectors of the greenhouse gas inventory (CRF).</li>
          <li>{PROJECTIONS_NOTE}</li>
        </ul>
        <ul className="mt-3 space-y-1">
          {SOURCES.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className={link}>{s.label} ↗</a></li>)}
        </ul>
      </details>
    </section>
  );
}

/** How the score follows from the ratio (the bands are those of `categorise` in calc.ts). */
function ScoreRule() {
  return (
    <>
      How the score is calculated (Advisory Board 2024, Table 1). Ratio = change needed per year ÷ change so far per
      year. Ratio up to 1: on track. Above 1 and below 1.5: almost on track. From 1.5 and below 2: somewhat off track.
      2 or more: considerably off track. If the indicator has moved away from the benchmark: wrong direction. If the
      benchmark is already met: on track. A later benchmark cannot score better than the first one.
    </>
  );
}

// ── explorer ─────────────────────────────────────────────────────────────

type U = ReturnType<typeof useUrlState<typeof SCHEMA>>[0];
type SetU = ReturnType<typeof useUrlState<typeof SCHEMA>>[1];

/** Bottom edge of the sticky site header, so that a scroll target is not hidden under it. */
function headerBottom(): number {
  const h = document.querySelector('header');
  if (!h || getComputedStyle(h).position !== 'sticky') return 0;
  return Math.max(0, h.getBoundingClientRect().bottom);
}

/** Bring the top of an element just below the site header (at once: no animation to switch off). */
function scrollBelowHeader(el: Element | null) {
  if (!el) return;
  window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerBottom() - 12) });
}

function Explorer({ file: built }: { file: IndicatorDatabaseFile }) {
  const [u, setU] = useUrlState(SCHEMA);
  const subs = useSubmissions();
  // Benchmarks chosen from the scenarios on the Benchmarks page, on their way into the entry form.
  const [prefill, setPrefill] = useState<PickedBenchmarks | null>(null);
  const { requireAuth } = useAuth();
  const st = subs.st;
  const team: Submission[] = st.state === 'ready' ? st.subs : [];
  /** Every indicator of every database, with the team's changes. */
  const full = useMemo(() => applySubmissions(built, team), [built, team]);
  /** What the open database shows. */
  const file = useMemo(() => scopeTo(full, u.db), [full, u.db]);
  const project = projectOf(full, u.db);
  const byId = useMemo(() => new Map(file.indicators.map((d) => [d.id, d])), [file]);
  const defaults = useMemo(
    () => new Map(file.indicators.map((d) => [d.id, analyse(d, { method: u.method as Method, mode: u.mode as RequiredMode, bm: null })])),
    [file, u.method, u.mode],
  );
  const hasSystems = file.indicators.some((d) => d.group === 'system' && SYSTEM_BY_ID[d.system].core);

  // Where the reader was before an indicator was opened, so that “Back” returns to the same place in the list.
  const origin = useRef<{ view: View; y: number } | null>(null);
  // Why the view is about to change: an indicator was opened, “Back” was pressed, or a tab or button was used.
  const intent = useRef<{ why: 'open' | 'back' | 'switch'; at: number } | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  const seen = useRef({ view: u.view, id: u.id });

  /** A change of view is a step the browser Back button can undo. */
  const go = (patch: Partial<U>) => {
    // Nothing to do, and no extra history entry, when the reader is already there.
    if ((Object.keys(patch) as (keyof U)[]).every((k) => JSON.stringify(patch[k]) === JSON.stringify(u[k]))) return;
    intent.current = { why: 'switch', at: Date.now() };
    setU(patch, { push: true });
  };
  /** Open the page of one indicator, in the database it is in. */
  const open = (id: string, bm: string[] = ['default']) => {
    const db = byId.has(id) ? u.db : full.indicators.find((d) => d.id === id)?.home ?? GENERAL;
    if (u.view !== 'analyse') origin.current = { view: u.view as View, y: window.scrollY };
    intent.current = { why: 'open', at: Date.now() };
    setU({ view: 'analyse', db, id, bm, from: 0, to: 0 }, { push: true });
  };
  const backTo: View = origin.current?.view ?? 'find';
  const back = () => {
    intent.current = { why: 'back', at: Date.now() };
    setU({ view: backTo }, { push: true });
  };

  useEffect(() => {
    const before = seen.current;
    seen.current = { view: u.view, id: u.id };
    // An intent counts only for the change it was set for (a moment ago), not for a later Back or Forward.
    const why = intent.current && Date.now() - intent.current.at < 1500 ? intent.current.why : null;
    intent.current = null;
    if (before.view === u.view && before.id === u.id) return;
    let frame = 0;
    if (u.view === 'analyse' && why === 'open') {
      // Show the indicator, not the place in the list the reader clicked on, and say so to assistive technology.
      frame = requestAnimationFrame(() => {
        scrollBelowHeader(document.querySelector('[data-guide="analyse-top"]'));
        document.getElementById('idb-analyse-title')?.focus({ preventScroll: true });
      });
    } else if (before.view === 'analyse' && u.view !== 'analyse' && why !== 'switch' && origin.current?.view === u.view) {
      // Back to the list (by the link or by the browser): return to the row the reader left.
      const y = origin.current.y;
      frame = requestAnimationFrame(() => window.scrollTo({ top: y }));
    } else if (before.view !== u.view && !(u.view === 'contribute' && u.task !== 'home')) {
      // Another view: start at its top, with the tabs still in sight. (The forms scroll to themselves.)
      frame = requestAnimationFrame(() => scrollBelowHeader(strip.current));
    }
    return () => cancelAnimationFrame(frame);
  }, [u.view, u.id, u.task]);

  const changedSettings = u.method !== 'endpoints' || u.mode !== 'chained';

  /** Take an indicator out of the project. The indicator itself stays in the general database. */
  const unpick = async (id: string) => {
    if (project && await savePick(subs, project.id, [], [id])) {
      showToast({ tone: 'success', message: `Taken out of “${project.name}”`, description: 'It is still in the general database.' });
      if (u.view === 'analyse') go({ view: 'find' });
    }
  };
  const inspected = byId.get(u.id);
  const elsewhere = inspected ? undefined : full.indicators.find((d) => d.id === u.id);
  const emptyProject = !!project && file.indicators.length === 0 && u.view !== 'contribute' && u.view !== 'analyse';

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <DatabaseSwitch file={full} db={u.db} subs={subs} onChange={(db) => go({ db, q: '', sys: 'all', val: 'all', cid: '', bid: '', ...(u.view === 'analyse' ? { view: 'find' as const } : {}), ...(u.view === 'contribute' ? { task: 'home' as const } : {}) })} />
        {!project && <a href={XLSX_URL} title={`${XLSX_TITLE} Data as of ${longDate(file.built)}, without the changes of the team.`} className={`${link} text-[12.5px] font-semibold`}>Excel workbook ({file.version}) ↓</a>}
      </div>
      <div ref={strip} className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <ModeSwitcher
          className="max-w-full flex-wrap"
          size="compact"
          ariaLabel="View"
          // The page of one indicator belongs to the list it was opened from.
          value={(u.view === 'analyse' ? 'find' : u.view) as View}
          onChange={(v) => {
            if (v === u.view && !(v === 'contribute' && u.task !== 'home')) return;
            // The Benchmarks tab starts with all indicators, and “Add data” with the choice of tasks.
            go({ view: v, ...(v === 'benchmarks' || v === 'contribute' ? { cid: '', bid: '' } : {}), ...(v === 'contribute' ? { task: 'home' as const } : {}) });
          }}
          modes={(['find', 'overview', 'compare', 'benchmarks', 'contribute'] as View[]).filter((v) => v !== 'overview' || hasSystems || u.view === 'overview').map((id) => ({ id, label: VIEW_LABEL[id] }))}
        />
        <button type="button" data-guide="add-button" onClick={() => go({ view: 'contribute', task: 'new', cid: '' })} className="mh-focus inline-flex min-h-9 items-center gap-2 rounded-md bg-secondary px-4 py-1.5 text-[13.5px] font-bold text-white hover:opacity-90">
          <span aria-hidden="true" className="text-[17px] leading-none">+</span> New indicator
        </button>
      </div>
      {/* Without the team's changes the page would show old data as if they were the present ones: it says so. */}
      {(st.state === 'error' || st.state === 'not-configured') && u.view !== 'contribute' && (
        <p role="alert" className={`mt-3 rounded-md border border-[var(--mh-status-danger)] bg-[var(--mh-status-danger-bg)] px-3 py-2 text-[12.5px] ${strong}`}>
          <b>The changes of the team could not be loaded.</b> You see the original data without them, and no validation marks.{' '}
          {st.state === 'error' && <button type="button" className="mh-focus min-h-6 rounded-sm font-semibold underline" onClick={subs.reload}>Try again</button>}
        </p>
      )}
      {st.state === 'signed-out' && u.view !== 'contribute' && !emptyProject && (
        <p className={`mt-3 text-[12.5px] ${strong}`}>
          <button type="button" className="mh-focus min-h-6 rounded-sm font-semibold underline" onClick={() => void requireAuth('Sign in to see the changes of the team.')}>Sign in</button> to see the changes, validation marks and project databases of the team.
        </p>
      )}
      {changedSettings && (u.view === 'find' || u.view === 'overview' || u.view === 'compare') && (
        <p role="status" className={`mt-3 rounded-md border border-[var(--mh-status-warning)] bg-[var(--mh-status-warning-bg)] px-3 py-2 text-[12.5px] ${strong}`}>
          The scores do not use the standard settings.{' '}
          <button type="button" className="mh-focus min-h-6 rounded-sm font-semibold underline" onClick={() => setU({ method: 'endpoints', mode: 'chained' })}>Reset</button>
        </p>
      )}
      <div className="mt-4">
        {emptyProject && (st.state === 'loading' ? <LoadingState label="Loading the project…" /> : st.state === 'signed-out' ? (
          <EmptyState title="Sign in to open the project" body="Project databases are only for signed-in members of the team." primaryAction={{ label: 'Sign in', onClick: () => void requireAuth('Sign in to open the project.') }} />
        ) : st.state === 'ready' && (
          <div data-guide="project-empty">
            <EmptyState
              title={`“${project!.name}” has no indicators yet`}
              body="Choose the ones you need from the general database, or create new ones."
              primaryAction={{ label: 'Add from the general database', onClick: () => go({ view: 'contribute', task: 'pick', cid: '' }) }}
              secondaryActions={[{ label: 'New indicator', onClick: () => go({ view: 'contribute', task: 'new', cid: '' }) }]}
            />
          </div>
        ))}
        {!emptyProject && u.view === 'find' && <FindView file={file} u={u} setU={setU} go={go} defaults={defaults} open={open} project={!!project} unpick={unpick} />}
        {u.view === 'analyse' && (inspected ? (
          <AnalyseView ind={inspected} full={full} u={u} setU={setU} go={go} open={open} team={team} subs={subs} back={back} backLabel={`← ${VIEW_LABEL[backTo === 'analyse' ? 'find' : backTo]}`} unpick={project && !inspected.home ? unpick : undefined} />
        ) : st.state === 'loading' ? <LoadingState label="Loading the indicator…" /> : (
          <EmptyState
            title={elsewhere ? `“${elsewhere.name}” is not in this database` : 'This indicator is not in the database'}
            body={elsewhere ? 'It is in another one.' : 'The link may be old, or the indicator has been deleted.'}
            primaryAction={elsewhere ? { label: 'Open it there', onClick: () => open(elsewhere.id) } : { label: 'See all indicators', onClick: () => go({ view: 'find' }) }}
          />
        ))}
        {!emptyProject && u.view === 'overview' && (hasSystems ? <OverviewView file={file} u={u} setU={setU} open={open} />
          : <EmptyState title="No system indicators in this project" body="This view shows the greenhouse gas emissions of the six systems. Add them from the general database." primaryAction={{ label: 'Add from the general database', onClick: () => go({ view: 'contribute', task: 'pick', cid: '' }) }} />)}
        {!emptyProject && u.view === 'compare' && <CompareView file={file} defaults={defaults} open={open} u={u} setU={setU} />}
        {!emptyProject && u.view === 'benchmarks' && (
          <BenchmarksView
            file={file} cat={u.cat as BenchmarkCategory | 'all'} sys={u.sys} q={u.q} only={u.cid}
            set={({ only, ...x }) => setU({ ...x, ...(only != null ? { cid: only } : {}) })}
            open={open}
            change={(op, id, bm) => go({ view: 'contribute', task: op === 'edit' ? 'edit-bm' : 'delete-bm', cid: id, bid: bm })}
            add={(id) => go({ view: 'contribute', task: 'benchmark', cid: id, bid: '' })}
            usePicked={(x) => { setPrefill(x); go({ view: 'contribute', task: 'benchmark', bid: '' }); }}
          />
        )}
        {u.view === 'contribute' && (
          <ContributeView file={full} shown={file.indicators} project={project} subs={subs} task={u.task as Task} setTask={(t) => setU({ task: t, cid: '', bid: '' })} focusId={u.cid} benchmarkId={u.bid}
            prefill={prefill} onPrefilled={() => setPrefill(null)} openIndicator={open} toBenchmarks={() => go({ view: 'benchmarks', bid: '' })} toList={() => go({ view: 'find', cid: '', bid: '' })} />
        )}
      </div>
    </>
  );
}

function SystemSelect({ u, setU, counts }: { u: U; setU: SetU; counts: Map<string, number> }) {
  return (
    <select value={u.sys} onChange={(e) => setU({ sys: e.target.value })} aria-label="System" className={field}>
      <option value="all">All systems ({[...counts.values()].reduce((a, b) => a + b, 0)})</option>
      {SYSTEMS.map((s) => <option key={s.id} value={s.id}>{s.name} ({counts.get(s.id) ?? 0})</option>)}
    </select>
  );
}

/** The column (2030, 2040 or 2050) a benchmark year is shown in. */
const scoreColumn = (year: number) => (year <= 2030 ? 2030 : year <= 2040 ? 2040 : 2050);

/** The scores of the first scored benchmark per year (2030, 2040, 2050). */
function yearScores(a: Analysis | undefined) {
  const out = new Map<number, Required>();
  for (const r of a?.req ?? []) {
    const y = scoreColumn(r.benchmark.year);
    if (!out.has(y)) out.set(y, r);
  }
  return out;
}

/** Rate for compact cells: pp for indicators measured in %, % of the starting value otherwise, n/m when the base is too small. */
function rateText(d: DbIndicator, a: Analysis, pct: number | null, abs: number | null): string {
  if (abs == null) return '–';
  if (d.isShare) return `${fmtSigned(abs)} pp`;
  return pctMeaningful(a.hist, d.series[d.series.length - 1]?.value) ? `${fmtSigned(pct)} %` : 'n/m';
}

/** The same rate with “n/m” and “pp” explained to the mouse and to screen readers. */
function Rate({ d, a, pct, abs }: { d: DbIndicator; a: Analysis; pct: number | null; abs: number | null }) {
  const t = rateText(d, a, pct, abs);
  if (t === 'n/m') return <abbr title={NM_NOTE} className="cursor-help no-underline">n/m<span className="sr-only"> (not meaningful)</span></abbr>;
  if (t.endsWith(' pp')) return <>{t.slice(0, -3)} <abbr title="percentage points" className="no-underline">pp</abbr></>;
  return <>{t}</>;
}

/** How to read the scores and changes: folded, below the table. */
function HowToRead({ u, children }: { u: U; children?: React.ReactNode }) {
  return (
    <Disclosure className="mt-3" summary="How to read this">
      <div className={`mt-1 max-w-4xl space-y-1.5 text-[12px] leading-relaxed ${muted}`}>
        {children}
        <p><ScoreRule /></p>
        <p>
          Changes run from 2005, or the first year with a value, to the latest year, and are in % of the first year&apos;s value. pp = percentage points. n/m = not meaningful
          (the starting value is too small). {CAP_NOTE} {settingsSentences(u.method as Method, u.mode as RequiredMode).join(' ')}
        </p>
      </div>
    </Disclosure>
  );
}

/** A disclosure that remembers whether the reader opened it. */
function Disclosure({ summary, defaultOpen = false, className = '', children }: { summary: React.ReactNode; defaultOpen?: boolean; className?: string; children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <details open={isOpen} onToggle={(e) => setIsOpen(e.currentTarget.open)} className={className}>
      <summary className={summaryCls}>{summary}</summary>
      {children}
    </details>
  );
}

// ── Find ─────────────────────────────────────────────────────────────────

/** Every word of the search must appear somewhere in the indicator's code, name, description, source or framework texts. */
function matchesSearch(d: DbIndicator, words: string[]): boolean {
  if (!words.length) return true;
  const hay = `${d.code ?? ''} ${d.name} ${d.description} ${d.source} ${SYSTEM_BY_ID[d.system].name} ${d.locations.map((l) => l.node).join(' ')}`.toLowerCase();
  return words.every((w) => hay.includes(w));
}

function SortHeader({ label, sortBy, hint, sort, first, second, setU, rowSpan, className = '' }: { label: string; sortBy: string; hint?: string; sort: Sort; first: Sort; second: Sort; setU: SetU; rowSpan?: number; className?: string }) {
  const state = sort === first ? 1 : sort === second ? 2 : 0;
  const aria = sort === first || sort === second ? (sort.endsWith('-asc') || sort === 'name' || sort === 'score-best' ? 'ascending' : 'descending') : 'none';
  return (
    <th scope="col" rowSpan={rowSpan} aria-sort={aria} className={`px-3 py-2 align-bottom ${className}`}>
      <button
        type="button"
        onClick={() => setU({ sort: state === 0 ? first : state === 1 ? second : 'default' })}
        title={state === 0 ? `Sort by ${sortBy}` : state === 1 ? 'Reverse the order' : 'Back to the standard order'}
        className="mh-focus inline-flex min-h-6 items-center gap-1 rounded-sm text-left uppercase tracking-[0.06em] hover:underline"
      >
        {label}
        <span className="sr-only"> (sort by {sortBy})</span>
        <span aria-hidden="true" className={state ? '' : 'opacity-60'}>{state === 0 ? '↕' : aria === 'ascending' ? '↑' : '↓'}</span>
      </button>
      {hint && <span className="block text-[10.5px] font-normal normal-case tracking-normal">{hint}</span>}
    </th>
  );
}

function FindView({ file, u, setU, go, defaults, open, project, unpick }: { project: boolean; unpick: (id: string) => void; file: IndicatorDatabaseFile; u: U; setU: SetU; go: (patch: Partial<U>) => void; defaults: Map<string, Analysis>; open: (id: string) => void }) {
  const words = u.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const found = file.indicators.filter((d) => (!u.bmOnly || d.benchmarks.length) && matchesSearch(d, words));
  const base = found.filter((d) => u.val === 'all' || !!d.validation === (u.val === 'yes'));
  const inSys = found.filter((d) => u.sys === 'all' || d.system === u.sys);
  const nValid = inSys.filter((d) => d.validation).length;
  const clear = { q: '', sys: 'all', bmOnly: false, val: 'all' as const };
  const counts = new Map<string, number>();
  for (const d of base) counts.set(d.system, (counts.get(d.system) ?? 0) + 1);
  const sort = u.sort as Sort;
  const rows = (() => {
    const list = base.filter((d) => u.sys === 'all' || d.system === u.sys);
    if (sort === 'default') return list;
    const lastYear = (d: DbIndicator) => d.series[d.series.length - 1]?.year ?? null;
    const score = (d: DbIndicator) => yearScores(defaults.get(d.id)).get(2030)?.category ?? null;
    // Indicators without a value or a score stay at the end in both directions.
    const byNumber = (get: (d: DbIndicator) => number | null, dir: 1 | -1) => (a: DbIndicator, b: DbIndicator) => {
      const x = get(a), y = get(b);
      if (x == null || y == null) return x == null ? (y == null ? 0 : 1) : -1;
      return (x - y) * dir;
    };
    const cmp =
      sort === 'name' ? (a: DbIndicator, b: DbIndicator) => a.name.localeCompare(b.name, 'en')
      : sort === 'name-desc' ? (a: DbIndicator, b: DbIndicator) => b.name.localeCompare(a.name, 'en')
      : sort === 'latest' ? byNumber(lastYear, -1)
      : sort === 'latest-asc' ? byNumber(lastYear, 1)
      : sort === 'score' ? byNumber(score, -1)
      : byNumber(score, 1);
    return [...list].sort(cmp);
  })();
  const thBase = 'bg-grey-50 dark:bg-[var(--mh-card)]';

  return (
    <section aria-label="Find an indicator">
      <h2 className="sr-only">Indicators</h2>
      <div className="flex flex-wrap items-center gap-2">
        <input type="search" value={u.q} onChange={(e) => setU({ q: e.target.value })} aria-label="Search the indicators" placeholder="Search by name, code or keyword"
          className={`${field} min-w-[220px] flex-1 placeholder:text-tertiary-light dark:placeholder:text-[var(--mh-muted)]`} />
        <SystemSelect u={u} setU={setU} counts={counts} />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter">
          <FilterPill label="Validated" icon="✓" active={u.val === 'yes'} count={nValid} onClick={() => setU({ val: u.val === 'yes' ? 'all' : 'yes' })} />
          <FilterPill label="Not validated" active={u.val === 'no'} count={inSys.length - nValid} onClick={() => setU({ val: u.val === 'no' ? 'all' : 'no' })} />
          <FilterPill label="With benchmarks" active={u.bmOnly} onClick={() => setU({ bmOnly: !u.bmOnly })} />
        </div>
        {project && <button type="button" className={outlineBtn} onClick={() => go({ view: 'contribute', task: 'pick', cid: '' })}>+ From the general database</button>}
      </div>
      {rows.length === 0 ? (
        <div className="mt-4">
          {base.length > 0 ? (
            <EmptyState
              title={`No match in ${SYSTEM_BY_ID[u.sys as keyof typeof SYSTEM_BY_ID]?.name ?? 'this system'}`}
              body={`${plural(base.length, 'indicator')} in other systems ${base.length === 1 ? 'matches' : 'match'} your search.`}
              primaryAction={{ label: 'Show all systems', onClick: () => setU({ sys: 'all' }) }}
              secondaryActions={[{ label: 'Clear all filters', onClick: () => setU(clear) }]}
            />
          ) : (
            <EmptyState
              title="No indicator matches"
              body="Try other words, or clear the filters."
              primaryAction={{ label: 'Clear filters', onClick: () => setU(clear) }}
              secondaryActions={[{ label: 'New indicator', onClick: () => go({ view: 'contribute', task: 'new', cid: '' }) }]}
            />
          )}
        </div>
      ) : (
        <>
          <p className="sr-only" role="status">{plural(rows.length, 'indicator')} shown</p>
          <div className="relative mt-3 rounded-lg border border-grey-200 dark:border-[var(--mh-border)] md:overflow-x-auto lg:overflow-visible">
            <table className="w-full text-left text-[12.5px] md:min-w-[860px]">
              <caption className="sr-only">Indicators with their latest value, change so far and scores against the pre-selected benchmarks for 2030, 2040 and 2050</caption>
              <thead className={`hidden text-[11px] uppercase tracking-[0.06em] md:table-header-group lg:sticky lg:top-[73px] lg:z-10 ${thBase} ${muted}`}>
                <tr>
                  <th scope="col" rowSpan={2} className="w-[92px] px-3 py-2 text-center align-bottom">Validated</th>
                  <SortHeader label="Indicator" sortBy="name" sort={sort} first="name" second="name-desc" setU={setU} rowSpan={2} />
                  <th scope="col" rowSpan={2} className="px-3 py-2 align-bottom">Trend</th>
                  <SortHeader label="Latest value" sortBy="latest year" sort={sort} first="latest" second="latest-asc" setU={setU} rowSpan={2} className="text-right [&>button]:justify-end" />
                  <th scope="col" rowSpan={2} className="px-3 py-2 text-right align-bottom">
                    Change so far
                    <span className="block text-[10.5px] font-normal normal-case tracking-normal">per year</span>
                  </th>
                  <th scope="colgroup" colSpan={3} className="border-b border-grey-200 px-3 pb-1 pt-2 text-left dark:border-[var(--mh-border)]">Score</th>
                </tr>
                <tr>
                  <SortHeader label="2030" sortBy="2030 score" sort={sort} first="score" second="score-best" setU={setU} className="!py-1.5" />
                  <th scope="col" className="px-3 py-1.5">2040</th>
                  <th scope="col" className="px-3 py-1.5">2050</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((d) => {
                  const a = defaults.get(d.id);
                  const last = d.series[d.series.length - 1];
                  const ys = yearScores(a);
                  const noTrend = <span title="A change per year needs at least two yearly values from 2005 on." className={`text-[11.5px] ${muted}`}>no trend yet</span>;
                  return (
                    <tr key={d.id} className="group block border-t border-grey-200 px-3 py-2.5 first:border-t-0 hover:bg-grey-50 dark:border-[var(--mh-border)] dark:hover:bg-[var(--mh-card)] md:table-row md:p-0 md:align-top">
                      <td className="float-left mr-2.5 block md:float-none md:mr-0 md:table-cell md:px-3 md:py-2 md:text-center"><ValidatedIcon ind={d} size={22} /></td>
                      <td className="block md:table-cell md:px-3 md:py-2">
                        <div>
                          <div className="min-w-0">
                            <button type="button" onClick={() => open(d.id)} className={`${link} min-h-6 text-left font-semibold`}>
                              {d.code ? <span className={`mr-1.5 font-mono text-[11px] font-normal ${muted}`}>{d.code}{' '}</span> : null}
                              {d.name}
                            </button>
                            <span className={`block text-[11px] ${muted}`}>
                              {SYSTEM_BY_ID[d.system].name}
                              {project && !d.home && <> · <button type="button" className="mh-focus rounded-sm underline-offset-2 hover:underline" onClick={() => unpick(d.id)} aria-label={`Take ${d.name} out of this project`}>take out</button></>}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="inline-block pr-3 align-middle md:table-cell md:px-3 md:py-2 md:align-top"><Sparkline ind={d} /></td>
                      <td className="block font-mono tabular-nums md:table-cell md:px-3 md:py-2 md:text-right">
                        <span className={`mr-1 font-sans text-[11px] md:hidden ${muted}`}>Latest value:</span>
                        {last ? `${fmt(last.value)} (${last.year})` : '–'}
                        <span className={`ml-1 text-[10.5px] md:ml-0 md:block ${muted}`}>{d.unit}</span>
                      </td>
                      <td className="block font-mono tabular-nums md:table-cell md:px-3 md:py-2 md:text-right">
                        <span className={`mr-1 font-sans text-[11px] md:hidden ${muted}`}>Change so far per year:</span>
                        {a?.hist ? <Rate d={d} a={a} pct={a.hist.pct} abs={a.hist.abs} /> : d.series.length ? noTrend : '–'}
                      </td>
                      {[2030, 2040, 2050].map((y) => {
                        const r = ys.get(y);
                        const pre = d.benchmarks.filter((b) => b.defaultOn && scoreColumn(b.year) === y);
                        const label = r ? CATEGORIES[r.category].label : '';
                        return (
                          <td key={y} className="mr-3 mt-1 inline-block align-top md:mr-0 md:mt-0 md:table-cell md:w-[156px] md:px-3 md:py-2">
                            <span className={`mr-1 text-[11px] md:hidden ${muted}`}>{y}:</span>
                            {r ? (
                              <ScoreChip compact category={r.category} title={`${r.benchmark.label} (${fmt(r.benchmark.value, 2)} ${d.unit}): ${label}${r.capped ? '. Score lowered to that of the first benchmark.' : ''}`}>
                                {`${r.benchmark.year !== y ? `${r.benchmark.year}: ` : ''}${label}${r.capped ? '\u00a0*' : ''}`}
                              </ScoreChip>
                            ) : !pre.length ? (
                              <span className={`text-[11px] ${muted}`}>–<span className="sr-only"> no pre-selected benchmark</span></span>
                            ) : !d.series.length ? (
                              <span title="This indicator has no yearly values, so there is no score." className={`text-[11.5px] ${muted}`}>no values yet</span>
                            ) : !a?.hist ? noTrend : (
                              <span title={`The year of the benchmark (${pre[0].year}) is not after the latest value (${last?.year}), so no change is needed any more and there is no score.`} className={`text-[11.5px] ${muted}`}>
                                benchmark year reached
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <HowToRead u={u} />
        </>
      )}
    </section>
  );
}

// ── Analyse ──────────────────────────────────────────────────────────────

/** Why no change per year can be computed, in the reader's words. Null when it can. */
function noTrendReason(ind: DbIndicator, a: Analysis, custom: boolean): { text: string; reset: boolean } | null {
  if (a.hist) return null;
  const n = ind.series.length;
  if (n === 0) {
    return {
      text: ind.group === 'system'
        ? 'This indicator has benchmarks from the pathway sets but no yearly values, because the greenhouse gas inventory does not report this category. So there is no change so far and no score.'
        : 'This indicator has no yearly values yet. So there is no change so far and no score.',
      reset: false,
    };
  }
  if (n === 1) {
    return { text: `This indicator has one yearly value (${ind.series[0].year}: ${fmt(ind.series[0].value, 2)} ${ind.unit}). A change per year needs at least two values. So there is no change so far and no score.`, reset: false };
  }
  if (a.from >= a.to) {
    return custom
      ? { text: `The first year (${a.from}) must be before the last year (${a.to}). Choose a later last year, or reset the years.`, reset: true }
      : { text: `The page measures the change so far from 2005 on. This indicator has no value after ${a.to}, so choose an earlier first year.`, reset: false };
  }
  return custom
    ? { text: `Fewer than two yearly values lie between ${a.from} and ${a.to}. Choose a longer period, or reset the years.`, reset: true }
    : { text: `Fewer than two yearly values lie between ${a.from} and ${a.to}. Choose an earlier first year.`, reset: false };
}

/** The four figures of the indicator. Every number is one the page already computes (`analyse`). */
function KeyFigures({ ind, a }: { ind: DbIndicator; a: Analysis }) {
  const last = ind.series[ind.series.length - 1];
  const r = a.req[0];
  const unit = ind.isShare ? 'percentage points per year' : `${ind.unit} per year`;
  const tile = (label: string, value: React.ReactNode, sub: React.ReactNode) => (
    <div className="min-w-0 rounded-md bg-grey-50 px-3 py-2 dark:bg-[var(--mh-card)]">
      <dt className={`text-[11.5px] ${muted}`}>{label}</dt>
      <dd className={`font-mono text-[19px] font-bold tabular-nums ${strong}`}>{value}</dd>
      <dd className={`text-[11.5px] ${muted}`}>{sub}</dd>
    </div>
  );
  return (
    <dl data-guide="analyse-answer" className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
      {tile('Latest value', last ? fmt(last.value, 2) : '–', last ? `${ind.unit}, ${last.year}` : 'no yearly values')}
      {tile('Change so far', a.hist ? fmtSigned(a.hist.abs, 2) : '–', a.hist ? `${unit}, ${a.hist.fromYear}–${a.hist.toYear}` : 'needs two yearly values')}
      {tile('Change needed', r ? (isMet(r, ind) ? 'none' : fmtSigned(r.abs, 2)) : '–', r ? `${isMet(r, ind) ? 'already met' : unit}: ${r.benchmark.label}` : 'no benchmark to reach')}
      {tile('Score', a.req.length ? (
        <span className="flex flex-wrap gap-1 pt-1 font-sans text-[12px] font-normal">
          {a.req.slice(0, 4).map((q) => <ScoreChip key={q.benchmark.id} compact category={q.category} title={`${q.benchmark.label}: ${CATEGORIES[q.category].label}`}>{`${q.benchmark.year}: ${CATEGORIES[q.category].label}${q.capped ? ' *' : ''}`}</ScoreChip>)}
        </span>
      ) : '–', a.req.length ? '' : 'needs a trend and a benchmark')}
    </dl>
  );
}

/** Met, but the values head towards the benchmark: the direction may have been entered the wrong way round. */
const directionDoubt = (ind: DbIndicator, a: Analysis) => {
  const r = a.req[0], h = a.hist;
  return !!r && !!h && isMet(r, ind) && r.fromValue !== r.benchmark.value && (r.benchmark.value - r.fromValue) * h.abs > 0;
};

/** The same in plain sentences, for the reader who opens "In words". */
function AnswerBox({ ind, a, noTrend, onResetYears }: { ind: DbIndicator; a: Analysis; noTrend: { text: string; reset: boolean } | null; onResetYears: () => void }) {
  const last = ind.series[ind.series.length - 1];
  const unit = ind.unit;
  const rateUnit = perYear(ind);
  const h = a.hist;
  const r = a.req[0];
  const lines: React.ReactNode[] = [];

  if (noTrend) {
    lines.push(
      <>
        {noTrend.text}{' '}
        {noTrend.reset && <button type="button" className={`${link} font-semibold`} onClick={onResetYears}>Reset the years</button>}
      </>,
    );
  } else if (h) {
    const sign = ind.direction === 'down' ? -1 : 1;
    const moved = h.abs === 0 ? 'did not change' : `${h.abs < 0 ? 'fell' : 'rose'} by ${fmt(Math.abs(h.abs), 2)} ${rateUnit}`;
    lines.push(
      <>
        <b>Change so far:</b> from {h.fromYear} to {h.toYear} the value {moved}
        {h.abs === 0 ? '' : ' on average'}.
        {h.method === 'endpoints' ? '' : ` Method: ${METHOD_LABEL[h.method].charAt(0).toLowerCase()}${METHOD_LABEL[h.method].slice(1)}.`}
        {' '}For this indicator {ind.direction === 'down' ? 'lower' : 'higher'} is better.
      </>,
    );
    if (!r) {
      lines.push(
        ind.benchmarks.length === 0
          ? 'No benchmark is recorded for this indicator. So there is no change needed and no score.'
          : a.selected.length === 0
            ? 'No benchmark is selected. So there is no change needed and no score. Tick a benchmark in the list.'
            : `No selected benchmark lies after the latest value (${last.year}). So there is no change needed and no score.`,
      );
    } else {
      const b = r.benchmark;
      const target = `${fmt(b.value, 2)} ${unit}`;
      const needVerb = r.abs < 0 ? 'fall' : 'rise';
      if (isMet(r, ind)) {
        lines.push(
          <>
            <b>Change needed:</b> none. The latest value ({fmt(r.fromValue, 2)} {unit}, {r.fromYear}) already meets the
            benchmark for {b.year} ({b.label}: {target}), because for this indicator {ind.direction === 'down' ? 'lower' : 'higher'} is better.
          </>,
        );
      } else if (r.ratio == null) {
        lines.push(
          <>
            <b>Change needed:</b> to reach the benchmark for {b.year} ({b.label}: {target}), the value must {needVerb} by{' '}
            {fmt(Math.abs(r.abs), 2)} {rateUnit} from {r.fromYear} on.{' '}
            {h.abs * sign === 0 ? 'So far there has been no change at all.' : 'The change so far goes the other way.'}
          </>,
        );
      } else {
        lines.push(
          <>
            <b>Change needed:</b> to reach the benchmark for {b.year} ({b.label}: {target}), the value must {needVerb} by{' '}
            {fmt(Math.abs(r.abs), 2)} {rateUnit} from {r.fromYear} on. That is {fmt(r.ratio, 2)} times the change so far
            {r.ratio <= 1 ? ', so the change so far is enough' : ''}.
          </>,
        );
      }
      lines.push(
        <>
          <b>Score for {b.year}:</b> <ScoreChip category={r.category} />
        </>,
      );
      if (r.projected != null && r.gap != null) {
        lines.push(
          <>
            <b>Where the change so far leads:</b> if it continues, the value reaches {fmt(r.projected)} {unit} in {b.year}.{' '}
            {r.gap === 0 ? 'That is the benchmark.' : `That is ${fmt(Math.abs(r.gap))} ${ind.isShare ? 'percentage points' : unit} ${r.gap < 0 ? 'above' : 'below'} the benchmark.`}
          </>,
        );
      }
      if (a.req.length > 1) {
        lines.push(
          <span className="flex flex-wrap items-center gap-1.5">
            <b>All selected benchmarks:</b>
            {a.req.map((q) => (
              <ScoreChip key={q.benchmark.id} compact category={q.category} title={`${q.benchmark.label}: ${CATEGORIES[q.category].label}`}>
                {`${q.benchmark.year}: ${CATEGORIES[q.category].label}${q.capped ? ' *' : ''}`}
              </ScoreChip>
            ))}
          </span>,
        );
        if (a.req.some((q) => q.capped)) lines.push(CAP_NOTE);
      }
      if (!ind.isShare && !pctMeaningful(h, last?.value)) {
        lines.push(`Changes in % are shown as “n/m” (not meaningful) for this indicator. The starting value (${fmt(h.base, 2)} ${unit} in ${h.fromYear}) is too small compared with the latest value.`);
      }
    }
    if (h.note) lines.push(h.note);
  }

  return (
    <ul className={`mt-1 max-w-4xl space-y-1 text-[13px] leading-relaxed ${strong}`}>
      {lines.map((l, i) => <li key={i}>{l}</li>)}
    </ul>
  );
}

function AnalyseView({ ind, full, u, setU, go, open, team, subs, back, backLabel, unpick }: {
  ind: DbIndicator; full: IndicatorDatabaseFile; u: U; setU: SetU; go: (patch: Partial<U>) => void; open: (id: string) => void; team: Submission[]; subs: ReturnType<typeof useSubmissions>; back: () => void; backLabel: string;
  /** Set in a project, for an indicator that is taken from the general database. */
  unpick?: (id: string) => void;
}) {
  const tableId = useId();
  const bm = u.bm.length === 1 && u.bm[0] === 'none' ? [] : u.bm;
  const a = useMemo(() => analyse(ind, { from: u.from, to: u.to, method: u.method as Method, mode: u.mode as RequiredMode, bm }), [ind, u.from, u.to, u.method, u.mode, bm]);
  const years = ind.series.map((p) => p.year);
  const selIds = new Set(a.selected.map((b) => b.id));
  const toggle = (id: string) => {
    const next = selIds.has(id) ? [...selIds].filter((x) => x !== id) : [...selIds, id];
    setU({ bm: next.length ? next : ['none'] });
  };
  const byYear = new Map<number, Benchmark[]>();
  for (const b of ind.benchmarks) byYear.set(b.year, [...(byYear.get(b.year) ?? []), b]);
  const last = ind.series[ind.series.length - 1];
  const pctOk = pctMeaningful(a.hist, last?.value);
  const noTrend = noTrendReason(ind, a, u.from !== 0 || u.to !== 0);
  const resetYears = () => setU({ from: 0, to: 0 });
  const chartMode = u.chart as ChartMode;
  const layerInput = { ind, hist: a.hist, selected: a.selected, mode: chartMode, showPace: u.pace, showProjections: u.proj, showScenarios: u.pts, showRanges: u.rng };
  const layers = chartLayers(layerInput);
  const usesSets = ind.benchmarks.some((b) => b.kind === 'scenario-median') || ind.scenarioPoints.length > 0;
  const changedSettings = u.method !== 'endpoints' || u.mode !== 'chained';
  const duplicate = ind.duplicateOf ? full.indicators.find((d) => d.id === ind.duplicateOf) : undefined;
  const projectionIds = ind.projections.map((p) => p.id).join('/');
  const rateHead = ind.isShare ? 'Percentage points per year' : `${ind.unit} per year`;
  const pctBase = a.hist ? (a.hist.method === 'regression' ? `of the trend-line value in ${a.hist.fromYear}, ${fmt(a.hist.base, 2)}` : `of the ${a.hist.fromYear} value, ${fmt(a.hist.base, 2)}`) : '';

  const benchmarkRow = (b: Benchmark) => (
    <label key={b.id} className={`mt-1.5 flex cursor-pointer items-start gap-2 text-[12px] leading-snug ${strong}`}>
      <input type="checkbox" checked={selIds.has(b.id)} onChange={() => toggle(b.id)} className="mh-focus mt-0.5" />
      <span>
        <span className="block font-semibold">{b.label}</span>
        <span className="block font-mono tabular-nums" title={KIND_LABEL[b.kind]}>
          {fmt(b.value, 2)} {ind.unit}
          {b.low != null && <span className={`font-sans text-[11px] ${muted}`}> (range {fmt(b.low)}{b.low < 0 || (b.high ?? 0) < 0 ? ' to ' : '–'}{fmt(b.high)}, {plural(b.n ?? 0, 'pathway')})</span>}
        </span>
      </span>
    </label>
  );

  return (
    <div data-guide="analyse-top">
      <button type="button" data-guide="analyse-back" onClick={back} className={`${link} mb-2 inline-flex min-h-6 items-center text-[13px] font-semibold`}>{backLabel}</button>
      <header data-guide="analyse-head" className={card}>
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div className="min-w-0 flex-1 basis-[380px]">
            <h2 id="idb-analyse-title" tabIndex={-1} className={`mh-focus rounded-sm text-xl font-bold ${strong}`}>{ind.code ? <span className={`mr-1.5 font-mono text-[15px] font-normal ${muted}`}>{ind.code}</span> : null}{ind.name}</h2>
            <p className={`mt-0.5 text-[12.5px] ${muted}`}>{SYSTEM_BY_ID[ind.system].name} · {ind.unit} · {ind.direction === 'down' ? '↓ lower is better' : '↑ higher is better'}</p>
            <p className={`mt-1.5 max-w-3xl text-[13px] leading-relaxed ${strong}`}>{ind.description}</p>
            <p className={`mt-1 text-[12px] ${muted}`}>Source: {ind.sourceUrl ? <a className={link} href={ind.sourceUrl} target="_blank" rel="noreferrer">{ind.source} ↗</a> : ind.source}</p>
          </div>
          <ValidationControl key={ind.id} ind={ind} subs={subs} />
        </div>
        {ind.derivation && (
          <div data-guide="derivation" className={`mt-3 rounded-md border border-grey-200 px-3 py-2 text-[12.5px] dark:border-[var(--mh-border)] ${strong}`}>
            <b>How it is calculated:</b> <DerivationText d={ind.derivation} />
            <Disclosure summary="Raw data"><DerivationTable ind={ind} /></Disclosure>
          </div>
        )}
        <KeyFigures ind={ind} a={a} />
        {directionDoubt(ind, a) && (
          <p role="status" className="mt-2 text-[12.5px] font-semibold text-[var(--mh-status-warning)]">
            Check the direction: the values {a.hist!.abs < 0 ? 'fall' : 'rise'} towards the benchmark. If {ind.direction === 'down' ? 'higher' : 'lower'} is better, correct it with “Edit”.
          </p>
        )}
        {a.hist?.note && <p className="mt-2 text-[12.5px] text-[var(--mh-status-warning)]">{a.hist.note}</p>}
        {noTrend?.reset && <p className={`mt-2 text-[12.5px] ${strong}`}>{noTrend.text} <button type="button" className={`${link} font-semibold`} onClick={resetYears}>Reset the years</button></p>}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => go({ view: 'contribute', task: 'edit', cid: ind.id })} className={outlineBtn}>Edit</button>
          <button type="button" onClick={() => go({ view: 'contribute', task: 'values', cid: ind.id })} className={outlineBtn}>+ Values</button>
          <button type="button" onClick={() => go({ view: 'contribute', task: 'benchmark', cid: ind.id })} className={outlineBtn}>+ Benchmark</button>
          <span className="flex-1" />
          <button type="button" onClick={() => downloadCsv(ind, a, u)} className={`${link} min-h-6 text-[12.5px]`}>Download (CSV)</button>
          {unpick && <button type="button" onClick={() => unpick(ind.id)} className={`${link} ml-2 min-h-6 text-[12.5px]`}>Take out of this project</button>}
          <button type="button" onClick={() => go({ view: 'contribute', task: 'delete', cid: ind.id })} className="mh-focus ml-2 min-h-6 rounded-sm text-[12.5px] text-[var(--mh-status-danger)] underline-offset-2 hover:underline">Delete</button>
        </div>
      </header>

      {/* On a small screen the chart comes first, then the settings, then the tables. */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-6">
        <aside className="order-2 space-y-5 self-start rounded-lg border border-grey-200 bg-white p-4 dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)] lg:order-none" aria-label="Settings">
          <Field label="Compare with" group>
            {ind.benchmarks.length === 0 ? (
              <p className={`text-[12px] ${muted}`}>No benchmark yet.</p>
            ) : (
              <div>
                <div className="flex flex-wrap gap-x-3 text-[12px]">
                  <button type="button" className={`${link} min-h-6`} onClick={() => setU({ bm: ['default'] })}>Standard</button>
                  <button type="button" className={`${link} min-h-6`} onClick={() => setU({ bm: ind.benchmarks.map((b) => b.id) })}>All</button>
                  <button type="button" className={`${link} min-h-6`} onClick={() => setU({ bm: ['none'] })}>None</button>
                  <button type="button" className={`${link} ml-auto min-h-6`} onClick={() => go({ view: 'benchmarks', cid: ind.id, cat: 'all', q: '' })}>Edit</button>
                </div>
                <div className="mt-2 space-y-3">
                  {[...byYear.entries()].map(([y, list]) => {
                    const main = list.filter((b) => b.kind !== 'scenario-pathway');
                    const single = list.filter((b) => b.kind === 'scenario-pathway');
                    return (
                      <div key={y}>
                        <p className={`text-[11px] font-bold uppercase tracking-[0.08em] ${muted}`}>{y}{y <= (last?.year ?? 0) ? ' (reached: no score)' : ''}</p>
                        {(main.length ? main : single).map(benchmarkRow)}
                        {main.length > 0 && single.length > 0 && (
                          <Disclosure key={`${ind.id}-${y}`} className="mt-1.5" summary={`Single pathways for ${y} (${single.length})`} defaultOpen={single.some((b) => selIds.has(b.id))}>
                            {single.map(benchmarkRow)}
                          </Disclosure>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </Field>
          <Disclosure summary={`Years and method${changedSettings || u.from !== 0 || u.to !== 0 ? ' (changed)' : ''}`} defaultOpen={changedSettings || u.from !== 0 || u.to !== 0}>
            <div className="mt-2 space-y-4">
              <Field label="Years used for the change so far" group>
                <div className="flex flex-wrap items-center gap-2">
                  <YearSelect years={years.filter((y) => y < a.to)} value={a.from} onChange={(v) => setU({ from: v })} label="First year" />
                  <span className={muted} aria-hidden="true">–</span>
                  <YearSelect years={years.filter((y) => y > a.from)} value={a.to} onChange={(v) => setU({ to: v })} label="Last year" />
                  {(u.from !== 0 || u.to !== 0) && <button type="button" className={`${link} min-h-6 text-[12px]`} onClick={resetYears}>Reset</button>}
                </div>
              </Field>
              <Field label="How the change so far is calculated" group>
                <Radios name="method" value={u.method} standard="endpoints" options={(Object.keys(METHOD_LABEL) as Method[]).map((m) => [m, METHOD_LABEL[m]])} onChange={(v) => setU({ method: v as Method })} />
              </Field>
              <Field label="Where the change needed starts" group>
                <Radios name="mode" value={u.mode} standard="chained" options={(Object.keys(REQUIRED_LABEL) as RequiredMode[]).map((m) => [m, REQUIRED_LABEL[m]])} onChange={(v) => setU({ mode: v as RequiredMode })} />
              </Field>
              <p className={`text-[11.5px] ${muted}`}>
                The method applies to the scores on all pages.
                {changedSettings && <> <button type="button" className={`${link} font-semibold`} onClick={() => setU({ method: 'endpoints', mode: 'chained' })}>Reset to the standard</button></>}
              </p>
            </div>
          </Disclosure>
        </aside>

        <div className="contents lg:block lg:min-w-0 lg:space-y-5">
          {!ind.series.length ? (
            <div className="order-1 lg:order-none"><PartialState title="No yearly values" summary={noTrend?.text} /></div>
          ) : (
            <section data-guide="analyse-chart" className={`order-1 min-w-0 lg:order-none ${card}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <ModeSwitcher
                  className="max-w-full flex-wrap"
                  size="compact"
                  ariaLabel="Chart"
                  value={chartMode}
                  onChange={(v) => setU({ chart: v })}
                  modes={[{ id: 'levels', label: 'Values' }, { id: 'index', label: `Index (${a.hist?.fromYear ?? ind.series[0].year} = 100)` }, { id: 'change', label: 'Change per year' }]}
                />
                {chartMode !== 'change' && (
                  <div className={`flex flex-wrap gap-x-3 gap-y-1 text-[12px] ${strong}`}>
                    {layers.paceAvailable && <Toggle on={u.pace} label="Change so far, continued" onChange={(v) => setU({ pace: v })} />}
                    {ind.benchmarks.some((b) => selIds.has(b.id) && b.low != null) && <Toggle on={u.rng} label="Range" onChange={(v) => setU({ rng: v })} />}
                    {ind.scenarioPoints.length > 0 && <Toggle on={u.pts} label="Single pathways" onChange={(v) => setU({ pts: v })} />}
                    {ind.projections.length > 0 && <Toggle on={u.proj} label={`Projections (${projectionIds})`} onChange={(v) => setU({ proj: v })} />}
                  </div>
                )}
              </div>
              <div className="mt-3">
                <IndicatorChart {...layerInput} required={a.req} from={a.from} to={a.to} describedBy={tableId} />
              </div>
              <ChartLegend ind={ind} mode={chartMode} layers={layers} hist={a.hist} firstRequired={a.req[0]} />
              <div className={`mt-2 space-y-1 text-[11.5px] ${muted}`}>
                {noTrend && !noTrend.reset && <p role="status" className="text-[var(--mh-status-warning)]">{noTrend.text}</p>}
                {a.hist && a.hist.n < 10 && <p>Short series: the change so far rests on {plural(a.hist.n, 'yearly value')}.</p>}
              </div>
              <details id={tableId} className="mt-2">
                <summary className={summaryCls}>Values as a table</summary>
                <div className="mt-2 grid gap-4 sm:grid-cols-2">
                  <table className="w-full text-[12px]">
                    <caption className={`pb-1 text-left text-[11px] font-bold uppercase tracking-[0.06em] ${muted}`}>Yearly values ({ind.unit})</caption>
                    <thead className={`text-[10.5px] uppercase tracking-[0.06em] ${muted}`}>
                      <tr><th scope="col" className="py-1 text-left">Year</th><th scope="col" className="py-1 text-right">Value</th><th scope="col" className="py-1 pl-3 text-left">Note</th></tr>
                    </thead>
                    <tbody>
                      {ind.series.map((p) => (
                        <tr key={p.year} className="border-t border-grey-200 dark:border-[var(--mh-border)]">
                          <td className="py-0.5 font-mono tabular-nums">{p.year}</td>
                          <td className="py-0.5 text-right font-mono tabular-nums">{fmt(p.value, 2)}</td>
                          <td className={`py-0.5 pl-3 ${muted}`}>{[p.flag === 'after-report' ? 'added after the 2024 report' : p.flag === 'estimated' ? 'interpolated' : '', p.team ? `entered by ${p.team.by || 'the team'}` : ''].filter(Boolean).join(' · ')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {a.selected.length > 0 && (
                    <table className="w-full self-start text-[12px]">
                      <caption className={`pb-1 text-left text-[11px] font-bold uppercase tracking-[0.06em] ${muted}`}>Selected benchmarks ({ind.unit})</caption>
                      <thead className={`text-[10.5px] uppercase tracking-[0.06em] ${muted}`}>
                        <tr><th scope="col" className="py-1 text-left">Year</th><th scope="col" className="py-1 text-left">Benchmark</th><th scope="col" className="py-1 text-right">Value</th></tr>
                      </thead>
                      <tbody>
                        {a.selected.map((b) => (
                          <tr key={b.id} className="border-t border-grey-200 dark:border-[var(--mh-border)]">
                            <td className="py-0.5 font-mono tabular-nums">{b.year}</td>
                            <td className="py-0.5">{b.label}</td>
                            <td className="py-0.5 text-right font-mono tabular-nums">{fmt(b.value, 2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </details>
            </section>
          )}

          <section className={`order-3 min-w-0 divide-y divide-grey-200 rounded-lg border border-grey-200 px-4 dark:divide-[var(--mh-border)] dark:border-[var(--mh-border)] lg:order-none`} aria-label="More about this indicator">
            {a.hist && (
              <Part title="Change needed for each benchmark">
                {a.req.length === 0 ? (
                  <p className={`text-[12px] ${muted}`}>Tick a benchmark after {last?.year} to see the change needed and the score.</p>
                ) : (
                  <>
                    <AnswerBox ind={ind} a={a} noTrend={noTrend} onResetYears={resetYears} />
                    <div className="relative mt-2 overflow-x-auto">
                      <table className="w-full min-w-[760px] text-[12px]">
                        <caption className="sr-only">Change needed per year, ratio and score for each selected benchmark</caption>
                        <thead className={`text-[10.5px] uppercase tracking-[0.06em] ${muted}`}>
                          <tr>
                            <th scope="col" className="py-1 pr-2 text-left align-bottom">Benchmark</th>
                            <th scope="col" className="py-1 text-right align-bottom">Starts from</th>
                            <th scope="col" className="py-1 pl-2 text-right align-bottom">Change needed<span className="block normal-case tracking-normal">{rateHead}</span></th>
                            <th scope="col" className="py-1 pl-2 text-right align-bottom">In % per year<span className="block normal-case tracking-normal">{a.hist.method === 'regression' ? 'of the trend-line value' : 'of the value'} in {a.hist.fromYear}</span></th>
                            <th scope="col" className="py-1 pl-2 text-right align-bottom" title="Change needed per year ÷ change so far per year. Up to 1 = on track.">Ratio<span className="block normal-case tracking-normal">needed ÷ so far</span></th>
                            <th scope="col" className="min-w-[172px] py-1 pl-3 text-left align-bottom">Score</th>
                            <th scope="col" className="py-1 pl-3 text-right align-bottom">If the change so far continues<span className="block normal-case tracking-normal">value in the benchmark year</span></th>
                          </tr>
                        </thead>
                        <tbody>
                          {a.req.map((r) => (
                            <tr key={r.benchmark.id} className="border-t border-grey-200 align-top dark:border-[var(--mh-border)]">
                              <th scope="row" className="py-1.5 pr-2 text-left font-normal">{r.benchmark.label}<div className={`font-mono text-[11px] tabular-nums ${muted}`}>{fmt(r.benchmark.value, 2)} {ind.unit}</div></th>
                              <td className="py-1.5 text-right font-mono tabular-nums">{r.fromYear}<div className={`text-[11px] ${muted}`}>{fmt(r.fromValue, 2)}</div></td>
                              <td className="py-1.5 pl-2 text-right font-mono tabular-nums">{fmtSigned(r.abs, 2)}{isMet(r, ind) && <div className={`font-sans text-[11px] ${muted}`}>already met</div>}</td>
                              <td className="py-1.5 pl-2 text-right font-mono tabular-nums">{pctOk ? fmtSigned(r.pct, 2) : <abbr title={NM_NOTE} className="no-underline">n/m</abbr>}</td>
                              <td className="py-1.5 pl-2 text-right font-mono tabular-nums">{r.ratio == null ? <>–<span className="sr-only"> no ratio</span></> : fmt(r.ratio, 2)}</td>
                              <td className="py-1.5 pl-3"><ScoreChip category={r.category} title={r.capped ? CAP_NOTE.slice(2) : undefined}>{CATEGORIES[r.category].label}{r.capped ? ` * (lowered to the ${a.req[0].benchmark.year} score)` : ''}</ScoreChip></td>
                              <td className="py-1.5 pl-3 text-right font-mono tabular-nums">
                                {fmt(r.projected)}
                                {r.gap != null && <div className={`font-sans text-[11px] ${muted}`}>{r.gap === 0 ? 'the benchmark' : <><span className="font-mono tabular-nums">{fmt(Math.abs(r.gap))}</span> {r.gap < 0 ? 'above' : 'below'} the benchmark</>}</div>}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <p className={`mt-2 max-w-3xl text-[11.5px] leading-relaxed ${muted}`}><ScoreRule /> {settingsSentences(u.method as Method, u.mode as RequiredMode).join(' ')} In %: {pctBase}.{!pctOk ? ` ${NM_NOTE}` : ''}</p>
                  </>
                )}
              </Part>
            )}
            {(a.selected.length > 0 || ind.projections.length > 0) && (
              <Part title="Sources of the benchmarks">
                <ul className="space-y-2 text-[12px]">
                  {groupBenchmarkNotes(a.selected).map((g) => (
                    <li key={g.items[0].id} className={strong}>
                      <span className="font-semibold">{g.items.map((b) => b.label).join(' · ')}</span> — {g.description}{' '}
                      <span className={muted}>Source: {g.sourceUrl ? <a className={link} href={g.sourceUrl} target="_blank" rel="noreferrer">{g.source} ↗</a> : g.source}</span>
                    </li>
                  ))}
                  {ind.projections.map((p) => (
                    <li key={p.id} className={strong}>
                      <span className="font-semibold">{p.label}</span> — {p.points.map((q) => `${q.year}: ${fmt(q.value)}`).join(' · ')} ({ind.unit}). {p.note} <span className={muted}>Source: {p.source}</span>
                    </li>
                  ))}
                </ul>
                {usesSets && <p className={`mt-2 text-[11.5px] ${muted}`}>{SETS_NOTE}</p>}
                {ind.projections.length > 0 && <p className={`mt-1 text-[11.5px] ${muted}`}>{PROJECTIONS_NOTE}</p>}
              </Part>
            )}
            {(ind.locations.length > 0 || ind.storyline || duplicate) && (
              <Part title="Place in the assessment frameworks">
                <div className="text-[12.5px]">
                  {ind.storyline && <p className={`leading-relaxed ${muted}`}>{ind.storyline}</p>}
                  <FrameworkPlaces ind={ind} />
                  {duplicate && (
                    <p className={`mt-2 ${muted}`}>
                      The same concept is also in the database as <button type="button" className={`${link} text-left font-semibold`} onClick={() => open(duplicate.id)}>“{duplicate.name}”{duplicate.code ? ` (${duplicate.code})` : ''}</button>.
                    </p>
                  )}
                </div>
              </Part>
            )}
            {subs.st.state === 'ready' && <Part title="History"><TeamHistory list={team} id={ind.id} /></Part>}
          </section>
        </div>
      </div>
    </div>
  );
}

/** One folded part below the chart. */
function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details>
      <summary className={`mh-focus cursor-pointer rounded-sm py-2.5 text-[13px] font-semibold ${strong}`}>{title}</summary>
      <div className="pb-4">{children}</div>
    </details>
  );
}

/** Benchmarks that share one description and source are listed together, so the same paragraph is not printed three times. */
function groupBenchmarkNotes(list: Benchmark[]) {
  const out: { items: Benchmark[]; description: string; source: string; sourceUrl?: string }[] = [];
  for (const b of list) {
    const g = out.find((x) => x.description === b.description && x.source === b.source && x.sourceUrl === b.sourceUrl);
    if (g) g.items.push(b);
    else out.push({ items: [b], description: b.description, source: b.source, sourceUrl: b.sourceUrl });
  }
  return out;
}

/** Where the indicator sits in the frameworks: one line per place, with the framework versions that show it there. */
function FrameworkPlaces({ ind }: { ind: DbIndicator }) {
  if (ind.locations.length === 0) return null;
  const places: { key: string; l: DbIndicator['locations'][number]; boards: string[] }[] = [];
  for (const l of ind.locations) {
    const key = `${l.system}|${l.layer}|${l.node}|${l.chip ?? ''}`;
    const board = `${l.board} (${l.figure})`;
    const p = places.find((x) => x.key === key);
    if (p) { if (!p.boards.includes(board)) p.boards.push(board); } else places.push({ key, l, boards: [board] });
  }
  return (
    <ul className="mt-1 space-y-1.5">
      {places.map(({ key, l, boards }) => (
        <li key={key} className={`leading-snug ${strong}`}>
          <span className="font-semibold">{SYSTEM_BY_ID[l.system].name}</span> › <span className={`text-[11px] ${muted}`}>{LAYER_LABEL[l.layer] ?? l.layer}:</span> {l.node}
          {l.chip && <span className={muted}> › {l.chip}</span>}
          <span className={`block text-[11px] ${muted}`}>In: {boards.join(' · ')}</span>
        </li>
      ))}
    </ul>
  );
}

/** The key of the chart. It lists only what is drawn with the current settings. */
function ChartLegend({ ind, mode, layers, hist, firstRequired }: { ind: DbIndicator; mode: ChartMode; layers: ReturnType<typeof chartLayers>; hist: HistoricRate | null; firstRequired: Required | undefined }) {
  const P = usePalette();
  const item = (key: string, swatch: React.ReactNode, label: string) => (
    <span key={key} className="inline-flex items-center gap-1.5">{swatch}{label}</span>
  );
  const line = (c: string, dash?: string) => <svg width="22" height="8" aria-hidden="true"><line x1="0" x2="22" y1="4" y2="4" stroke={c} strokeWidth="2" strokeDasharray={dash} /></svg>;
  const box = (c: string) => <span aria-hidden="true" className="inline-block h-2.5 w-4" style={{ background: c }} />;
  const items: React.ReactNode[] = [];
  if (mode === 'change') {
    items.push(item('bars', box(P.series), `Change from one year to the next${hist ? `, ${hist.fromYear}–${hist.toYear} (the years used for the change so far)` : ''}`));
    if (hist && ind.series.some((s, i) => i > 0 && (s.year <= hist.fromYear || s.year > hist.toYear))) items.push(item('bars-out', box(P.seriesSoft), 'The same for the other years'));
    if (hist) items.push(item('so-far', line(P.pace, '6 3'), 'Change so far (average per year)'));
    if (firstRequired) items.push(item('needed', line(CATEGORIES[firstRequired.category].colour, '6 3'), `Change needed to ${firstRequired.benchmark.year}, in the colour of its score`));
  } else {
    const dots = [layers.afterReport ? 'open dots: years added after the 2024 report' : '', layers.estimated ? 'grey dots: interpolated' : ''].filter(Boolean).join('; ');
    items.push(item('values', line(P.series), `Yearly values${dots ? ` (${dots})` : ''}`));
    if (layers.period) items.push(item('period', box(P.period), 'Years used for the change so far'));
    if (layers.pace) items.push(item('pace', line(P.pace, '5 3'), 'Change so far, continued'));
    if (layers.benchmarks) items.push(item('bm', <svg width="12" height="12" aria-hidden="true"><path d="M6,0.5L11.5,6L6,11.5L0.5,6Z" fill={CATEGORIES[1].colour} stroke={P.bench} /></svg>, 'Benchmark with its value, in the colour of its score (white: no score)'));
    if (layers.ranges) items.push(item('range', <svg width="8" height="14" aria-hidden="true"><line x1="4" x2="4" y1="1" y2="13" stroke={P.bench} strokeWidth="3" strokeLinecap="round" opacity="0.45" /></svg>, 'Range of the pathway set'));
    if (layers.scenarios) items.push(item('pts', <svg width="20" height="8" aria-hidden="true"><circle cx="5" cy="4" r="3" fill={P.g1} /><circle cx="15" cy="4" r="3" fill={P.g2} /></svg>, 'Single pathways: 85–90 % set (teal), 90–95 % set (green). Hollow dot: in the set only with the 10 % tolerance on capture and bioenergy.'));
    if (layers.projections) {
      for (const p of ind.projections) items.push(item(p.id, line(p.id === 'WEM' ? P.wem : P.wam, p.id === 'WEM' ? '6 3' : '2 3'), `Projection: ${p.label.includes(' — ') ? `${p.label.replace(' — ', ' (')})` : p.label}`));
    }
  }
  return <div className={`mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] ${muted}`}>{items}</div>;
}

function downloadCsv(ind: DbIndicator, a: Analysis, u: U) {
  const esc = (v: unknown) => {
    const s = v == null ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows: unknown[][] = [
    ['Indicator database — export (AI-compiled — pending Secretariat verification)'],
    ['Indicator', ind.name], ['Id', ind.id], ['Unit', ind.unit], ['System', SYSTEM_BY_ID[ind.system].name], ['Source', ind.source, ind.sourceUrl],
    ['Years used for the change so far', `${a.from}–${a.to}`], ['How the change so far is calculated', METHOD_LABEL[u.method as Method]], ['Where the change needed starts', REQUIRED_LABEL[u.mode as RequiredMode]],
    [],
    ['Year', 'Value', 'Note'], ...ind.series.map((p) => [p.year, p.value, p.flag ?? '']),
    [],
    ['Change so far per year (unit)', a.hist?.abs], ['Change so far per year (%)', a.hist?.pct], ['Change so far per year (percentage points)', a.hist?.pp ?? ''],
    [],
    ['Benchmark', 'Type of benchmark', 'Year', 'Value', 'Low', 'High', 'From year', 'From value', 'Change needed per year (unit)', 'Change needed per year (%)', 'Change needed per year (percentage points)', 'Ratio', 'Score', 'Change so far, continued, reaches', 'Benchmark minus that value', 'Source'],
    ...a.req.map((r) => [r.benchmark.label, KIND_LABEL[r.benchmark.kind], r.benchmark.year, r.benchmark.value, r.benchmark.low ?? '', r.benchmark.high ?? '', r.fromYear, r.fromValue, r.abs, r.pct, r.pp ?? '', r.ratio ?? '', CATEGORIES[r.category].label, r.projected, r.gap, r.benchmark.source]),
  ];
  const blob = new Blob([rows.map((r) => r.map(esc).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${ind.id}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}

// ── Overview ─────────────────────────────────────────────────────────────

function OverviewView({ file, u, setU, open }: { file: IndicatorDatabaseFile; u: U; setU: SetU; open: (id: string, bm?: string[]) => void }) {
  const P = usePalette();
  const set = u.set as 'g1' | 'g2';
  const tiles = SYSTEMS.filter((s) => s.core).map((s) => file.indicators.find((d) => d.group === 'system' && d.system === s.id)).filter(Boolean) as DbIndicator[];
  const analysed = tiles.map((d) => {
    const bm = d.benchmarks.filter((b) => b.id.startsWith(`${set}-median-`)).map((b) => b.id);
    return { d, bm, a: analyse(d, { method: u.method as Method, mode: u.mode as RequiredMode, bm }) };
  });
  const unit = tiles[0]?.unit ?? '';
  const line = (c: string, dash?: string) => <svg width="22" height="8" aria-hidden="true"><line x1="0" x2="22" y1="4" y2="4" stroke={c} strokeWidth="2" strokeDasharray={dash} /></svg>;
  return (
    <section aria-label="Progress by system" aria-describedby="idb-overview-intro">
      <h2 className="sr-only">Progress by system</h2>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p id="idb-overview-intro" className={`text-[13px] ${strong}`}>Net greenhouse gas emissions{unit ? `, ${unit}` : ''}, compared with the median of these pathways:</p>
        <ModeSwitcher className="max-w-full flex-wrap" size="compact" ariaLabel="Pathway set used for the benchmarks" value={set} onChange={(v) => setU({ set: v })}
          modes={[{ id: 'g1', label: '85–90 % cut by 2040' }, { id: 'g2', label: '90–95 % cut by 2040' }]} />
      </div>
      <div className={`mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] ${muted}`}>
        <span className="inline-flex items-center gap-1.5">{line(P.series)}Yearly values</span>
        <span className="inline-flex items-center gap-1.5">{line(P.pace, '4 3')}Change so far, continued</span>
        <span className="inline-flex items-center gap-1.5">
          <svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="5" fill={CATEGORIES[1].colour} stroke={P.bench} /></svg>
          Benchmark, in the colour of its score
        </span>
        <span className="inline-flex items-center gap-1.5">
          <svg width="8" height="14" aria-hidden="true"><line x1="4" x2="4" y1="1" y2="13" stroke={set === 'g1' ? P.g1Dark : P.g2Dark} strokeWidth="3" strokeLinecap="round" opacity="0.45" /></svg>
          Range
        </span>
      </div>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {analysed.map(({ d, bm, a }) => {
          const r30 = a.req.find((r) => r.benchmark.year === 2030);
          return (
            <button key={d.id} type="button" onClick={() => open(d.id, bm)} className="mh-focus flex flex-col items-stretch justify-start rounded-lg border border-grey-200 p-3 text-left hover:border-primary dark:border-[var(--mh-border)] dark:hover:border-secondary-lighter">
              <span className={`text-[13.5px] font-bold ${strong}`}>{SYSTEM_BY_ID[d.system].name} <ValidatedIcon ind={d} size={16} /></span>
              <span className={`mt-0.5 block text-[11.5px] leading-snug ${muted}`}>
                Per year: <span className="font-mono tabular-nums">{fmtSigned(a.hist?.abs, 1)}</span> so far, <span className="font-mono tabular-nums">{fmtSigned(r30?.abs, 1)}</span> needed to 2030
              </span>
              <SystemTile ind={d} hist={a.hist} required={a.req} set={set} />
              <span className="mt-1 flex flex-wrap gap-1.5">
                {a.req.map((r) => (
                  <ScoreChip key={r.benchmark.id} compact category={r.category} title={r.capped ? CAP_NOTE.slice(2) : undefined}>{`${r.benchmark.year}: ${CATEGORIES[r.category].label}${r.capped ? ' *' : ''}`}</ScoreChip>
                ))}
              </span>
            </button>
          );
        })}
      </div>
      <HowToRead u={u}><p>{SETS_NOTE}</p></HowToRead>
    </section>
  );
}

// ── Compare ──────────────────────────────────────────────────────────────

function CompareView({ file, defaults, open, u, setU }: { file: IndicatorDatabaseFile; defaults: Map<string, Analysis>; open: (id: string) => void; u: U; setU: SetU }) {
  const list = file.indicators.filter((d) => (defaults.get(d.id)?.req.length ?? 0) > 0);
  const counts = new Map<string, number>();
  for (const d of list) counts.set(d.system, (counts.get(d.system) ?? 0) + 1);
  const groups = SYSTEMS.filter((s) => u.sys === 'all' || s.id === u.sys).map((s) => ({ s, items: list.filter((d) => d.system === s.id) })).filter((g) => g.items.length);
  const notListed = file.indicators.length - list.length;
  return (
    <section aria-label="Compare indicators">
      <h2 className="sr-only">Compare indicators</h2>
      <div className="flex flex-wrap items-center gap-3">
        <SystemSelect u={u} setU={setU} counts={counts} />
        <span className={`text-[12.5px] ${muted}`}>Change needed per year, in the colour of the score{notListed > 0 ? `. ${notListed} without a score are not listed.` : '.'}</span>
      </div>
      {groups.length === 0 ? (
        <div className="mt-4"><EmptyState title="No indicator with a score" body="A score needs at least two yearly values and a later benchmark." primaryAction={{ label: 'Show all systems', onClick: () => setU({ sys: 'all' }) }} /></div>
      ) : (
        <div className="mt-4 space-y-5">
          {groups.map(({ s, items }) => (
            <div key={s.id}>
              <h3 className={`mb-1 flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.08em] ${strong}`}>
                <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: s.colour }} />{s.name}
              </h3>
              <div className="relative overflow-x-auto rounded-lg border border-grey-200 dark:border-[var(--mh-border)]">
                <table className="w-full min-w-[820px] text-[12px]">
                  <caption className="sr-only">{s.name}: change so far and change needed per year, with the score, for 2030, 2040 and 2050</caption>
                  <thead className={`bg-grey-50 text-[10.5px] uppercase tracking-[0.06em] dark:bg-[var(--mh-card)] ${muted}`}>
                    <tr>
                      <th scope="col" rowSpan={2} className="px-3 py-1.5 text-left align-bottom">Indicator</th>
                      <th scope="col" rowSpan={2} className="px-3 py-1.5 text-left align-bottom">Trend</th>
                      <th scope="col" rowSpan={2} className="px-3 py-1.5 text-right align-bottom">Change so far<span className="block normal-case tracking-normal">per year</span></th>
                      <th scope="colgroup" colSpan={3} className="border-b border-grey-200 px-3 pb-1 pt-1.5 text-center dark:border-[var(--mh-border)]">Change needed per year, with the score</th>
                    </tr>
                    <tr>
                      <th scope="col" className="px-3 py-1 text-center">to 2030</th>
                      <th scope="col" className="px-3 py-1 text-center">to 2040</th>
                      <th scope="col" className="px-3 py-1 text-center">to 2050</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((d) => {
                      const a = defaults.get(d.id)!;
                      const ys = yearScores(a);
                      return (
                        <tr key={d.id} className="border-t border-grey-200 dark:border-[var(--mh-border)]">
                          <th scope="row" className="px-3 py-1.5 text-left font-normal">
                            <ValidatedIcon ind={d} size={16} />{' '}
                            <button type="button" onClick={() => open(d.id)} className={`${link} min-h-6 text-left`}>
                              {d.code ? <span className={`mr-1 font-mono text-[11px] ${muted}`}>{d.code}{' '}</span> : null}{d.name}
                            </button>
                          </th>
                          <td className="px-3 py-1.5"><Sparkline ind={d} width={70} height={18} /></td>
                          <td className="px-3 py-1.5 text-right font-mono tabular-nums"><Rate d={d} a={a} pct={a.hist?.pct ?? null} abs={a.hist?.abs ?? null} /></td>
                          {[2030, 2040, 2050].map((y) => {
                            const r = ys.get(y);
                            const label = r ? CATEGORIES[r.category].label : '';
                            const met = r ? isMet(r, d) : false;
                            return (
                              <td key={y} className="px-3 py-1.5 text-center">
                                <ScoreChip
                                  compact
                                  category={r?.category ?? null}
                                  title={r ? `${r.benchmark.label} (${fmt(r.benchmark.value, 2)} ${d.unit}): ${met ? 'benchmark already met. ' : ''}${label}${r.capped ? '. Score lowered to that of the first benchmark.' : ''}` : undefined}
                                  srLabel={r ? `${label}${r.capped ? ', score lowered to that of the first benchmark' : ''}` : undefined}
                                >
                                  {r ? <>{r.benchmark.year !== y ? `${r.benchmark.year}: ` : ''}{met ? 'met' : <Rate d={d} a={a} pct={r.pct} abs={r.abs} />}{r.capped ? ' *' : ''}</> : undefined}
                                </ScoreChip>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
      <HowToRead u={u} />
    </section>
  );
}

// ── small controls ───────────────────────────────────────────────────────

const fieldLabel = `mb-1 text-[11px] font-bold uppercase tracking-[0.08em] ${strong}`;

/** A labelled setting. `group` makes it a fieldset with a legend; `htmlFor` ties the label to one control. */
function Field({ label, hint, htmlFor, group = false, children }: { label: string; hint?: string; htmlFor?: string; group?: boolean; children: React.ReactNode }) {
  const hintNode = hint && <p className={`mt-1 text-[11.5px] ${muted}`}>{hint}</p>;
  if (group) {
    return (
      <fieldset className="min-w-0">
        <legend className={fieldLabel}>{label}</legend>
        {children}
        {hintNode}
      </fieldset>
    );
  }
  return (
    <div>
      <label htmlFor={htmlFor} className={`block ${fieldLabel}`}>{label}</label>
      {children}
      {hintNode}
    </div>
  );
}

function YearSelect({ years, value, onChange, label }: { years: number[]; value: number; onChange: (v: number) => void; label: string }) {
  return (
    <label className={`inline-flex items-center gap-1.5 text-[11.5px] ${muted}`}>
      {label}
      <select value={value} onChange={(e) => onChange(Number(e.target.value))} className={`mh-focus rounded-md border border-grey-300 px-2 py-1 font-mono text-[12.5px] tabular-nums dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)] ${strong}`}>
        {(years.includes(value) ? years : [value, ...years].sort((a, b) => a - b)).map((y) => <option key={y} value={y}>{y}</option>)}
      </select>
    </label>
  );
}

function Radios({ name, value, options, onChange, standard }: { name: string; value: string; options: [string, string][]; onChange: (v: string) => void; standard?: string }) {
  return (
    <div className="space-y-1">
      {options.map(([v, label]) => (
        <label key={v} className={`flex min-h-6 cursor-pointer items-start gap-2 text-[12px] ${strong}`}>
          <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} className="mh-focus mt-0.5" />
          <span>{label}{v === standard && <span className={muted}> (standard)</span>}</span>
        </label>
      ))}
    </div>
  );
}

function Toggle({ on, label, onChange }: { on: boolean; label: string; onChange: (v: boolean) => void }) {
  return (
    <label className="inline-flex min-h-6 cursor-pointer items-center gap-1.5">
      <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} className="mh-focus" />
      {label}
    </label>
  );
}
