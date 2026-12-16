/**
 * Indicator Database — main module M · 57 (route `/indicator-database`).
 *
 * One place for every progress indicator of the Secretariat: description,
 * source, time series, location in the assessment frameworks (system ›
 * goal / outcome / lever / enabling condition), benchmarks for 2030, 2040
 * and 2050 with their source, and WEM/WAM projections where they exist.
 * For each indicator the reader chooses the benchmarks, the reference period
 * and the method; the page shows charts in several configurations, the
 * historic change per year (unit, % and percentage points), the required
 * change towards each benchmark and the score (Advisory Board 2024, Table 1).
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

import { useCallback, useEffect, useMemo, useState } from 'react';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import ModeSwitcher from '@/components/ui/ModeSwitcher';
import { FilterPill } from '@/components/ui/FilterPill';
import { EmptyState, ErrorState, LoadingState, PartialState } from '@/components/ui/StateView';
import Skeleton from '@/components/ui/Skeleton';
import { codecs, useUrlState } from '@/lib/useUrlState';
import {
  GROUP_LABEL, KIND_LABEL, SYSTEMS, SYSTEM_BY_ID,
  type Benchmark, type DbIndicator, type IndicatorDatabaseFile, type SystemId,
} from '@/lib/indicator-database/types';
import {
  CATEGORIES, METHOD_LABEL, REQUIRED_LABEL, fmt, fmtSigned, historicRate, pctMeaningful, requiredChanges,
  type HistoricRate, type Method, type Required, type RequiredMode,
} from '@/lib/indicator-database/calc';
import { IndicatorChart, PALETTE, ScoreChip, Sparkline, SystemTile, type ChartMode } from './charts';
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
  proj: codecs.boolean(true),
  pts: codecs.boolean(true),
  rng: codecs.boolean(true),
  set: codecs.enum(['g1', 'g2'] as const, 'g1'),
  task: codecs.enum(['home', 'new', 'values', 'benchmark', 'review'] as const, 'home'),
  /** Show pending (not yet reviewed) team submissions, marked as such. */
  pend: codecs.boolean(true),
  /** Indicator preselected in the Contribute tasks. */
  cid: codecs.string(''),
};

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

// ── data hook ────────────────────────────────────────────────────────────

type Load = { state: 'loading' } | { state: 'error'; message: string } | { state: 'ready'; file: IndicatorDatabaseFile };

function useData(): [Load, () => void] {
  const [load, setLoad] = useState<Load>({ state: 'loading' });
  const [nonce, setNonce] = useState(0);
  useEffect(() => {
    let cancelled = false;
    setLoad({ state: 'loading' });
    (async () => {
      try {
        const res = await fetch(DATA_URL, { cache: 'no-store' });
        if (!res.ok) throw new Error(`The server answered ${res.status} for ${DATA_URL}.`);
        const file = (await res.json()) as IndicatorDatabaseFile;
        // A 200 with an empty or truncated body must not look like an empty database.
        if (!file?.indicators?.length) throw new Error('The indicator file loaded but holds no indicators — the build output is missing or truncated.');
        if (!cancelled) setLoad({ state: 'ready', file });
      } catch (e) {
        if (!cancelled) setLoad({ state: 'error', message: (e as Error).message });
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
            <ErrorState title="The indicator database could not be loaded" body={load.message} hint="Rebuild with: npx tsx scripts/indicator-database/build.ts" primaryAction={{ label: 'Retry', onClick: retry }} />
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
    <section className="mb-5">
      <div className="mb-2 text-[11px] uppercase tracking-[0.12em] text-tertiary dark:text-[var(--mh-muted)]">
        Main module · M · 57 · Indicator Database · six mitigation systems
      </div>
      <h1 className="text-2xl font-bold text-tertiary-dark dark:text-[var(--mh-fg)] sm:text-3xl">Indicator Database</h1>
      <p className="mt-2 max-w-3xl text-[13.5px] leading-relaxed text-tertiary dark:text-[var(--mh-muted)]">
        Every progress indicator in one place, with its description, source, time series, place in the assessment
        frameworks, benchmarks for 2030, 2040 and 2050 and, where they exist, WEM/WAM projections. Choose the benchmarks,
        the reference period and the method; the charts, the historic and required change and the score follow. The same
        database, with the same calculations, is available as an Excel workbook.
      </p>
      <div className="mt-4 rounded-lg border-2 border-accent-orange/60 bg-surface-orange p-4 dark:bg-[var(--mh-card)]">
        <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-tertiary-dark dark:text-[var(--mh-fg)]">
          AI-compiled — pending Secretariat verification · internal (system indicators carry embargoed pathway data)
        </p>
        <p className="mt-1.5 max-w-4xl text-[12.5px] leading-relaxed text-tertiary-dark dark:text-[var(--mh-fg)]">
          Indicator series and descriptions are those of the Policy Gap 2.0 indicator database. Benchmarks come from the
          2024 report&apos;s underlying data (mapped series by series, with every exclusion recorded) and, for the seven system
          indicators, from the two pathway sets of the November 2026 screening. The scoring follows the Advisory Board&apos;s
          2024 method; with the default settings it reproduces the sector deck. Scores are an aid to judgement, not a
          finding: they have not yet been fact-checked.
        </p>
      </div>
    </section>
  );
}

function SourcesPanel() {
  return (
    <section className="mt-10 rounded-lg border border-grey-200 bg-grey-50 p-4 dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]">
      <h2 className="text-[13px] font-bold uppercase tracking-[0.08em] text-tertiary-dark dark:text-[var(--mh-fg)]">Caveats &amp; sources</h2>
      <ul className="mt-2 space-y-1 text-[12px] text-tertiary dark:text-[var(--mh-muted)]">
        <li>Score = required pace / historic pace (Advisory Board 2024, Table 1): ≤ 1 on track, 1–1.5 almost on track, 1.5–2 somewhat off track, ≥ 2 considerably off track; history moving away from the benchmark = wrong direction; a benchmark already met counts as on track. A later benchmark cannot score better than the first one.</li>
        <li>% per year = pace divided by the value at the start of the reference period, for the historic and the required pace alike, so the two compare directly (as on the sector deck). Compound growth replaces the historic % when chosen. Percentage points are shown for indicators measured in %.</li>
        <li>System indicators use the new system boundaries of the industry report (chapter 1); the 2024 report indicators use CRF sectors. WEM/WAM exist only for energy supply, built environment and mobility on the new boundaries, and for total GHG (O1) as drawn in the 2024 report.</li>
        <li>Benchmarks from the 2024 report are put on the stored unit by a factor checked against the stored series (×100 for shares). Series of the 2024 data file that were not used, and why, are listed in scripts/indicator-database/report-benchmarks.json.</li>
        <li>Rebuild: <code className="font-mono">npx tsx scripts/indicator-database/build.ts</code>, then <code className="font-mono">python3 scripts/indicator-database/check_xlsx.py</code> (Excel ↔ web parity).</li>
      </ul>
      <ul className="mt-3 space-y-1 text-[12px]">
        {SOURCES.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noreferrer" className="mh-focus text-primary hover:underline dark:text-[#74CBC8]">{s.label} ↗</a>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ── explorer ─────────────────────────────────────────────────────────────

type U = ReturnType<typeof useUrlState<typeof SCHEMA>>[0];
type SetU = ReturnType<typeof useUrlState<typeof SCHEMA>>[1];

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
  const open = (id: string) => setU({ view: 'analyse', id, bm: ['default'], from: 0, to: 0 });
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

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Stat value={stats.n} label="indicators" />
        <Stat value={stats.withBm} label="with benchmarks" />
        <Stat value={stats.inFw} label="placed in a framework" />
        <Stat value={stats.ww} label="with WEM/WAM" />
        <Stat value={stats.points.toLocaleString('en-GB')} label="data points" />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" data-guide="add-button" onClick={() => setU({ view: 'contribute', task: 'new', cid: '' })} className="mh-focus inline-flex items-center gap-2 rounded-md bg-secondary px-4 py-2 text-[14px] font-bold text-white shadow-sm hover:opacity-90">
          <span aria-hidden="true" className="text-[18px] leading-none">+</span> Add an indicator
        </button>
        <button type="button" onClick={() => setU({ view: 'contribute', task: 'home' })} className="mh-focus inline-flex items-center gap-2 rounded-md border border-secondary px-3 py-2 text-[13px] font-semibold text-secondary hover:bg-secondary/5">
          Update values or benchmarks
        </button>
        <a href={XLSX_URL} title={XLSX_TITLE} className="mh-focus inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-[13px] font-semibold text-white hover:opacity-90">
          Download Excel — Indicator database {file.version}
        </a>
        <span className="text-[12px] text-tertiary dark:text-[var(--mh-muted)]">
          Built {file.built} · the Excel file holds the built data only, not team submissions
        </span>
      </div>
      {(nPending > 0 || nPublished > 0) && (
        <div className="mt-3 flex flex-wrap items-center gap-3 rounded-md border border-[#E5B567] bg-[#FFF8EC] px-3 py-2 text-[12.5px] text-[#6B4500] dark:bg-transparent dark:text-[#F0C27A]">
          <span>
            Includes {nPublished} published team change{nPublished === 1 ? '' : 's'}
            {u.pend && nPending > 0 ? ` and ${nPending} pending one${nPending === 1 ? '' : 's'} (marked “Pending review”, not yet checked)` : ''}.
          </span>
          {nPending > 0 && (
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={u.pend} onChange={(e) => setU({ pend: e.target.checked })} /> show pending changes
            </label>
          )}
          <button type="button" className="mh-focus font-semibold underline" onClick={() => setU({ view: 'contribute', task: 'review' })}>Review</button>
        </div>
      )}
      {/* Six modes do not fit on a phone: the strip scrolls sideways instead of widening the page. */}
      <div className="-mx-1 mt-4 overflow-x-auto px-1 py-1">
        <ModeSwitcher
          ariaLabel="What do you want to do?"
          value={u.view as View}
          onChange={(v) => setU({ view: v })}
          modes={[
            { id: 'find', label: 'Find an indicator', subtitle: 'Search and filter all indicators' },
            { id: 'analyse', label: 'Analyse an indicator', subtitle: 'Benchmarks, period, method, charts' },
            { id: 'overview', label: 'See progress by system', subtitle: 'The six systems at a glance' },
            { id: 'compare', label: 'Compare indicators', subtitle: 'Compact scoreboard' },
            { id: 'scenarios', label: 'Check scenario coverage', subtitle: 'What the pathways report' },
            { id: 'contribute', label: 'Add or update data', subtitle: 'Paste from Excel into a table, check, submit' },
          ]}
        />
      </div>
      <div className="mt-5">
        {u.view === 'find' && <FindView file={file} u={u} setU={setU} defaults={defaults} open={open} />}
        {u.view === 'analyse' && (byId.get(u.id) ? <AnalyseView file={file} ind={byId.get(u.id)!} u={u} setU={setU} team={team} /> : (
          <EmptyState title="Unknown indicator" body={`No indicator with the id "${u.id}".`} primaryAction={{ label: 'Find an indicator', onClick: () => setU({ view: 'find' }) }} />
        ))}
        {u.view === 'overview' && <OverviewView file={file} u={u} setU={setU} />}
        {u.view === 'compare' && <CompareView file={file} defaults={defaults} open={open} u={u} setU={setU} />}
        {u.view === 'scenarios' && <ScenarioView file={file} />}
        {u.view === 'contribute' && (
          <ContributeView file={file} subs={subs} task={u.task as Task} setTask={(t) => setU({ task: t, cid: '' })} focusId={u.cid} openIndicator={open} />
        )}
      </div>
    </>
  );
}

function Stat({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="rounded-md border border-grey-200 bg-grey-50 px-3 py-2 dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]">
      <b className="block font-mono text-[20px] font-bold tabular-nums text-tertiary-dark dark:text-[var(--mh-fg)]">{value}</b>
      <span className="text-[11.5px] text-tertiary dark:text-[var(--mh-muted)]">{label}</span>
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

/** The scores of the first scored benchmark per year (2030, 2040, 2050). */
function yearScores(a: Analysis | undefined) {
  const out = new Map<number, Required>();
  for (const r of a?.req ?? []) {
    const y = r.benchmark.year <= 2030 ? 2030 : r.benchmark.year <= 2040 ? 2040 : 2050;
    if (!out.has(y)) out.set(y, r);
  }
  return out;
}

/** Rate for compact cells: pp for shares, % of the starting value otherwise, n/m when the base is too small. */
function rateText(d: DbIndicator, a: Analysis, pct: number | null, abs: number | null): string {
  if (abs == null) return '–';
  if (d.isShare) return `${fmtSigned(abs)} pp`;
  return pctMeaningful(a.hist, d.series[d.series.length - 1]?.value) ? `${fmtSigned(pct)} %` : 'n/m';
}

// ── Find ─────────────────────────────────────────────────────────────────

function FindView({ file, u, setU, defaults, open }: { file: IndicatorDatabaseFile; u: U; setU: SetU; defaults: Map<string, Analysis>; open: (id: string) => void }) {
  const q = u.q.trim().toLowerCase();
  const base = file.indicators.filter((d) => (!u.bmOnly || d.benchmarks.length) && (!q || `${d.code ?? ''} ${d.name} ${d.description} ${d.source} ${d.locations.map((l) => l.node).join(' ')}`.toLowerCase().includes(q)));
  const counts = new Map<string, number>();
  for (const d of base) counts.set(d.system, (counts.get(d.system) ?? 0) + 1);
  const rows = base.filter((d) => u.sys === 'all' || d.system === u.sys);
  return (
    <section aria-label="Find an indicator">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex min-w-[260px] flex-1 items-center gap-2">
            <span className="sr-only">Search</span>
            <input
              type="search"
              value={u.q}
              onChange={(e) => setU({ q: e.target.value })}
              placeholder="Search name, code, description, source or framework card…"
              className="mh-focus w-full rounded-md border border-grey-200 px-3 py-2 text-[13px] dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]"
            />
          </label>
          <label className="flex items-center gap-2 text-[12.5px] text-tertiary-dark dark:text-[var(--mh-fg)]">
            <input type="checkbox" checked={u.bmOnly} onChange={(e) => setU({ bmOnly: e.target.checked })} className="mh-focus" />
            Only indicators with benchmarks
          </label>
        </div>
        <SystemPills u={u} setU={setU} counts={counts} />
      </div>
      {rows.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            title="No indicator matches"
            body="Clear the search or choose another system. If the indicator is not in the database yet, you can add it."
            primaryAction={{ label: 'Clear filters', onClick: () => setU({ q: '', sys: 'all', bmOnly: false }) }}
            secondaryActions={[{ label: '+ Add it as a new indicator', onClick: () => setU({ view: 'contribute', task: 'new', cid: '' }) }]}
          />
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-lg border border-grey-200 dark:border-[var(--mh-border)]">
          <table className="w-full min-w-[920px] text-left text-[12.5px]">
            <thead className="bg-grey-50 text-[11px] uppercase tracking-[0.06em] text-tertiary dark:bg-[var(--mh-card)] dark:text-[var(--mh-muted)]">
              <tr>
                <th className="px-3 py-2">Indicator</th>
                <th className="px-3 py-2">System</th>
                <th className="px-3 py-2">Series</th>
                <th className="px-3 py-2 text-right">Latest</th>
                <th className="px-3 py-2 text-right" title="% per year of the value at the start of the period; pp per year for indicators in %">Historic pace</th>
                <th className="px-3 py-2">2030</th>
                <th className="px-3 py-2">2040</th>
                <th className="px-3 py-2">2050</th>
                <th className="px-3 py-2">WEM/WAM</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => {
                const a = defaults.get(d.id);
                const last = d.series[d.series.length - 1];
                const ys = yearScores(a);
                return (
                  <tr key={d.id} className="border-t border-grey-200 hover:bg-grey-50 dark:border-[var(--mh-border)] dark:hover:bg-[var(--mh-card)]">
                    <td className="px-3 py-2">
                      <button type="button" onClick={() => open(d.id)} className="mh-focus text-left font-semibold text-primary hover:underline dark:text-[#74CBC8]">
                        {d.code ? <span className="mr-1.5 font-mono text-[11px] text-tertiary">{d.code}</span> : null}
                        {d.name}
                      </button>
                      <div className="text-[11px] text-tertiary dark:text-[var(--mh-muted)]">
                        {GROUP_LABEL[d.group] ?? d.group}
                        {d.provisional ? ' · provisional' : ''} · {d.benchmarks.length} benchmark{d.benchmarks.length === 1 ? '' : 's'}
                        {d.team && <span className="ml-1.5"><StatusBadge s={d.team.status} /></span>}
                      </div>
                    </td>
                    <td className="px-3 py-2 text-tertiary-dark dark:text-[var(--mh-fg)]">{SYSTEM_BY_ID[d.system].name}</td>
                    <td className="px-3 py-2"><Sparkline ind={d} /></td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">{last ? `${fmt(last.value)} (${last.year})` : '–'}<div className="text-[10.5px] text-tertiary">{d.unit}</div></td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">{a?.hist ? rateText(d, a, a.hist.pct, a.hist.abs) : '–'}</td>
                    {[2030, 2040, 2050].map((y) => {
                      const r = ys.get(y);
                      return <td key={y} className="px-3 py-2"><ScoreChip compact category={r?.category ?? null} title={r ? `${r.benchmark.label}: ${CATEGORIES[r.category].label}` : 'No benchmark selected for this year'}>{r ? CATEGORIES[r.category].label.split(' ')[0] : undefined}</ScoreChip></td>;
                    })}
                    <td className="px-3 py-2 text-[11.5px]">{d.projections.map((p) => p.id).join(', ') || '–'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-2 text-[11.5px] text-tertiary dark:text-[var(--mh-muted)]">
        Scores use each indicator&apos;s default benchmarks, the period from 2005 (or the first year) to the latest year and the method set in “Analyse”. {rows.length} of {file.indicators.length} indicators shown.
      </p>
    </section>
  );
}

// ── Analyse ──────────────────────────────────────────────────────────────

function AnalyseView({ file, ind, u, setU, team }: { file: IndicatorDatabaseFile; ind: DbIndicator; u: U; setU: SetU; team: Submission[] }) {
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

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
      <aside className="space-y-5 rounded-lg border border-grey-200 bg-white p-4 dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)] lg:sticky lg:top-[88px] lg:max-h-[calc(100vh-104px)] lg:overflow-y-auto" aria-label="Settings">
        <Field label="Indicator">
          <select value={ind.id} onChange={(e) => setU({ id: e.target.value, bm: ['default'], from: 0, to: 0 })} className="mh-focus w-full rounded-md border border-grey-200 px-2 py-1.5 text-[12.5px] dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]">
            {grouped.map((g) => (
              <optgroup key={g.s.id} label={g.s.name}>
                {g.items.map((d) => <option key={d.id} value={d.id}>{`${d.code ? d.code + ' · ' : ''}${d.name}${d.benchmarks.length ? '' : ' (no benchmark)'}`}</option>)}
              </optgroup>
            ))}
          </select>
        </Field>
        <Field label="Reference period" hint="The historic pace is measured over these years.">
          <div className="flex items-center gap-2">
            <YearSelect years={years} value={a.from} onChange={(v) => setU({ from: v })} label="First year" />
            <span className="text-tertiary">–</span>
            <YearSelect years={years} value={a.to} onChange={(v) => setU({ to: v })} label="Last year" />
          </div>
        </Field>
        <Field label="Method for the historic pace">
          <Radios name="method" value={u.method} options={(Object.keys(METHOD_LABEL) as Method[]).map((m) => [m, METHOD_LABEL[m]])} onChange={(v) => setU({ method: v as Method })} />
        </Field>
        <Field label="Required change measured" hint="Chained follows the Advisory Board 2024: latest value → first benchmark → next benchmark.">
          <Radios name="mode" value={u.mode} options={(Object.keys(REQUIRED_LABEL) as RequiredMode[]).map((m) => [m, REQUIRED_LABEL[m]])} onChange={(v) => setU({ mode: v as RequiredMode })} />
        </Field>
        <Field label={`Benchmarks (${a.selected.length} of ${ind.benchmarks.length} selected)`}>
          {ind.benchmarks.length === 0 ? (
            <p className="text-[12px] text-tertiary dark:text-[var(--mh-muted)]">No benchmark is recorded for this indicator yet. The historic change is still computed; a score needs a benchmark.</p>
          ) : (
            <div className="space-y-3">
              {[...byYear.entries()].map(([y, list]) => (
                <div key={y}>
                  <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-tertiary dark:text-[var(--mh-muted)]">{y}{y <= (last?.year ?? 0) ? ' (before the latest value: not scored)' : ''}</p>
                  {list.map((b) => (
                    <label key={b.id} className="mt-1 flex cursor-pointer items-start gap-2 text-[12px] leading-snug text-tertiary-dark dark:text-[var(--mh-fg)]">
                      <input type="checkbox" checked={selIds.has(b.id)} onChange={() => toggle(b.id)} className="mh-focus mt-0.5" />
                      <span>
                        <span className="font-semibold">{b.label}</span>{' '}
                        <span className="font-mono tabular-nums">{fmt(b.value, 2)}</span>
                        {b.low != null && <span className="font-mono text-[11px] text-tertiary"> ({fmt(b.low)}–{fmt(b.high)}, n = {b.n})</span>}
                        <span className="block text-[10.5px] text-tertiary dark:text-[var(--mh-muted)]">{KIND_LABEL[b.kind]}</span>
                      </span>
                    </label>
                  ))}
                </div>
              ))}
              <div className="flex gap-3 text-[12px]">
                <button type="button" className="mh-focus text-primary hover:underline dark:text-[#74CBC8]" onClick={() => setU({ bm: ['default'] })}>Defaults</button>
                <button type="button" className="mh-focus text-primary hover:underline dark:text-[#74CBC8]" onClick={() => setU({ bm: ind.benchmarks.map((b) => b.id) })}>All</button>
                <button type="button" className="mh-focus text-primary hover:underline dark:text-[#74CBC8]" onClick={() => setU({ bm: ['none'] })}>None</button>
              </div>
            </div>
          )}
        </Field>
      </aside>

      <div className="min-w-0 space-y-5">
        <header data-guide="analyse-head" className="rounded-lg border border-grey-200 p-4 dark:border-[var(--mh-border)]">
          <p className="text-[11px] uppercase tracking-[0.1em] text-tertiary dark:text-[var(--mh-muted)]">
            {SYSTEM_BY_ID[ind.system].name} · {GROUP_LABEL[ind.group] ?? ind.group}{ind.code ? ` · ${ind.code}` : ''}{ind.provisional ? ' · provisional series' : ''}
          </p>
          <h2 className="mt-1 text-xl font-bold text-tertiary-dark dark:text-[var(--mh-fg)]">{ind.name} {ind.team && <StatusBadge s={ind.team.status} />}</h2>
          <p className="mt-1 text-[12.5px] text-tertiary dark:text-[var(--mh-muted)]">
            Unit: {ind.unit} · {ind.direction === 'down' ? 'lower is better' : 'higher is better'} · {ind.series.length ? `${ind.series[0].year}–${last.year}, ${ind.series.length} values` : 'no historic series'}
          </p>
          {(() => {
            const tp = ind.series.filter((p) => p.team);
            const tb = ind.benchmarks.filter((b) => b.team);
            return tp.length || tb.length ? (
              <p className="mt-1 text-[12px] text-[#6B4500] dark:text-[#F0C27A]">
                Team additions: {tp.length ? `${tp.length} value${tp.length > 1 ? 's' : ''} (${tp.map((p) => p.year).join(', ')})` : ''}{tp.length && tb.length ? ' · ' : ''}{tb.length ? `${tb.length} benchmark${tb.length > 1 ? 's' : ''}` : ''}
                {[...tp.map((p) => p.team!), ...tb.map((b) => b.team!)].some((t) => t.status === 'pending') ? ' — some pending review' : ''}.
              </p>
            ) : null;
          })()}
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => setU({ view: 'contribute', task: 'values', cid: ind.id })} className="mh-focus rounded-md border border-secondary px-3 py-1.5 text-[12.5px] font-semibold text-secondary hover:bg-secondary/5">+ Add or update values</button>
            <button type="button" onClick={() => setU({ view: 'contribute', task: 'benchmark', cid: ind.id })} className="mh-focus rounded-md border border-secondary px-3 py-1.5 text-[12.5px] font-semibold text-secondary hover:bg-secondary/5">+ Add a benchmark</button>
          </div>
        </header>

        {!ind.series.length ? (
          <PartialState title="No historic series" summary="This indicator has benchmarks from the pathway sets but no inventory series (the inventory does not report this category). Historic change and scores cannot be formed." />
        ) : (
          <section data-guide="analyse-chart" className="rounded-lg border border-grey-200 p-4 dark:border-[var(--mh-border)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <ModeSwitcher
                size="compact"
                ariaLabel="Chart"
                value={u.chart as ChartMode}
                onChange={(v) => setU({ chart: v })}
                modes={[{ id: 'levels', label: 'Show levels' }, { id: 'index', label: 'Show as index' }, { id: 'change', label: 'Show change per year' }]}
              />
              <div className="flex flex-wrap gap-3 text-[12px] text-tertiary-dark dark:text-[var(--mh-fg)]">
                <Toggle on={u.pace} label="Historic pace continued" onChange={(v) => setU({ pace: v })} />
                {ind.projections.length > 0 && <Toggle on={u.proj} label="WEM/WAM" onChange={(v) => setU({ proj: v })} />}
                {ind.scenarioPoints.length > 0 && <Toggle on={u.pts} label="Pathway dots" onChange={(v) => setU({ pts: v })} />}
                {ind.benchmarks.some((b) => b.low != null) && <Toggle on={u.rng} label="Set ranges" onChange={(v) => setU({ rng: v })} />}
              </div>
            </div>
            <div className="mt-3">
              <IndicatorChart ind={ind} hist={a.hist} required={a.req} selected={a.selected} from={a.from} to={a.to} mode={u.chart as ChartMode}
                showPace={u.pace} showProjections={u.proj} showScenarios={u.pts} showRanges={u.rng} />
            </div>
            <ChartLegend ind={ind} u={u} />
          </section>
        )}

        {a.hist && (
          <section className="grid gap-4">
            <div className="rounded-lg border border-grey-200 p-4 dark:border-[var(--mh-border)]">
              <h3 className="text-[13px] font-bold text-tertiary-dark dark:text-[var(--mh-fg)]">Historic change {a.hist.fromYear}–{a.hist.toYear}</h3>
              <p className="text-[11px] text-tertiary dark:text-[var(--mh-muted)]">{METHOD_LABEL[a.hist.method]}, {a.hist.n} values</p>
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[12.5px]">
                <dt className="text-tertiary">{ind.isShare ? 'Percentage points per year' : `Per year (${ind.unit})`}</dt><dd className="text-right font-mono tabular-nums">{fmtSigned(a.hist.abs, 2)}</dd>
                <dt className="text-tertiary">{a.hist.method === 'cagr' ? 'Compound growth, % per year' : `% per year (of ${fmt(a.hist.base, 2)})`}</dt><dd className="text-right font-mono tabular-nums">{pctOk ? fmtSigned(a.hist.pct, 2) : 'n/m'}</dd>
                <dt className="text-tertiary">{a.hist.fromYear} → {a.hist.toYear}</dt><dd className="text-right font-mono tabular-nums">{fmt(a.hist.fromValue, 2)} → {fmt(a.hist.toValue, 2)}</dd>
              </dl>
              {a.hist.note && <p className="mt-2 text-[11.5px] text-accent-orange">{a.hist.note}</p>}
            </div>
            <div className="rounded-lg border border-grey-200 p-4 dark:border-[var(--mh-border)]">
              <h3 className="text-[13px] font-bold text-tertiary-dark dark:text-[var(--mh-fg)]">Required change towards the selected benchmarks</h3>
              {a.req.length === 0 ? (
                <p className="mt-2 text-[12px] text-tertiary dark:text-[var(--mh-muted)]">Select at least one benchmark after {last?.year} to see the required change and the score.</p>
              ) : (
                <div className="mt-2 overflow-x-auto">
                  <table className="w-full min-w-[560px] text-[12px]">
                    <thead className="text-[10.5px] uppercase tracking-[0.06em] text-tertiary">
                      <tr>
                        <th className="py-1 text-left">Benchmark</th>
                        <th className="py-1 text-right">From</th>
                        <th className="py-1 text-right">{ind.isShare ? 'pp/yr' : `${ind.unit}/yr`}</th>
                        <th className="py-1 text-right" title="% per year of the value at the start of the reference period">%/yr</th>
                        <th className="py-1 text-right">Ratio</th>
                        <th className="py-1 pl-2 text-left">Score</th>
                      </tr>
                    </thead>
                    <tbody>
                      {a.req.map((r) => (
                        <tr key={r.benchmark.id} className="border-t border-grey-200 dark:border-[var(--mh-border)]">
                          <td className="py-1.5 pr-2">{r.benchmark.label}<div className="font-mono text-[10.5px] text-tertiary">{fmt(r.benchmark.value, 2)}</div></td>
                          <td className="py-1.5 text-right font-mono tabular-nums">{r.fromYear}<div className="text-[10.5px] text-tertiary">{fmt(r.fromValue, 2)}</div></td>
                          <td className="py-1.5 text-right font-mono tabular-nums">{fmtSigned(r.abs, 2)}</td>
                          <td className="py-1.5 text-right font-mono tabular-nums">{pctOk ? fmtSigned(r.pct, 2) : 'n/m'}</td>
                          <td className="py-1.5 text-right font-mono tabular-nums">{r.ratio == null ? '–' : fmt(r.ratio, 2)}</td>
                          <td className="py-1.5 pl-2"><ScoreChip category={r.category} title={r.capped ? 'Raised to the category of the first benchmark (cap rule)' : undefined}>{CATEGORIES[r.category].label}{r.capped ? ' *' : ''}</ScoreChip></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {!pctOk && <p className="mt-1 text-[11px] text-tertiary">n/m: the value at the start of the period ({fmt(a.hist.base, 2)}) is too small against the latest value for a % rate to mean anything; read the {ind.isShare ? 'pp' : 'unit'} column.</p>}
                  {a.req.some((r) => r.capped) && <p className="mt-1 text-[11px] text-tertiary">* Raised to the category of the first benchmark: a later benchmark cannot score better.</p>}
                  <p className="mt-2 text-[11px] text-tertiary dark:text-[var(--mh-muted)]">
                    Historic pace continued: {a.req.map((r) => `${r.benchmark.year} ${fmt(r.projected)} (gap ${fmtSigned(r.gap)})`).filter((v, i, arr) => arr.indexOf(v) === i).join(' · ')}
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-grey-200 p-4 text-[12.5px] dark:border-[var(--mh-border)]">
            <h3 className="text-[13px] font-bold text-tertiary-dark dark:text-[var(--mh-fg)]">Description and source</h3>
            <p className="mt-1 leading-relaxed text-tertiary-dark dark:text-[var(--mh-fg)]">{ind.description}</p>
            {ind.storyline && <p className="mt-2 leading-relaxed text-tertiary dark:text-[var(--mh-muted)]">{ind.storyline}</p>}
            <p className="mt-2 text-tertiary">Source: {ind.sourceUrl ? <a className="mh-focus text-primary hover:underline dark:text-[#74CBC8]" href={ind.sourceUrl} target="_blank" rel="noreferrer">{ind.source} ↗</a> : ind.source}</p>
            {ind.duplicateOf && <p className="mt-1 text-tertiary">Same concept as <button type="button" className="mh-focus text-primary hover:underline" onClick={() => setU({ id: ind.duplicateOf!, bm: ['default'], from: 0, to: 0 })}>{ind.duplicateOf}</button>.</p>}
          </div>
          <div className="rounded-lg border border-grey-200 p-4 text-[12.5px] dark:border-[var(--mh-border)]">
            <h3 className="text-[13px] font-bold text-tertiary-dark dark:text-[var(--mh-fg)]">Location in the assessment frameworks</h3>
            {ind.locations.length === 0 ? (
              <p className="mt-1 text-tertiary">Not placed on a framework chip. System assigned from the indicator&apos;s data category.</p>
            ) : (
              <ul className="mt-1 space-y-1.5">
                {ind.locations.map((l, i) => (
                  <li key={i} className="leading-snug">
                    <span className="font-semibold">{SYSTEM_BY_ID[l.system].name}</span> › <span className="uppercase text-[10.5px] tracking-[0.06em] text-tertiary">{l.layer}</span> › {l.node}
                    {l.chip && <span className="text-tertiary"> › {l.chip}</span>}
                    <span className="block text-[10.5px] text-tertiary">{l.board} · {l.figure}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {(a.selected.length > 0 || ind.projections.length > 0) && (
          <section className="rounded-lg border border-grey-200 p-4 text-[12px] dark:border-[var(--mh-border)]">
            <h3 className="text-[13px] font-bold text-tertiary-dark dark:text-[var(--mh-fg)]">Where the benchmarks and projections come from</h3>
            <ul className="mt-2 space-y-2">
              {a.selected.map((b) => (
                <li key={b.id}>
                  <span className="font-semibold">{b.label}</span> — {b.description}{' '}
                  <span className="text-tertiary">Source: {b.sourceUrl ? <a className="mh-focus text-primary hover:underline dark:text-[#74CBC8]" href={b.sourceUrl} target="_blank" rel="noreferrer">{b.source} ↗</a> : b.source}</span>
                </li>
              ))}
              {ind.projections.map((p) => (
                <li key={p.id}>
                  <span className="font-semibold">{p.label}</span> — {p.points.map((q) => `${q.year}: ${fmt(q.value)}`).join(' · ')}. {p.note} <span className="text-tertiary">Source: {p.source}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => downloadCsv(ind, a, u)} className="mh-focus rounded-md border border-grey-200 px-3 py-2 text-[12.5px] font-semibold text-tertiary-dark hover:border-primary dark:border-[var(--mh-border)] dark:text-[var(--mh-fg)]">
            Download this indicator (CSV)
          </button>
          <a href={XLSX_URL} title={XLSX_TITLE} className="mh-focus rounded-md border border-grey-200 px-3 py-2 text-[12.5px] font-semibold text-tertiary-dark hover:border-primary dark:border-[var(--mh-border)] dark:text-[var(--mh-fg)]">
            Open the Excel version
          </a>
        </div>
        <TeamHistory list={team} id={ind.id} />
      </div>
    </div>
  );
}

function ChartLegend({ ind, u }: { ind: DbIndicator; u: U }) {
  const item = (swatch: React.ReactNode, label: string) => (
    <span className="inline-flex items-center gap-1.5">{swatch}{label}</span>
  );
  const line = (c: string, dash?: string) => <svg width="22" height="8" aria-hidden="true"><line x1="0" x2="22" y1="4" y2="4" stroke={c} strokeWidth="2" strokeDasharray={dash} /></svg>;
  return (
    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-tertiary dark:text-[var(--mh-muted)]">
      {item(line(PALETTE.series), 'Historic series (open dots: added after the 2024 report)')}
      {u.chart !== 'change' && item(<span className="inline-block h-2.5 w-4" style={{ background: PALETTE.period }} />, 'Reference period')}
      {u.pace && item(line(PALETTE.pace, '5 3'), 'Historic pace continued')}
      {u.chart !== 'change' && item(<svg width="12" height="12" aria-hidden="true"><path d="M6,0L12,6L6,12L0,6Z" fill={CATEGORIES[1].colour} /></svg>, 'Benchmark, coloured by score (white = not scored)')}
      {u.pts && ind.scenarioPoints.length > 0 && item(<svg width="20" height="8" aria-hidden="true"><circle cx="5" cy="4" r="3" fill={PALETTE.g1} /><circle cx="15" cy="4" r="3" fill={PALETTE.g2} /></svg>, 'Pathways: 85–90 % set (teal), 90–95 % set (green); hollow = with tolerance')}
      {u.proj && ind.projections.length > 0 && item(<>{line(PALETTE.wem, '6 3')}{line(PALETTE.wam, '2 3')}</>, 'WEM / WAM')}
    </div>
  );
}

function downloadCsv(ind: DbIndicator, a: Analysis, u: U) {
  const esc = (v: unknown) => {
    const s = v == null ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows: unknown[][] = [
    ['Indicator database — export (AI-compiled — pending Secretariat verification)'],
    ['Indicator', ind.name], ['Id', ind.id], ['Unit', ind.unit], ['System', SYSTEM_BY_ID[ind.system].name], ['Source', ind.source, ind.sourceUrl],
    ['Reference period', `${a.from}–${a.to}`], ['Method', METHOD_LABEL[u.method as Method]], ['Required change', REQUIRED_LABEL[u.mode as RequiredMode]],
    [],
    ['Year', 'Value', 'Flag'], ...ind.series.map((p) => [p.year, p.value, p.flag ?? '']),
    [],
    ['Historic change per year (unit)', a.hist?.abs], ['Historic change per year (%)', a.hist?.pct], ['Historic change per year (pp)', a.hist?.pp ?? ''],
    [],
    ['Benchmark', 'Kind', 'Year', 'Value', 'Low', 'High', 'From year', 'From value', 'Required per year (unit)', 'Required per year (%)', 'Required per year (pp)', 'Ratio', 'Score', 'Historic pace reaches', 'Gap', 'Source'],
    ...a.req.map((r) => [r.benchmark.label, KIND_LABEL[r.benchmark.kind], r.benchmark.year, r.benchmark.value, r.benchmark.low ?? '', r.benchmark.high ?? '', r.fromYear, r.fromValue, r.abs, r.pct, r.pp ?? '', r.ratio ?? '', CATEGORIES[r.category].label, r.projected, r.gap, r.benchmark.source]),
  ];
  const blob = new Blob([rows.map((r) => r.map(esc).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${ind.id}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

// ── Overview ─────────────────────────────────────────────────────────────

function OverviewView({ file, u, setU }: { file: IndicatorDatabaseFile; u: U; setU: SetU }) {
  const set = u.set as 'g1' | 'g2';
  const tiles = SYSTEMS.filter((s) => s.core).map((s) => file.indicators.find((d) => d.group === 'system' && d.system === s.id)).filter(Boolean) as DbIndicator[];
  return (
    <section aria-label="Progress by system">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-3xl text-[12.5px] text-tertiary dark:text-[var(--mh-muted)]">
          Net emissions of the six systems on the new boundaries: the inventory, its pace continued, and the median of the
          chosen pathway set with its range in 2030, 2040 and 2050. Dots carry the score of the leg that ends there.
        </p>
        <ModeSwitcher size="compact" ariaLabel="Benchmark set" value={set} onChange={(v) => setU({ set: v })}
          modes={[{ id: 'g1', label: 'Benchmark: 85–90 % set' }, { id: 'g2', label: 'Benchmark: 90–95 % set' }]} />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((d) => {
          const bm = d.benchmarks.filter((b) => b.id.startsWith(`${set}-median-`)).map((b) => b.id);
          const a = analyse(d, { method: u.method as Method, mode: u.mode as RequiredMode, bm });
          const r30 = a.req.find((r) => r.benchmark.year === 2030);
          return (
            <button key={d.id} type="button" onClick={() => setU({ view: 'analyse', id: d.id, bm, from: 0, to: 0, pts: true })} className="mh-focus rounded-lg border border-grey-200 p-3 text-left hover:border-primary dark:border-[var(--mh-border)]">
              <p className="text-[13.5px] font-bold text-tertiary-dark dark:text-[var(--mh-fg)]">{SYSTEM_BY_ID[d.system].name}</p>
              <p className="font-mono text-[11.5px] tabular-nums text-tertiary dark:text-[var(--mh-muted)]">
                achieved {fmtSigned(a.hist?.pct)} %/yr · needed {fmtSigned(r30?.pct)} %/yr to 2030
              </p>
              <SystemTile ind={d} hist={a.hist} required={a.req} set={set} />
              <div className="mt-1 flex flex-wrap gap-1.5">
                {a.req.map((r) => <ScoreChip key={r.benchmark.id} compact category={r.category}>{`${r.benchmark.year}: ${CATEGORIES[r.category].label}`}</ScoreChip>)}
              </div>
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
        {CATEGORIES.map((c) => <ScoreChip key={c.id} compact category={c.id} />)}
      </div>
      <p className="mt-2 text-[11.5px] text-tertiary dark:text-[var(--mh-muted)]">
        Pace achieved: {u.method === 'endpoints' ? '2005–2024 end points' : METHOD_LABEL[u.method as Method]} (change the method under “Analyse”). Pace needed: chained from 2024 to the median in 2030, then median to median. With the 85–90 % set and end points this is the sector deck&apos;s opening slide.
      </p>
    </section>
  );
}

// ── Compare ──────────────────────────────────────────────────────────────

function CompareView({ file, defaults, open, u, setU }: { file: IndicatorDatabaseFile; defaults: Map<string, Analysis>; open: (id: string) => void; u: U; setU: SetU }) {
  const list = file.indicators.filter((d) => (defaults.get(d.id)?.req.length ?? 0) > 0);
  const counts = new Map<string, number>();
  for (const d of list) counts.set(d.system, (counts.get(d.system) ?? 0) + 1);
  const groups = SYSTEMS.filter((s) => u.sys === 'all' || s.id === u.sys).map((s) => ({ s, items: list.filter((d) => d.system === s.id) })).filter((g) => g.items.length);
  return (
    <section aria-label="Compare indicators">
      <p className="mb-3 max-w-3xl text-[12.5px] text-tertiary dark:text-[var(--mh-muted)]">
        A compact view of every indicator with a benchmark: the pace achieved and, for 2030, 2040 and 2050, the pace needed
        in a cell coloured by the score — % per year of the starting value, or percentage points per year (pp) for
        indicators measured in %; n/m where the starting value is too small for a % to mean anything. Default benchmarks; method and chaining as set under “Analyse”.
      </p>
      <SystemPills u={u} setU={setU} counts={counts} />
      {groups.length === 0 ? (
        <div className="mt-4"><EmptyState title="No scored indicator in this system" body="Choose another system." /></div>
      ) : (
        <div className="mt-4 space-y-5">
          {groups.map(({ s, items }) => (
            <div key={s.id}>
              <h3 className="mb-1 text-[12px] font-bold uppercase tracking-[0.08em]" style={{ color: s.colour }}>{s.name}</h3>
              <div className="overflow-x-auto rounded-lg border border-grey-200 dark:border-[var(--mh-border)]">
                <table className="w-full min-w-[760px] text-[12px]">
                  <thead className="bg-grey-50 text-[10.5px] uppercase tracking-[0.06em] text-tertiary dark:bg-[var(--mh-card)]">
                    <tr>
                      <th className="px-3 py-1.5 text-left">Indicator</th>
                      <th className="px-3 py-1.5 text-left">Trend</th>
                      <th className="px-3 py-1.5 text-right" title="% per year of the 2005 (or first) value; pp per year for indicators in %">Achieved</th>
                      <th className="px-3 py-1.5 text-center">Needed to 2030</th>
                      <th className="px-3 py-1.5 text-center">2040</th>
                      <th className="px-3 py-1.5 text-center">2050</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((d) => {
                      const a = defaults.get(d.id)!;
                      const ys = yearScores(a);
                      return (
                        <tr key={d.id} className="border-t border-grey-200 dark:border-[var(--mh-border)]">
                          <td className="px-3 py-1.5">
                            <button type="button" onClick={() => open(d.id)} className="mh-focus text-left text-primary hover:underline dark:text-[#74CBC8]">
                              {d.code ? <span className="mr-1 font-mono text-[10.5px] text-tertiary">{d.code}</span> : null}{d.name}
                            </button>
                          </td>
                          <td className="px-3 py-1.5"><Sparkline ind={d} width={70} height={18} /></td>
                          <td className="px-3 py-1.5 text-right font-mono tabular-nums">{rateText(d, a, a.hist?.pct ?? null, a.hist?.abs ?? null)}</td>
                          {[2030, 2040, 2050].map((y) => {
                            const r = ys.get(y);
                            return (
                              <td key={y} className="px-3 py-1.5 text-center">
                                <ScoreChip compact category={r?.category ?? null} title={r ? `${r.benchmark.label} (${fmt(r.benchmark.value, 2)} ${d.unit}): ${CATEGORIES[r.category].label}` : undefined}>
                                  {r ? rateText(d, a, r.pct, r.abs) : undefined}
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
      <div className="mt-3 flex flex-wrap gap-2">{CATEGORIES.map((c) => <ScoreChip key={c.id} compact category={c.id} />)}</div>
    </section>
  );
}

// ── Scenario coverage ────────────────────────────────────────────────────

function ScenarioView({ file }: { file: IndicatorDatabaseFile }) {
  const c = file.scenarioCoverage;
  const sys = file.indicators.filter((d) => d.group === 'system');
  return (
    <section aria-label="Scenario coverage" className="space-y-5">
      <div className="max-w-3xl text-[12.5px] leading-relaxed text-tertiary-dark dark:text-[var(--mh-fg)]">
        <p>
          The benchmarks of the system indicators reuse the pathway sample of the industry report: {file.sets.g1} and {file.sets.g2}.
          The open question is how far down these pathways can be read. Two layers are available today:
        </p>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li><b>System emissions</b> on the new boundaries for all seven systems (table below, n per year), from the full model output of each pathway.</li>
          <li><b>Screening variables</b> pulled for every pathway in the screening database (second table). Anything finer — sub-sector activity, technology stocks, shares — needs a new pull per variable and model, and its coverage will differ by model.</li>
        </ol>
      </div>
      <div className="overflow-x-auto rounded-lg border border-grey-200 dark:border-[var(--mh-border)]">
        <table className="w-full min-w-[560px] text-[12.5px]">
          <thead className="bg-grey-50 text-[10.5px] uppercase tracking-[0.06em] text-tertiary dark:bg-[var(--mh-card)]">
            <tr><th className="px-3 py-2 text-left">System indicator</th><th className="px-3 py-2 text-right">85–90 % set, n</th><th className="px-3 py-2 text-right">90–95 % set, n</th><th className="px-3 py-2 text-left">WEM/WAM</th></tr>
          </thead>
          <tbody>
            {sys.map((d) => (
              <tr key={d.id} className="border-t border-grey-200 dark:border-[var(--mh-border)]">
                <td className="px-3 py-1.5">{SYSTEM_BY_ID[d.system].name}</td>
                <td className="px-3 py-1.5 text-right font-mono tabular-nums">{new Set(d.scenarioPoints.filter((p) => p.set === 'g1').map((p) => p.id)).size}</td>
                <td className="px-3 py-1.5 text-right font-mono tabular-nums">{new Set(d.scenarioPoints.filter((p) => p.set === 'g2').map((p) => p.id)).size}</td>
                <td className="px-3 py-1.5">{d.projections.map((p) => p.id).join(', ') || 'not on this boundary'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="overflow-x-auto rounded-lg border border-grey-200 dark:border-[var(--mh-border)]">
        <table className="w-full min-w-[560px] text-[12.5px]">
          <thead className="bg-grey-50 text-[10.5px] uppercase tracking-[0.06em] text-tertiary dark:bg-[var(--mh-card)]">
            <tr><th className="px-3 py-2 text-left">Screening variable</th><th className="px-3 py-2 text-left">What it is</th><th className="px-3 py-2 text-right">85–90 % (n = {c.nG1})</th><th className="px-3 py-2 text-right">90–95 % (n = {c.nG2})</th></tr>
          </thead>
          <tbody>
            {c.rows.map((r) => (
              <tr key={r.role} className="border-t border-grey-200 dark:border-[var(--mh-border)]">
                <td className="px-3 py-1.5 font-mono">{r.role}</td>
                <td className="px-3 py-1.5">{r.meaning}</td>
                <td className="px-3 py-1.5 text-right font-mono tabular-nums">{r.g1}</td>
                <td className="px-3 py-1.5 text-right font-mono tabular-nums">{r.g2}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="max-w-3xl text-[11.5px] text-tertiary dark:text-[var(--mh-muted)]">{c.note}</p>
    </section>
  );
}

// ── small controls ───────────────────────────────────────────────────────

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.08em] text-tertiary-dark dark:text-[var(--mh-fg)]">{label}</p>
      {children}
      {hint && <p className="mt-1 text-[11px] text-tertiary dark:text-[var(--mh-muted)]">{hint}</p>}
    </div>
  );
}

function YearSelect({ years, value, onChange, label }: { years: number[]; value: number; onChange: (v: number) => void; label: string }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mh-focus rounded-md border border-grey-200 px-2 py-1 font-mono text-[12.5px] tabular-nums dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]">
      {(years.includes(value) ? years : [value, ...years].sort((a, b) => a - b)).map((y) => <option key={y} value={y}>{y}</option>)}
    </select>
  );
}

function Radios({ name, value, options, onChange }: { name: string; value: string; options: [string, string][]; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1">
      {options.map(([v, label]) => (
        <label key={v} className="flex cursor-pointer items-start gap-2 text-[12px] text-tertiary-dark dark:text-[var(--mh-fg)]">
          <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} className="mh-focus mt-0.5" />
          {label}
        </label>
      ))}
    </div>
  );
}

function Toggle({ on, label, onChange }: { on: boolean; label: string; onChange: (v: boolean) => void }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-1.5">
      <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} className="mh-focus" />
      {label}
    </label>
  );
}
