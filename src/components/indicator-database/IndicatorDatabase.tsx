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
 * set, projections (WEM/WAM), submission.
 *
 * The same data and calculations ship as an Excel workbook ("Indicator
 * database v1", public/data/indicator-database/) whose formulas are checked
 * against this page's calculations by scripts/indicator-database/check_xlsx.py.
 *
 * Team submissions ("Add or update data", ContributeView.tsx): signed-in
 * users add indicators, yearly values and benchmarks by pasting from Excel
 * into an entry table on the page (DataGrid.tsx); they are stored
 * append-only in Supabase (idb_submissions, migration 092) and laid over
 * the built data (published always, pending when shown, marked).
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
import { codecs, useUrlState } from '@/lib/useUrlState';
import {
  GROUP_LABEL, KIND_LABEL, SYSTEMS, SYSTEM_BY_ID,
  type Benchmark, type DbIndicator, type FrameworkLayer, type IndicatorDatabaseFile,
} from '@/lib/indicator-database/types';
import {
  CATEGORIES, METHOD_LABEL, REQUIRED_LABEL, fmt, fmtSigned, historicRate, pctMeaningful, requiredChanges,
  type HistoricRate, type Method, type Required, type RequiredMode,
} from '@/lib/indicator-database/calc';
import { IndicatorChart, ScoreChip, Sparkline, SystemTile, chartLayers, usePalette, type ChartMode } from './charts';
import ContributeView, { StatusBadge, TeamHistory, type Task } from './ContributeView';
import { useSubmissions } from './useSubmissions';
import { applySubmissions, type Submission } from '@/lib/indicator-database/submissions';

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

const VIEWS = ['find', 'analyse', 'overview', 'compare', 'scenarios', 'contribute'] as const;
type View = (typeof VIEWS)[number];
const SORTS = ['default', 'name', 'name-desc', 'latest', 'latest-asc', 'score', 'score-best'] as const;
type Sort = (typeof SORTS)[number];
const SCHEMA = {
  view: codecs.enum(VIEWS, 'find'),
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
  task: codecs.enum(['home', 'new', 'values', 'benchmark', 'review'] as const, 'home'),
  /** Show pending (not yet reviewed) team submissions, marked as such. */
  pend: codecs.boolean(true),
  /** Indicator preselected in the Contribute tasks. */
  cid: codecs.string(''),
  /** Order of the list in “Find an indicator”. */
  sort: codecs.enum(SORTS, 'default'),
};

// ── shared wording and styles ────────────────────────────────────────────

const VIEW_LABEL: Record<View, string> = {
  find: 'Find an indicator',
  analyse: 'Analyse an indicator',
  overview: 'See progress by system',
  compare: 'Compare indicators',
  scenarios: 'Check pathway data',
  contribute: 'Add or update data',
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
        <Hero />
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

function Hero() {
  return (
    <section className="mb-4">
      <div className={`mb-1.5 text-[11px] uppercase tracking-[0.12em] ${muted}`}>
        Main module · M · 57 · Indicator Database
      </div>
      <h1 className={`text-2xl font-bold sm:text-3xl ${strong}`}>Indicator Database</h1>
      <p className={`mt-1.5 max-w-3xl text-[13.5px] leading-relaxed ${muted}`}>
        Look up any progress indicator: its yearly values, its benchmarks for 2030, 2040 and 2050, and whether the change
        so far is enough to reach them. You can download everything as an Excel workbook, or add your own data.
      </p>
      <div className="mt-3 rounded-lg border-2 border-accent-orange/60 bg-surface-orange px-4 py-3 dark:bg-[var(--mh-card)]">
        <p className={`text-[11px] font-bold uppercase tracking-[0.1em] ${strong}`}>
          AI-compiled — pending Secretariat verification · Internal only: the system indicators contain embargoed pathway data
        </p>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-4">
          <p className={`text-[12.5px] leading-relaxed ${strong}`}>
            Scores are an aid to judgement, not a finding: they have not been fact-checked yet.
          </p>
          <details className="open:basis-full">
            <summary className={summaryCls}>Where the data come from</summary>
            <p className={`mt-1 max-w-4xl text-[12.5px] leading-relaxed ${strong}`}>
              The indicators and their descriptions come from the Policy Gap 2.0 indicator database. The benchmarks come
              from the data behind the Advisory Board&apos;s 2024 report. Each one was matched to its indicator, and every
              value left out was recorded. For the seven system indicators the benchmarks come from two sets of pathways
              screened in November 2026. The scoring follows the Advisory Board&apos;s 2024 method. With the standard
              settings it reproduces the sector deck.
            </p>
          </details>
        </div>
      </div>
    </section>
  );
}

function SourcesPanel() {
  return (
    <section className="mt-10 rounded-lg border border-grey-200 bg-grey-50 p-4 dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]">
      <h2 className={`text-[13px] font-bold uppercase tracking-[0.08em] ${strong}`}>Caveats &amp; sources</h2>
      <ul className={`mt-2 max-w-4xl space-y-1.5 text-[12px] leading-relaxed ${muted}`}>
        <li><ScoreRule /></li>
        <li>
          A change in % per year is the change per year divided by the value in the first of the years used. The same
          starting value is used for the change so far and for the change needed, so the two compare directly. With the
          trend-line method, the starting value is the value of the trend line in that year. With the
          compound-growth method, the change so far in % is the compound rate instead. Indicators measured in % show
          percentage points (pp).
        </li>
        <li>
          There are six mitigation systems, plus removals. Indicators that fit none of them are grouped under
          “Cross-cutting” or “Adaptation”. The system indicators use the new system boundaries of the industry report
          (chapter 1). The indicators of the 2024 report use the sectors of the greenhouse gas inventory (CRF).
        </li>
        <li>
          {PROJECTIONS_NOTE} They exist only for energy supply, built environment and mobility on the new system
          boundaries, and for total greenhouse gas emissions (O1) as drawn in the 2024 report.
        </li>
        <li>
          Benchmarks from the 2024 report were converted to the unit used in the database (×100 for indicators measured
          in %). Each conversion was checked against the yearly values. The values of the 2024 data file that were not
          used, and why, are recorded with the build scripts. Ask the MethodHub administrator for the list.
        </li>
        <li>
          With the standard settings and the 85–90 % set, “See progress by system” reproduces the opening slide of the
          sector deck.
        </li>
      </ul>
      <ul className="mt-3 space-y-1 text-[12px]">
        {SOURCES.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noreferrer" className={link}>{s.label} ↗</a>
          </li>
        ))}
      </ul>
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
  const team: Submission[] = subs.st.state === 'ready' ? subs.st.subs : [];
  // Team submissions overlay the built file: published always, pending when chosen (marked in the views).
  const file = useMemo(() => applySubmissions(built, team, u.pend), [built, team, u.pend]);
  const nPending = team.filter((x) => x.status === 'pending').length;
  const nPublished = team.filter((x) => x.status === 'published').length;
  const byId = useMemo(() => new Map(file.indicators.map((d) => [d.id, d])), [file]);
  const defaults = useMemo(
    () => new Map(file.indicators.map((d) => [d.id, analyse(d, { method: u.method as Method, mode: u.mode as RequiredMode, bm: null })])),
    [file, u.method, u.mode],
  );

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
  /** Open one indicator in “Analyse an indicator”. */
  const open = (id: string, bm: string[] = ['default']) => {
    if (u.view !== 'analyse') origin.current = { view: u.view as View, y: window.scrollY };
    intent.current = { why: 'open', at: Date.now() };
    setU({ view: 'analyse', id, bm, from: 0, to: 0 }, { push: true });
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

  const stats = useMemo(() => {
    const ind = file.indicators;
    return {
      n: ind.length,
      withBm: ind.filter((d) => d.benchmarks.length).length,
      inFw: ind.filter((d) => d.locations.length).length,
      ww: ind.filter((d) => d.projections.length).length,
      points: ind.reduce((s, d) => s + d.series.length, 0),
    };
  }, [file]);
  const changedSettings = u.method !== 'endpoints' || u.mode !== 'chained';

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <button type="button" data-guide="add-button" onClick={() => go({ view: 'contribute', task: 'new', cid: '' })} className="mh-focus inline-flex min-h-[40px] items-center gap-2 rounded-md bg-secondary px-4 py-2 text-[14px] font-bold text-white shadow-sm hover:opacity-90">
          <span aria-hidden="true" className="text-[18px] leading-none">+</span> Add a new indicator
        </button>
        <button type="button" onClick={() => go({ view: 'contribute', task: 'home' })} className="mh-focus inline-flex min-h-[40px] items-center gap-2 rounded-md border border-secondary px-3 py-2 text-[13px] font-semibold text-secondary hover:bg-secondary/5 dark:border-secondary-lighter dark:text-secondary-lighter">
          Add values or a benchmark
        </button>
        <a href={XLSX_URL} title={XLSX_TITLE} className="mh-focus inline-flex min-h-[40px] items-center gap-2 rounded-md bg-primary px-3 py-2 text-[13px] font-semibold text-white hover:opacity-90">
          Download the Excel workbook ({file.version})
        </a>
        <span className={`text-[12px] ${muted}`}>
          Data as of {longDate(file.built)}. The Excel workbook does not contain the team&apos;s submissions.
        </span>
      </div>
      {(nPending > 0 || nPublished > 0) && (
        <div className={`mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md border border-[var(--mh-status-warning)] bg-[var(--mh-status-warning-bg)] px-3 py-2 text-[12.5px] ${strong}`}>
          <span>
            The page includes {[
              nPublished > 0 ? `${plural(nPublished, 'published submission')} from the team` : '',
              u.pend && nPending > 0 ? `${plural(nPending, 'submission')} marked “Pending review”, which a reviewer has not checked yet` : '',
            ].filter(Boolean).join(' and ') || 'no submission that is pending review'}.
          </span>
          {nPending > 0 && (
            <label className="flex min-h-6 cursor-pointer items-center gap-1.5">
              <input type="checkbox" checked={u.pend} onChange={(e) => setU({ pend: e.target.checked })} className="mh-focus" /> Show submissions pending review
            </label>
          )}
          <button type="button" className="mh-focus min-h-6 rounded-sm font-semibold underline" onClick={() => go({ view: 'contribute', task: 'review' })}>See the submissions</button>
        </div>
      )}
      {/* Six modes do not fit in one row on a small screen: the strip wraps, so no tab is hidden. */}
      <div ref={strip} className="mt-4">
        <ModeSwitcher
          className="grid w-full grid-cols-2 sm:inline-flex sm:w-auto sm:max-w-full sm:flex-wrap [&>button]:min-w-0 [&>button]:overflow-hidden max-sm:[&>button>span:last-child]:max-w-full max-sm:[&>button>span:last-child]:whitespace-normal"
          ariaLabel="What do you want to do?"
          value={u.view as View}
          onChange={(v) => { if (v !== u.view) go({ view: v }); }}
          modes={[
            { id: 'find', label: VIEW_LABEL.find, subtitle: 'Search and filter all indicators' },
            { id: 'analyse', label: VIEW_LABEL.analyse, subtitle: 'Chart, benchmarks and score' },
            { id: 'overview', label: VIEW_LABEL.overview, subtitle: 'The six systems at a glance' },
            { id: 'compare', label: VIEW_LABEL.compare, subtitle: 'All scores in one table' },
            { id: 'scenarios', label: VIEW_LABEL.scenarios, subtitle: 'Which variables the pathways contain' },
            { id: 'contribute', label: VIEW_LABEL.contribute, subtitle: 'Paste from Excel into a table, check, submit' },
          ]}
        />
      </div>
      {changedSettings && (u.view === 'find' || u.view === 'overview' || u.view === 'compare') && (
        <p role="status" className={`mt-3 rounded-md border border-[var(--mh-status-warning)] bg-[var(--mh-status-warning-bg)] px-3 py-2 text-[12.5px] ${strong}`}>
          The scores on this page do not use the standard settings. {settingsSentences(u.method as Method, u.mode as RequiredMode).join(' ')}{' '}
          <button type="button" className="mh-focus min-h-6 rounded-sm font-semibold underline" onClick={() => setU({ method: 'endpoints', mode: 'chained' })}>Reset to the standard settings</button>
        </p>
      )}
      <div className="mt-5">
        {u.view === 'find' && <FindView file={file} u={u} setU={setU} go={go} defaults={defaults} open={open} />}
        {u.view === 'analyse' && (byId.get(u.id) ? (
          <AnalyseView file={file} ind={byId.get(u.id)!} byId={byId} u={u} setU={setU} go={go} open={open} team={team} back={back} backLabel={backTo === 'find' ? '← Back to the list' : `← Back to “${VIEW_LABEL[backTo]}”`} />
        ) : (
          <EmptyState
            title="This indicator is not in the database"
            body="The link may be old, or the indicator was a submission that has been withdrawn or rejected."
            primaryAction={{ label: 'Find an indicator', onClick: () => go({ view: 'find' }) }}
          />
        ))}
        {u.view === 'overview' && <OverviewView file={file} u={u} setU={setU} open={open} />}
        {u.view === 'compare' && <CompareView file={file} defaults={defaults} open={open} u={u} setU={setU} nWithBenchmark={stats.withBm} />}
        {u.view === 'scenarios' && <ScenarioView file={file} />}
        {u.view === 'contribute' && (
          <ContributeView file={file} subs={subs} task={u.task as Task} setTask={(t) => setU({ task: t, cid: '' })} focusId={u.cid} openIndicator={open} />
        )}
      </div>
      {u.view !== 'contribute' && (
        <section aria-label="The database in numbers" className="mt-8">
          <h2 className={`mb-2 text-[11px] font-bold uppercase tracking-[0.08em] ${muted}`}>The database in numbers</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <Stat value={stats.n} label="indicators" />
            <Stat value={stats.withBm} label="with at least one benchmark" />
            <Stat value={stats.inFw} label="in an assessment framework" />
            <Stat value={stats.ww} label="with projections (WEM/WAM)" />
            <Stat value={stats.points.toLocaleString('en-GB')} label="yearly values" />
          </div>
        </section>
      )}
    </>
  );
}

function Stat({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="rounded-md border border-grey-200 bg-grey-50 px-3 py-2 dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]">
      <b className={`block font-mono text-[18px] font-bold tabular-nums ${strong}`}>{value}</b>
      <span className={`text-[11.5px] ${muted}`}>{label}</span>
    </div>
  );
}

function SystemPills({ u, setU, counts }: { u: U; setU: SetU; counts: Map<string, number> }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by system">
      <FilterPill label="All systems" active={u.sys === 'all'} onClick={() => setU({ sys: 'all' })} count={[...counts.values()].reduce((a, b) => a + b, 0)} />
      {SYSTEMS.map((s) => (
        <FilterPill key={s.id} label={s.name} active={u.sys === s.id} count={counts.get(s.id) ?? 0} onClick={() => setU({ sys: u.sys === s.id ? 'all' : s.id })} />
      ))}
    </div>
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

/** The five scores with their marks and colours. */
function ScoreLegend({ capped = false }: { capped?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-[11px]">
      <span className={muted}>Scores:</span>
      {CATEGORIES.map((c) => <ScoreChip key={c.id} compact category={c.id} />)}
      {capped && <span className={muted}>{CAP_NOTE}</span>}
    </div>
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

function FindView({ file, u, setU, go, defaults, open }: { file: IndicatorDatabaseFile; u: U; setU: SetU; go: (patch: Partial<U>) => void; defaults: Map<string, Analysis>; open: (id: string) => void }) {
  const words = u.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const base = file.indicators.filter((d) => (!u.bmOnly || d.benchmarks.length) && matchesSearch(d, words));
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
  const anyCapped = rows.some((d) => [...yearScores(defaults.get(d.id)).values()].some((r) => r.capped));
  const anyProjections = rows.some((d) => d.projections.length > 0);
  const thBase = 'bg-grey-50 dark:bg-[var(--mh-card)]';

  return (
    <section aria-label="Find an indicator">
      <h2 className="sr-only">Find an indicator</h2>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex min-w-[260px] flex-1 items-center gap-2">
            <span className="sr-only">Search the indicators</span>
            <input
              type="search"
              value={u.q}
              onChange={(e) => setU({ q: e.target.value })}
              placeholder="Search by name, code or keyword, e.g. transport emissions, heat pumps, T1"
              className="mh-focus w-full rounded-md border border-grey-300 px-3 py-2 text-[13px] placeholder:text-tertiary-light dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)] dark:placeholder:text-[var(--mh-muted)]"
            />
          </label>
          <label className={`flex min-h-6 cursor-pointer items-center gap-2 text-[12.5px] ${strong}`}>
            <input type="checkbox" checked={u.bmOnly} onChange={(e) => setU({ bmOnly: e.target.checked })} className="mh-focus" />
            Only indicators with benchmarks
          </label>
        </div>
        <SystemPills u={u} setU={setU} counts={counts} />
      </div>
      {rows.length === 0 ? (
        <div className="mt-4">
          {base.length > 0 ? (
            <EmptyState
              title={`No match in ${SYSTEM_BY_ID[u.sys as keyof typeof SYSTEM_BY_ID]?.name ?? 'this system'}`}
              body={`${plural(base.length, 'indicator')} in other systems ${base.length === 1 ? 'matches' : 'match'} your search.`}
              primaryAction={{ label: 'Show all systems', onClick: () => setU({ sys: 'all' }) }}
              secondaryActions={[{ label: 'Clear all filters', onClick: () => setU({ q: '', sys: 'all', bmOnly: false }) }]}
            />
          ) : (
            <EmptyState
              title="No indicator matches"
              body="Try fewer or other words, or clear the filters. If the indicator is not in the database yet, you can add it."
              primaryAction={{ label: 'Clear filters', onClick: () => setU({ q: '', sys: 'all', bmOnly: false }) }}
              secondaryActions={[{ label: '+ Add a new indicator', onClick: () => go({ view: 'contribute', task: 'new', cid: '' }) }]}
            />
          )}
        </div>
      ) : (
        <>
          <div className={`mt-4 space-y-1.5 text-[12px] ${muted}`}>
            <p className="max-w-4xl" role="status">
              <b className={strong}>{rows.length} of {file.indicators.length} indicators shown.</b> Click a name to open the indicator.
              The score compares the change so far with the change needed to reach the pre-selected benchmark. The change
              so far runs from 2005, or the first year with a value, to the latest year.
            </p>
            <ScoreLegend capped={anyCapped} />
            <p className="max-w-4xl">
              pp = percentage points. n/m = not meaningful (the starting value is too small for a change in %). “No trend
              yet” = fewer than two yearly values, so no score.
              {anyProjections ? ` ${PROJECTIONS_NOTE}` : ''}
            </p>
          </div>
          <div className="relative mt-3 rounded-lg border border-grey-200 dark:border-[var(--mh-border)] md:overflow-x-auto lg:overflow-visible">
            <table className="w-full text-left text-[12.5px] md:min-w-[980px]">
              <caption className="sr-only">Indicators with their latest value, change so far and scores against the pre-selected benchmarks for 2030, 2040 and 2050</caption>
              <thead className={`hidden text-[11px] uppercase tracking-[0.06em] md:table-header-group lg:sticky lg:top-[73px] lg:z-10 ${thBase} ${muted}`}>
                <tr>
                  <SortHeader label="Indicator" sortBy="name" sort={sort} first="name" second="name-desc" setU={setU} rowSpan={2} />
                  <th scope="col" rowSpan={2} className="px-3 py-2 align-bottom">System</th>
                  <th scope="col" rowSpan={2} className="px-3 py-2 align-bottom">Trend</th>
                  <SortHeader label="Latest value" sortBy="latest year" sort={sort} first="latest" second="latest-asc" setU={setU} rowSpan={2} className="text-right [&>button]:justify-end" />
                  <th scope="col" rowSpan={2} className="px-3 py-2 text-right align-bottom">
                    Change so far
                    <span className="block text-[10.5px] font-normal normal-case tracking-normal">per year, in % of the first year&apos;s value</span>
                  </th>
                  <th scope="colgroup" colSpan={3} className="border-b border-grey-200 px-3 pb-1 pt-2 text-left dark:border-[var(--mh-border)]">Score against the benchmark for</th>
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
                      <td className="block md:table-cell md:px-3 md:py-2">
                        <button type="button" onClick={() => open(d.id)} className={`${link} min-h-6 text-left font-semibold`}>
                          {d.code ? <span className={`mr-1.5 font-mono text-[11px] font-normal ${muted}`}>{d.code}{' '}</span> : null}
                          {d.name}
                        </button>
                        <div className={`text-[11px] ${muted}`}>
                          {GROUP_LABEL[d.group] ?? d.group}
                          {d.provisional && !/provisional/i.test(GROUP_LABEL[d.group] ?? d.group) ? ' · provisional' : ''} · {plural(d.benchmarks.length, 'benchmark')}
                          {d.projections.length > 0 && (
                            <span title={PROJECTIONS_NOTE} className="ml-1.5 inline-block rounded border border-grey-300 px-1 text-[10.5px] dark:border-[var(--mh-border)]">
                              projections ({d.projections.map((p) => p.id).join('/')})
                            </span>
                          )}
                          {d.team && <span className="ml-1.5"><StatusBadge s={d.team.status} /></span>}
                        </div>
                      </td>
                      <td className={`inline-block pr-3 text-[11.5px] md:table-cell md:px-3 md:py-2 md:text-[12.5px] ${strong}`}>{SYSTEM_BY_ID[d.system].name}</td>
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

/**
 * The answer in plain sentences, under the indicator title. Every number is
 * one the page already computes (`analyse`); the box adds words only.
 */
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
            benchmark for {b.year} ({b.label}: {target}).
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
    <div data-guide="analyse-answer" className="mt-3 max-w-4xl rounded-md border border-grey-200 bg-grey-50 px-3 py-2.5 dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]">
      <h3 className={`text-[11px] font-bold uppercase tracking-[0.08em] ${muted}`}>In short</h3>
      <ul className={`mt-1 space-y-1 text-[13px] leading-relaxed ${strong}`}>
        {lines.map((l, i) => <li key={i}>{l}</li>)}
      </ul>
      <p className={`mt-1.5 text-[11.5px] ${muted}`}>
        This summary is an aid to judgement, not a finding. It is built from the numbers below, which have not been
        fact-checked yet. It says nothing about causes.
      </p>
    </div>
  );
}

function AnalyseView({ file, ind, byId, u, setU, go, open, team, back, backLabel }: {
  file: IndicatorDatabaseFile; ind: DbIndicator; byId: Map<string, DbIndicator>; u: U; setU: SetU; go: (patch: Partial<U>) => void; open: (id: string) => void; team: Submission[]; back: () => void; backLabel: string;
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
  const grouped = SYSTEMS.map((s) => ({ s, items: file.indicators.filter((d) => d.system === s.id) })).filter((g) => g.items.length);
  const noTrend = noTrendReason(ind, a, u.from !== 0 || u.to !== 0);
  const resetYears = () => setU({ from: 0, to: 0 });
  const chartMode = u.chart as ChartMode;
  const layerInput = { ind, hist: a.hist, selected: a.selected, mode: chartMode, showPace: u.pace, showProjections: u.proj, showScenarios: u.pts, showRanges: u.rng };
  const layers = chartLayers(layerInput);
  const usesSets = ind.benchmarks.some((b) => b.kind === 'scenario-median') || ind.scenarioPoints.length > 0;
  const changedSettings = u.method !== 'endpoints' || u.mode !== 'chained';
  const duplicate = ind.duplicateOf ? byId.get(ind.duplicateOf) : undefined;
  const projectionIds = ind.projections.map((p) => p.id).join('/');
  const rateHead = ind.isShare ? 'Percentage points per year' : `${ind.unit} per year`;
  const pctBase = a.hist ? (a.hist.method === 'regression' ? `of the trend-line value in ${a.hist.fromYear}, ${fmt(a.hist.base, 2)}` : `of the ${a.hist.fromYear} value, ${fmt(a.hist.base, 2)}`) : '';

  const benchmarkRow = (b: Benchmark) => (
    <label key={b.id} className={`mt-1.5 flex cursor-pointer items-start gap-2 text-[12px] leading-snug ${strong}`}>
      <input type="checkbox" checked={selIds.has(b.id)} onChange={() => toggle(b.id)} className="mh-focus mt-0.5" />
      <span>
        <span className="block font-semibold">{b.label}</span>
        <span className="block font-mono tabular-nums">
          {fmt(b.value, 2)} {ind.unit}
          {b.low != null && <span className={`font-sans text-[11px] ${muted}`}> (range {fmt(b.low)}{b.low < 0 || (b.high ?? 0) < 0 ? ' to ' : '–'}{fmt(b.high)}, {plural(b.n ?? 0, 'pathway')})</span>}
        </span>
        <span className={`block text-[11px] ${muted}`}>{KIND_LABEL[b.kind]}{b.team ? ` · submitted by the team${b.team.status === 'pending' ? ', pending review' : ''}` : ''}</span>
      </span>
    </label>
  );

  return (
    <div data-guide="analyse-top">
      <button type="button" data-guide="analyse-back" onClick={back} className={`${link} mb-2 inline-flex min-h-6 items-center text-[13px] font-semibold`}>{backLabel}</button>
      <header data-guide="analyse-head" className={card}>
        <p className={`text-[11px] uppercase tracking-[0.1em] ${muted}`}>
          {SYSTEM_BY_ID[ind.system].name} · {GROUP_LABEL[ind.group] ?? ind.group}{ind.code ? ` · ${ind.code}` : ''}{ind.provisional && !/provisional/i.test(GROUP_LABEL[ind.group] ?? ind.group) ? ' · provisional' : ''}
        </p>
        <h2 id="idb-analyse-title" tabIndex={-1} className={`mh-focus mt-1 rounded-sm text-xl font-bold ${strong}`}>{ind.name} {ind.team && <StatusBadge s={ind.team.status} />}</h2>
        <p className={`mt-1 text-[12.5px] ${muted}`}>
          Unit: {ind.unit} · {ind.direction === 'down' ? '↓ lower is better' : '↑ higher is better'} · {ind.series.length ? `${ind.series[0].year}–${last.year}, ${plural(ind.series.length, 'yearly value')}` : 'no yearly values'}
        </p>
        {(() => {
          const tp = ind.series.filter((p) => p.team);
          const tb = ind.benchmarks.filter((b) => b.team);
          return tp.length || tb.length ? (
            <p className="mt-1 text-[12px] text-[var(--mh-status-warning)]">
              Submitted by the team: {tp.length ? `${plural(tp.length, 'value')} (${tp.map((p) => p.year).join(', ')})` : ''}{tp.length && tb.length ? ' · ' : ''}{tb.length ? plural(tb.length, 'benchmark') : ''}.
              {[...tp.map((p) => p.team!), ...tb.map((b) => b.team!)].some((t) => t.status === 'pending') ? ' Some are pending review.' : ''}
            </p>
          ) : null;
        })()}
        <AnswerBox ind={ind} a={a} noTrend={noTrend} onResetYears={resetYears} />
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => go({ view: 'contribute', task: 'values', cid: ind.id })} className={outlineBtn}>+ Add or update values</button>
          <button type="button" onClick={() => go({ view: 'contribute', task: 'benchmark', cid: ind.id })} className={outlineBtn}>+ Add a benchmark</button>
        </div>
      </header>

      {/* On a small screen the chart comes first, then the settings, then the tables. */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-6">
        <aside className="order-2 space-y-5 self-start rounded-lg border border-grey-200 bg-white p-4 dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)] lg:order-none" aria-label="Settings">
          <Field label="Indicator" htmlFor="idb-indicator">
            <select id="idb-indicator" value={ind.id} onChange={(e) => setU({ id: e.target.value, bm: ['default'], from: 0, to: 0 })} className="mh-focus w-full rounded-md border border-grey-300 px-2 py-1.5 text-[12.5px] dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]">
              {grouped.map((g) => (
                <optgroup key={g.s.id} label={g.s.name}>
                  {g.items.map((d) => <option key={d.id} value={d.id}>{`${d.code ? d.code + ' · ' : ''}${d.name}${d.benchmarks.length ? '' : ' (no benchmark)'}`}</option>)}
                </optgroup>
              ))}
            </select>
          </Field>
          <Field label="Years used for the change so far" group hint="The change so far is measured from the first to the last of these years. They are shaded in the chart.">
            <div className="flex flex-wrap items-center gap-2">
              <YearSelect years={years.filter((y) => y < a.to)} value={a.from} onChange={(v) => setU({ from: v })} label="First year" />
              <span className={muted} aria-hidden="true">–</span>
              <YearSelect years={years.filter((y) => y > a.from)} value={a.to} onChange={(v) => setU({ to: v })} label="Last year" />
              {(u.from !== 0 || u.to !== 0) && <button type="button" className={`${link} min-h-6 text-[12px]`} onClick={resetYears}>Reset</button>}
            </div>
          </Field>
          <Disclosure summary={`More options${changedSettings ? ' (changed)' : ''}`} defaultOpen={changedSettings}>
            <div className="mt-2 space-y-4">
              <p className={`text-[11.5px] ${muted}`}>
                These two settings change the scores on all pages of the Indicator Database, not only here.
                {changedSettings && <> <button type="button" className={`${link} font-semibold`} onClick={() => setU({ method: 'endpoints', mode: 'chained' })}>Reset to the standard settings</button></>}
              </p>
              <Field label="How the change so far is calculated" group>
                <Radios name="method" value={u.method} standard="endpoints" options={(Object.keys(METHOD_LABEL) as Method[]).map((m) => [m, METHOD_LABEL[m]])} onChange={(v) => setU({ method: v as Method })} />
              </Field>
              <Field label="Where the change needed starts" group hint="The first option is the Advisory Board 2024 method.">
                <Radios name="mode" value={u.mode} standard="chained" options={(Object.keys(REQUIRED_LABEL) as RequiredMode[]).map((m) => [m, REQUIRED_LABEL[m]])} onChange={(v) => setU({ mode: v as RequiredMode })} />
              </Field>
            </div>
          </Disclosure>
          <Field label={`Benchmarks (${a.selected.length} of ${ind.benchmarks.length} selected)`} group>
            {ind.benchmarks.length === 0 ? (
              <p className={`text-[12px] ${muted}`}>No benchmark is recorded for this indicator yet.{a.hist ? ' The change so far is still calculated.' : ''} A score needs a benchmark.</p>
            ) : (
              <div>
                <div className="flex flex-wrap gap-x-3 text-[12px]">
                  <button type="button" className={`${link} min-h-6`} onClick={() => setU({ bm: ['default'] })}>Reset selection</button>
                  <button type="button" className={`${link} min-h-6`} onClick={() => setU({ bm: ind.benchmarks.map((b) => b.id) })}>Select all</button>
                  <button type="button" className={`${link} min-h-6`} onClick={() => setU({ bm: ['none'] })}>Select none</button>
                </div>
                <p className={`mt-1 text-[11.5px] ${muted}`}>Tick the benchmarks to compare with. The score in “In short” uses the earliest one ticked.</p>
                {usesSets && <p className={`mt-1 text-[11.5px] ${muted}`}>{SETS_NOTE}</p>}
                <div className="mt-2 space-y-3">
                  {[...byYear.entries()].map(([y, list]) => {
                    const main = list.filter((b) => b.kind !== 'scenario-pathway');
                    const single = list.filter((b) => b.kind === 'scenario-pathway');
                    return (
                      <div key={y}>
                        <p className={`text-[11px] font-bold uppercase tracking-[0.08em] ${muted}`}>{y}{y <= (last?.year ?? 0) ? ' (not after the latest value: no score)' : ''}</p>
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
                  modes={[{ id: 'levels', label: 'Show values' }, { id: 'index', label: `Show as index (${a.hist?.fromYear ?? ind.series[0].year} = 100)` }, { id: 'change', label: 'Show change per year' }]}
                />
                {chartMode !== 'change' && (
                  <div className={`flex flex-wrap gap-x-3 gap-y-1 text-[12px] ${strong}`}>
                    {layers.paceAvailable && <Toggle on={u.pace} label="Change so far, continued" onChange={(v) => setU({ pace: v })} />}
                    {ind.benchmarks.some((b) => selIds.has(b.id) && b.low != null) && <Toggle on={u.rng} label="Range of the pathway set" onChange={(v) => setU({ rng: v })} />}
                    {ind.scenarioPoints.length > 0 && <Toggle on={u.pts} label="Single pathways (dots)" onChange={(v) => setU({ pts: v })} />}
                    {ind.projections.length > 0 && <Toggle on={u.proj} label={`Projections (${projectionIds})`} onChange={(v) => setU({ proj: v })} />}
                  </div>
                )}
              </div>
              <div className="mt-3">
                <IndicatorChart {...layerInput} required={a.req} from={a.from} to={a.to} describedBy={tableId} />
              </div>
              <ChartLegend ind={ind} mode={chartMode} layers={layers} hist={a.hist} firstRequired={a.req[0]} />
              <div className={`mt-2 space-y-1 text-[11.5px] ${muted}`}>
                {noTrend && ind.series.length > 0 && <p role="status" className="text-[var(--mh-status-warning)]">{noTrend.text}</p>}
                {a.hist && a.hist.n < 10 && <p>Short series: the change so far rests on {plural(a.hist.n, 'yearly value')}. Read it with care.</p>}
                {chartMode !== 'change' && !layers.future && a.hist && <p>The chart ends at the latest value, because no benchmark after {last.year} is selected.</p>}
                {(layers.scenarios || layers.ranges) && <p>{SETS_NOTE}</p>}
                {layers.projections && <p>{PROJECTIONS_NOTE}</p>}
              </div>
              <details id={tableId} className="mt-2">
                <summary className={summaryCls}>Show the values as a table</summary>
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
                          <td className={`py-0.5 pl-3 ${muted}`}>{[p.flag === 'after-report' ? 'added after the 2024 report' : p.flag === 'estimated' ? 'interpolated' : '', p.team ? `submitted by the team${p.team.status === 'pending' ? ', pending review' : ''}` : ''].filter(Boolean).join(' · ')}</td>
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

          {a.hist && (
            <section className="order-3 grid min-w-0 grid-cols-1 gap-4 lg:order-none">
              <div className={card}>
                <h3 className={`text-[13px] font-bold ${strong}`}>Change so far, {a.hist.fromYear}–{a.hist.toYear}</h3>
                <p className={`text-[11px] ${muted}`}>{METHOD_LABEL[a.hist.method]}, {plural(a.hist.n, 'value')}</p>
                <dl className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 text-[12.5px]">
                  <dt className={muted}>{ind.isShare ? 'Percentage points per year' : `Per year (${ind.unit})`}</dt><dd className="text-right font-mono tabular-nums">{fmtSigned(a.hist.abs, 2)}</dd>
                  <dt className={muted}>{a.hist.method === 'cagr' ? 'Compound growth, % per year' : `% per year (${pctBase})`}</dt><dd className="text-right font-mono tabular-nums">{pctOk ? fmtSigned(a.hist.pct, 2) : <abbr title={NM_NOTE} className="no-underline">n/m</abbr>}</dd>
                  <dt className={muted}>Value in {a.hist.fromYear} → {a.hist.toYear}</dt><dd className="text-right font-mono tabular-nums">{fmt(a.hist.fromValue, 2)} → {fmt(a.hist.toValue, 2)}</dd>
                </dl>
                {a.hist.note && <p className="mt-2 text-[11.5px] text-[var(--mh-status-warning)]">{a.hist.note}</p>}
              </div>
              <div className={card}>
                <h3 className={`text-[13px] font-bold ${strong}`}>Change needed to reach the selected benchmarks</h3>
                {a.req.length === 0 ? (
                  <p className={`mt-2 text-[12px] ${muted}`}>Select at least one benchmark after {last?.year} to see the change needed and the score.</p>
                ) : (
                  <>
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
                    <div className={`mt-2 space-y-1 text-[11.5px] ${muted}`}>
                      {!pctOk && (
                        <p>
                          n/m = not meaningful. The value at the start ({fmt(a.hist.base, 2)}) is very small compared with the latest
                          value, so a change in % would mislead. Use the column in {ind.isShare ? 'percentage points' : ind.unit} instead.
                        </p>
                      )}
                      {a.req.some((r) => r.capped) && <p>{CAP_NOTE}</p>}
                      {a.req.some((r) => r.ratio == null) && <p>No ratio is shown where the benchmark is already met, or where the change so far goes the other way.</p>}
                      <Disclosure summary="How is the score calculated?">
                        <p className="mt-1 max-w-3xl leading-relaxed"><ScoreRule /></p>
                        <p className="mt-1 max-w-3xl leading-relaxed">{settingsSentences(u.method as Method, u.mode as RequiredMode).join(' ')}</p>
                      </Disclosure>
                    </div>
                  </>
                )}
              </div>
            </section>
          )}

          <section className="order-3 grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 lg:order-none">
            <div className={`${card} text-[12.5px]`}>
              <h3 className={`text-[13px] font-bold ${strong}`}>Description and source</h3>
              <p className={`mt-1 leading-relaxed ${strong}`}>{ind.description}</p>
              {ind.storyline && <p className={`mt-2 leading-relaxed ${muted}`}>{ind.storyline}</p>}
              <p className={`mt-2 ${muted}`}>Source: {ind.sourceUrl ? <a className={link} href={ind.sourceUrl} target="_blank" rel="noreferrer">{ind.source} ↗</a> : ind.source}</p>
              {duplicate && (
                <p className={`mt-1 ${muted}`}>
                  The same concept is also in the database as{' '}
                  <button type="button" className={`${link} text-left font-semibold`} onClick={() => open(duplicate.id)}>
                    “{duplicate.name}”{duplicate.code ? ` (${duplicate.code})` : ''}
                  </button>. Its values or benchmarks can differ.
                </p>
              )}
            </div>
            <div className={`${card} text-[12.5px]`}>
              <h3 className={`text-[13px] font-bold ${strong}`}>Place in the assessment frameworks</h3>
              <FrameworkPlaces ind={ind} />
            </div>
          </section>

          {(a.selected.length > 0 || ind.projections.length > 0) && (
            <section className={`order-3 min-w-0 lg:order-none ${card} text-[12px]`}>
              <h3 className={`text-[13px] font-bold ${strong}`}>Where the benchmarks and projections come from</h3>
              <ul className="mt-2 space-y-2">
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
            </section>
          )}

          <div className="order-3 flex flex-wrap gap-3 lg:order-none">
            <button type="button" onClick={() => downloadCsv(ind, a, u)} className={`mh-focus rounded-md border border-grey-300 px-3 py-2 text-[12.5px] font-semibold hover:border-primary dark:border-[var(--mh-border)] ${strong}`}>
              Download this indicator (CSV)
            </button>
            <a href={XLSX_URL} title={XLSX_TITLE} className={`mh-focus rounded-md border border-grey-300 px-3 py-2 text-[12.5px] font-semibold hover:border-primary dark:border-[var(--mh-border)] ${strong}`}>
              Download the Excel workbook ({file.version})
            </a>
          </div>
          <div className="order-3 min-w-0 lg:order-none"><TeamHistory list={team} id={ind.id} /></div>
        </div>
      </div>
    </div>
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
  if (ind.locations.length === 0) {
    return <p className={`mt-1 ${muted}`}>This indicator is not part of an assessment framework. Its system was assigned from the group of data it came with.</p>;
  }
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
  const setName = set === 'g1' ? '85–90 % set' : '90–95 % set';
  const tiles = SYSTEMS.filter((s) => s.core).map((s) => file.indicators.find((d) => d.group === 'system' && d.system === s.id)).filter(Boolean) as DbIndicator[];
  const analysed = tiles.map((d) => {
    const bm = d.benchmarks.filter((b) => b.id.startsWith(`${set}-median-`)).map((b) => b.id);
    return { d, bm, a: analyse(d, { method: u.method as Method, mode: u.mode as RequiredMode, bm }) };
  });
  const anyCapped = analysed.some(({ a }) => a.req.some((r) => r.capped));
  const firstHist = analysed.find(({ a }) => a.hist)?.a.hist ?? null;
  const unit = tiles[0]?.unit ?? '';
  const line = (c: string, dash?: string) => <svg width="22" height="8" aria-hidden="true"><line x1="0" x2="22" y1="4" y2="4" stroke={c} strokeWidth="2" strokeDasharray={dash} /></svg>;
  return (
    <section aria-label="Progress by system" aria-describedby="idb-overview-intro">
      <h2 className="sr-only">See progress by system</h2>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div id="idb-overview-intro" className={`max-w-3xl space-y-1 text-[12.5px] leading-relaxed ${muted}`}>
          <p>
            Net greenhouse gas emissions of the six mitigation systems{unit ? `, in ${unit}` : ''}. Each chart shows the yearly
            values so far, the change so far continued to 2050, and the benchmarks for 2030, 2040 and 2050. Click a system
            to analyse it.
          </p>
          <p>
            The benchmarks are the medians of the pathway set you choose here. {SETS_NOTE}
          </p>
        </div>
        <ModeSwitcher className="max-w-full flex-wrap" size="compact" ariaLabel="Pathway set used for the benchmarks" value={set} onChange={(v) => setU({ set: v })}
          modes={[{ id: 'g1', label: 'Pathways with an 85–90 % cut by 2040' }, { id: 'g2', label: 'Pathways with a 90–95 % cut by 2040' }]} />
      </div>
      <div className={`mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] ${muted}`}>
        <span className="inline-flex items-center gap-1.5">{line(P.series)}Yearly values</span>
        <span className="inline-flex items-center gap-1.5">{line(P.pace, '4 3')}Change so far, continued</span>
        <span className="inline-flex items-center gap-1.5">
          <svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="5" fill={CATEGORIES[1].colour} stroke={P.bench} /></svg>
          Benchmark (median of the {setName}), in the colour of its score
        </span>
        <span className="inline-flex items-center gap-1.5">
          <svg width="8" height="14" aria-hidden="true"><line x1="4" x2="4" y1="1" y2="13" stroke={set === 'g1' ? P.g1Dark : P.g2Dark} strokeWidth="3" strokeLinecap="round" opacity="0.45" /></svg>
          Range of the pathway set
        </span>
      </div>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {analysed.map(({ d, bm, a }) => {
          const r30 = a.req.find((r) => r.benchmark.year === 2030);
          return (
            <button key={d.id} type="button" onClick={() => open(d.id, bm)} className="mh-focus flex flex-col items-stretch justify-start rounded-lg border border-grey-200 p-3 text-left hover:border-primary dark:border-[var(--mh-border)] dark:hover:border-secondary-lighter">
              <span className={`text-[13.5px] font-bold ${strong}`}>{SYSTEM_BY_ID[d.system].name} <span className={`text-[11px] font-normal ${muted}`}>{d.unit}</span></span>
              <span className={`mt-0.5 block text-[11.5px] leading-snug ${muted}`}>
                Change so far: <span className="font-mono tabular-nums">{fmtSigned(a.hist?.abs, 2)}</span> per year (<span className="font-mono tabular-nums">{fmtSigned(a.hist?.pct)} %</span>)
              </span>
              <span className={`block text-[11.5px] leading-snug ${muted}`}>
                Change needed to 2030: <span className="font-mono tabular-nums">{fmtSigned(r30?.abs, 2)}</span> per year (<span className="font-mono tabular-nums">{fmtSigned(r30?.pct)} %</span>)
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
      <div className="mt-3"><ScoreLegend capped={anyCapped} /></div>
      <p className={`mt-2 max-w-4xl text-[11.5px] leading-relaxed ${muted}`}>
        {settingsSentences(u.method as Method, u.mode as RequiredMode).join(' ')}
        {firstHist ? ` The years used for the change so far are ${firstHist.fromYear}–${firstHist.toYear}. The changes in % are per year, as a share of the ${firstHist.method === 'regression' ? 'trend-line value' : 'value'} in ${firstHist.fromYear}${firstHist.method === 'cagr' ? ' (for the change so far: the compound rate)' : ''}.` : ''}
        {' '}You can change the settings under “Analyse an indicator”, in “More options”.
      </p>
    </section>
  );
}

// ── Compare ──────────────────────────────────────────────────────────────

function CompareView({ file, defaults, open, u, setU, nWithBenchmark }: { file: IndicatorDatabaseFile; defaults: Map<string, Analysis>; open: (id: string) => void; u: U; setU: SetU; nWithBenchmark: number }) {
  const list = file.indicators.filter((d) => (defaults.get(d.id)?.req.length ?? 0) > 0);
  const counts = new Map<string, number>();
  for (const d of list) counts.set(d.system, (counts.get(d.system) ?? 0) + 1);
  const groups = SYSTEMS.filter((s) => u.sys === 'all' || s.id === u.sys).map((s) => ({ s, items: list.filter((d) => d.system === s.id) })).filter((g) => g.items.length);
  const notListed = nWithBenchmark - list.length;
  const shown = groups.flatMap((g) => g.items);
  const anyCapped = shown.some((d) => [...yearScores(defaults.get(d.id)).values()].some((r) => r.capped));
  return (
    <section aria-label="Compare indicators">
      <h2 className="sr-only">Compare indicators</h2>
      <div className={`mb-3 max-w-4xl space-y-1 text-[12.5px] leading-relaxed ${muted}`}>
        <p>
          All indicators that can be scored, in one table. The cells for 2030, 2040 and 2050 show the change needed per
          year to reach the pre-selected benchmark. Their colour and mark give the score. “Met” means the benchmark is
          already met.
        </p>
        <p>
          Changes are in % of the first year&apos;s value per year, or in percentage points (pp) per year for indicators
          measured in %. “n/m” (not meaningful) appears where the starting value is too small for a change in %.
        </p>
        {notListed > 0 && (
          <p>
            {plural(notListed, 'indicator')} with a benchmark {notListed === 1 ? 'is' : 'are'} not listed, because no score can be
            calculated: fewer than two yearly values, or the year of the benchmark has been reached. You find {notListed === 1 ? 'it' : 'them'} under “Find an indicator”.
          </p>
        )}
      </div>
      <SystemPills u={u} setU={setU} counts={counts} />
      <div className="mt-3"><ScoreLegend capped={anyCapped} /></div>
      {groups.length === 0 ? (
        <div className="mt-4"><EmptyState title="No indicator with a score in this system" body="Choose another system." primaryAction={{ label: 'Show all systems', onClick: () => setU({ sys: 'all' }) }} /></div>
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
                            <button type="button" onClick={() => open(d.id)} className={`${link} min-h-6 text-left`}>
                              {d.code ? <span className={`mr-1 font-mono text-[11px] ${muted}`}>{d.code}{' '}</span> : null}{d.name}
                            </button>
                            <span className={`block text-[11px] ${muted}`}>{d.direction === 'down' ? '↓ lower is better' : '↑ higher is better'} · {d.unit}</span>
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
      <p className={`mt-3 max-w-4xl text-[11.5px] leading-relaxed ${muted}`}>
        The change so far runs from 2005, or the first year with a value, to the latest year. {settingsSentences(u.method as Method, u.mode as RequiredMode).join(' ')}{' '}
        You can change the settings under “Analyse an indicator”, in “More options”.
      </p>
    </section>
  );
}

// ── Pathway data (URL: view=scenarios) ───────────────────────────────────

function ScenarioView({ file }: { file: IndicatorDatabaseFile }) {
  const c = file.scenarioCoverage;
  const sys = file.indicators.filter((d) => d.group === 'system');
  const head = `bg-grey-50 text-[10.5px] uppercase tracking-[0.06em] dark:bg-[var(--mh-card)] ${muted}`;
  return (
    <section aria-label="Scenario coverage" className="space-y-5">
      <h2 className="sr-only">Check pathway data</h2>
      <div className={`max-w-3xl space-y-2 text-[12.5px] leading-relaxed ${strong}`}>
        <p>
          This view is for colleagues who work with the pathway data. It shows how many pathways of each pathway set
          contain data for each system and variable. Where few pathways have data, a benchmark built on them rests on
          fewer pathways.
        </p>
        <p>
          The benchmarks of the system indicators use the same two pathway sets as the industry report: the {file.sets.g1} and
          the {file.sets.g2}. {SETS_NOTE}
        </p>
        <p>Two kinds of data are available today:</p>
        <ol className="list-decimal space-y-1 pl-5">
          <li><b>System emissions</b> on the new system boundaries, for all seven system indicators (first table). They come from the full model output of each pathway.</li>
          <li><b>Screening variables</b> collected for every pathway in the screening database (second table). More detailed variables, such as activity in a sub-sector, technology stocks or shares, would have to be collected separately for each variable and model.</li>
        </ol>
      </div>
      <div className="relative overflow-x-auto rounded-lg border border-grey-200 dark:border-[var(--mh-border)]">
        <table className="w-full min-w-[560px] text-[12.5px]">
          <caption className="sr-only">System indicators: number of pathways with data in each pathway set, and projections</caption>
          <thead className={head}>
            <tr>
              <th scope="col" className="px-3 py-2 text-left">System indicator</th>
              <th scope="col" className="px-3 py-2 text-right">85–90 % set: pathways with data</th>
              <th scope="col" className="px-3 py-2 text-right">90–95 % set: pathways with data</th>
              <th scope="col" className="px-3 py-2 text-left" title={PROJECTIONS_NOTE}>Projections (WEM/WAM)</th>
            </tr>
          </thead>
          <tbody>
            {sys.map((d) => (
              <tr key={d.id} className="border-t border-grey-200 dark:border-[var(--mh-border)]">
                <th scope="row" className="px-3 py-1.5 text-left font-normal">{SYSTEM_BY_ID[d.system].name}</th>
                <td className="px-3 py-1.5 text-right font-mono tabular-nums">{new Set(d.scenarioPoints.filter((p) => p.set === 'g1').map((p) => p.id)).size}</td>
                <td className="px-3 py-1.5 text-right font-mono tabular-nums">{new Set(d.scenarioPoints.filter((p) => p.set === 'g2').map((p) => p.id)).size}</td>
                <td className="px-3 py-1.5">{d.projections.map((p) => p.id).join(', ') || 'none (not available on the new system boundaries)'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={`max-w-3xl text-[11.5px] ${muted}`}>{PROJECTIONS_NOTE}</p>
      <div className="relative overflow-x-auto rounded-lg border border-grey-200 dark:border-[var(--mh-border)]">
        <table className="w-full min-w-[560px] text-[12.5px]">
          <caption className="sr-only">Screening variables: number of pathways with data in each pathway set</caption>
          <thead className={head}>
            <tr>
              <th scope="col" className="px-3 py-2 text-left">Screening variable</th>
              <th scope="col" className="px-3 py-2 text-right">85–90 % set: pathways with data (of {c.nG1})</th>
              <th scope="col" className="px-3 py-2 text-right">90–95 % set: pathways with data (of {c.nG2})</th>
            </tr>
          </thead>
          <tbody>
            {c.rows.map((r) => (
              <tr key={r.role} className="border-t border-grey-200 dark:border-[var(--mh-border)]">
                <th scope="row" className="px-3 py-1.5 text-left font-normal">{r.meaning} <span className={`font-mono text-[11px] ${muted}`} title="Short name of the variable in the screening data">({r.role})</span></th>
                <td className="px-3 py-1.5 text-right font-mono tabular-nums">{r.g1}</td>
                <td className="px-3 py-1.5 text-right font-mono tabular-nums">{r.g2}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <details className="max-w-3xl">
        <summary className={summaryCls}>Technical note on how the pathways were counted</summary>
        <p className={`mt-1 text-[11.5px] leading-relaxed ${muted}`}>{c.note}</p>
      </details>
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
