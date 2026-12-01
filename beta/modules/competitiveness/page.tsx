'use client';

/**
 * EU Competitiveness Dashboard (beta module M · 56).
 *
 * The question the page asks, in one line: according to the Commission's own
 * DG GROW and DG TRADE reporting, where is EU competitiveness weakest?
 * Six parallel research agents read the DG GROW Annual Single Market and
 * Competitiveness Report, the innovation, R&D and SME scoreboards, the strategic
 * dependencies and net-zero industry material, and DG TRADE's implementation
 * and enforcement reports and Chief Economist material. A seventh strand pulled
 * the headline series live from the Eurostat API as a primary-data backbone.
 *
 * Surfaces:
 *   1. WHERE THE PROBLEMS ARE — the pillar pressure table, which ranks the eleven
 *      pillars by a stated formula over the indicator statuses and the
 *      reports' own diagnoses.
 *   2. INDICATOR BOARD — every sourced indicator with the EU value, its
 *      same-source comparators and target, the trend, and a status computed
 *      by the deterministic rule in model.ts (never typed in by hand).
 *   3. WHAT THE REPORTS SAY — the diagnosed problems next to the diagnosed
 *      strengths for each pillar (the steel-man rule), with verbatim quotes
 *      where they were extracted and a climate-transition link.
 *   4. METHOD — status rules, the pressure formula, integrity checks and
 *      what could not be sourced.
 *
 * Epistemic status: AI-compiled 2026-12, pending Secretariat verification.
 * The records live in data.generated.ts, and model.ts holds the rules only.
 */

import { Suspense, useMemo } from 'react';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import { FilterPill } from '@/components/ui/FilterPill';
import { EmptyState, ErrorState } from '@/components/ui/StateView';
import Skeleton from '@/components/ui/Skeleton';
import { codecs, useUrlState } from '@/lib/useUrlState';
import {
  CONFIDENCE_META,
  Confidence,
  Dg,
  FLAT_TREND_PCT,
  Finding,
  GAP_THRESHOLD_PCT,
  Indicator,
  PILLARS,
  PILLAR_META,
  PRESSURE_FORMULA,
  Pillar,
  STATUS_META,
  Status,
  benchmarkOf,
  fmt,
  fmtSigned,
  gapToComparatorPct,
  gapToTargetPct,
  integrityErrors,
  rollup,
  statusOf,
  trendOf,
} from './model';
import { COMPILED, INDICATORS, NOT_FOUND, PROBLEMS, REPORTS, STRENGTHS } from './data.generated';

/* ------------------------------------------------------------- palette */
// Status palette, a validated four-set that has been checked for colour-vision
// deficiency on white. It is the same red/orange/green family as M · 54.
// Status is never carried by colour alone, because every badge also prints
// its label.
const STATUS_C: Record<Status, string> = {
  problem: '#B83230',
  watch: '#E0701A',
  strength: '#1F8F63',
  context: '#8A99A8',
};
// Series colours for the value bars: EU in primary blue and comparators in slate.
const SERIES_EU = '#004B7F';
const SERIES_EU_EARLIER = '#7FA5BF';
const SERIES_CMP = '#94A3B8';
// Breakdown rows (partner splits, other vintages) are lighter and are not benchmarks.
const SERIES_BREAKDOWN = '#CBD5E1';

const STATUSES: Status[] = ['problem', 'watch', 'strength', 'context'];
const DGS: Dg[] = ['GROW', 'TRADE', 'other'];
const DG_LABEL: Record<Dg, string> = { GROW: 'DG GROW', TRADE: 'DG TRADE', other: 'Other / Eurostat' };

const URL_SCHEMA = {
  pillar: codecs.enum(['all', ...PILLARS] as const, 'all'),
  status: codecs.enum(['all', ...STATUSES] as const, 'all'),
  dg: codecs.enum(['all', ...DGS] as const, 'all'),
};

const REPORT_BY_ID = new Map(REPORTS.map((r) => [r.id, r] as const));
const dgOf = (reportId: string): Dg => REPORT_BY_ID.get(reportId)?.dg ?? 'other';

/* ------------------------------------------------------------ UI bits */

function ConfBadge({ level }: { level: Confidence }) {
  const meta = CONFIDENCE_META[level];
  const cls =
    level === 'verified'
      ? 'bg-surface-teal text-tertiary-dark'
      : level === 'secondary'
        ? 'bg-surface-blue text-tertiary-dark'
        : 'bg-surface-orange text-tertiary-dark';
  return (
    <span
      className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${cls}`}
      title={`${meta.title} Compile-time flag, not a verification verdict.`}
    >
      {meta.label}
    </span>
  );
}

function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white"
      style={{ background: STATUS_C[status] }}
      title={STATUS_META[status].rule}
    >
      {STATUS_META[status].label}
    </span>
  );
}

function DgBadge({ dg }: { dg: Dg }) {
  return (
    <span className="inline-block rounded border border-grey-300 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-tertiary">
      {DG_LABEL[dg]}
    </span>
  );
}

function StatTile(props: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-lg border border-grey-200 bg-grey-50 p-4">
      <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-tertiary-light">{props.label}</p>
      <p className="mt-1 font-mono text-xl font-bold tabular-nums text-tertiary-dark">{props.value}</p>
      <p className="mt-1 text-[11.5px] leading-snug text-tertiary">{props.sub}</p>
    </div>
  );
}

function SectionHeading(props: { kicker: string; title: string; lede: string }) {
  return (
    <header className="mb-5">
      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-primary">{props.kicker}</p>
      <h2 className="mt-1 text-xl font-bold text-tertiary-dark">{props.title}</h2>
      <p className="mt-1.5 max-w-3xl text-[13px] leading-relaxed text-tertiary">{props.lede}</p>
    </header>
  );
}

const TREND_GLYPH = { improving: '▲ improving', flat: '■ flat', worsening: '▼ worsening', 'n/a': '— no earlier point' } as const;

/** Horizontal value bars: the EU and its same-source comparators and target on one shared scale. */
function ValueBars({ ind }: { ind: Indicator }) {
  const rows: { label: string; value: number; year: string; kind: 'eu' | 'earlier' | 'cmp' | 'breakdown' | 'target' }[] = [
    { label: 'EU', value: ind.eu.value, year: ind.eu.year, kind: 'eu' },
    ...(ind.euEarlier ? [{ label: 'EU', value: ind.euEarlier.value, year: ind.euEarlier.year, kind: 'earlier' as const }] : []),
    ...ind.comparators.map((c) => ({ label: c.label, value: c.value, year: c.year, kind: 'cmp' as const })),
    ...(ind.breakdown ?? []).map((c) => ({ label: c.label, value: c.value, year: c.year, kind: 'breakdown' as const })),
    ...(ind.target ? [{ label: 'Target', value: ind.target.value, year: ind.target.year, kind: 'target' as const }] : []),
  ];
  const max = Math.max(...rows.map((r) => Math.abs(r.value)), 1e-9);
  return (
    <div className="mt-3 space-y-1">
      {rows.map((r, i) => {
        const w = (Math.abs(r.value) / max) * 100;
        const fill = r.kind === 'eu' ? SERIES_EU : r.kind === 'earlier' ? SERIES_EU_EARLIER : r.kind === 'breakdown' ? SERIES_BREAKDOWN : SERIES_CMP;
        return (
          <div key={i} className="grid grid-cols-[88px_1fr_88px] items-center gap-2 text-[11px]">
            <span className="truncate text-tertiary" title={`${r.label} ${r.year}`}>
              {r.label} <span className="text-tertiary-light">{r.year}</span>
            </span>
            <span className="relative h-2.5 rounded-sm bg-grey-100">
              {r.kind === 'target' ? (
                <span className="absolute top-[-2px] h-[14px] w-[2px] bg-tertiary-dark" style={{ left: `calc(${w}% - 1px)` }} />
              ) : (
                <span className="absolute inset-y-0 left-0 rounded-sm" style={{ width: `${w}%`, background: fill }} />
              )}
            </span>
            <span className="text-right font-mono tabular-nums text-tertiary-dark">
              {fmt(r.value)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function IndicatorCard({ ind }: { ind: Indicator }) {
  const status = statusOf(ind);
  const trend = trendOf(ind);
  const gc = gapToComparatorPct(ind);
  const gt = gapToTargetPct(ind);
  return (
    <article className="flex flex-col rounded-lg border border-grey-200 bg-white p-4" style={{ borderTop: `3px solid ${STATUS_C[status]}` }}>
      <div className="flex flex-wrap items-center gap-1.5">
        <StatusBadge status={status} />
        <DgBadge dg={dgOf(ind.reportId)} />
        <ConfBadge level={ind.confidence} />
      </div>
      <h3 className="mt-2 text-[13.5px] font-semibold leading-snug text-tertiary-dark">{ind.name}</h3>
      <p className="text-[11px] text-tertiary-light">
        {ind.unit} · {ind.higherIsBetter ? 'higher is better' : 'lower is better'}
      </p>
      <ValueBars ind={ind} />
      <dl className="mt-3 grid grid-cols-3 gap-2 text-[11px]">
        <div>
          <dt className="text-tertiary-light">vs {benchmarkOf(ind)?.label ?? 'benchmark'}</dt>
          <dd className="font-mono tabular-nums text-tertiary-dark">{gc === null ? '—' : fmtSigned(gc)}</dd>
        </div>
        <div>
          <dt className="text-tertiary-light">vs target</dt>
          <dd className="font-mono tabular-nums text-tertiary-dark">{gt === null ? '—' : fmtSigned(gt)}</dd>
        </div>
        <div>
          <dt className="text-tertiary-light">EU trend</dt>
          <dd className="text-tertiary-dark">{TREND_GLYPH[trend]}</dd>
        </div>
      </dl>
      {ind.target ? <p className="mt-2 text-[11px] text-tertiary">Target: {ind.target.label}</p> : null}
      <p className="mt-2 text-[11.5px] leading-snug text-tertiary">{ind.note}</p>
      <p className="mt-auto pt-3 text-[11px] leading-snug text-tertiary-light">
        <a href={ind.source.url} target="_blank" rel="noreferrer" className="mh-focus font-medium text-primary underline decoration-grey-300 underline-offset-2 hover:decoration-primary">
          {ind.source.label} ↗
        </a>
        {ind.source.locator ? ` — ${ind.source.locator}` : ''}
      </p>
    </article>
  );
}

function FindingCard({ f, tone }: { f: Finding; tone: 'problem' | 'strength' }) {
  const rep = REPORT_BY_ID.get(f.reportId);
  return (
    <li className="rounded-md border border-grey-200 bg-white p-3" style={{ borderLeft: `3px solid ${STATUS_C[tone]}` }}>
      <div className="flex flex-wrap items-center gap-1.5">
        <DgBadge dg={dgOf(f.reportId)} />
        <ConfBadge level={f.confidence} />
      </div>
      <p className="mt-1.5 text-[13px] font-semibold text-tertiary-dark">{f.title}</p>
      <p className="mt-1 text-[12px] leading-snug text-tertiary">
        <span className="text-[10px] font-bold uppercase tracking-wide text-tertiary-light">Paraphrase · </span>
        {f.diagnosis}
      </p>
      {f.quote ? (
        <blockquote className="mt-2 border-l-2 border-grey-300 pl-2 text-[12px] italic leading-snug text-tertiary-dark">“{f.quote}”</blockquote>
      ) : null}
      {f.climateLink ? (
        <p className="mt-2 text-[11.5px] leading-snug text-secondary">
          <span className="font-bold">Climate link: </span>
          {f.climateLink}
        </p>
      ) : null}
      <p className="mt-2 text-[11px] text-tertiary-light">
        <a href={f.url} target="_blank" rel="noreferrer" className="mh-focus font-medium text-primary underline decoration-grey-300 underline-offset-2 hover:decoration-primary">
          {rep?.title ?? f.reportId} ↗
        </a>{' '}
        — {f.locator}
      </p>
    </li>
  );
}

/* ---------------------------------------------------------------- page */

function Dashboard() {
  const [{ pillar, status, dg }, setUrl, reset] = useUrlState(URL_SCHEMA);

  const errors = useMemo(() => integrityErrors(REPORTS, INDICATORS, PROBLEMS, STRENGTHS), []);
  const roll = useMemo(() => rollup(INDICATORS, PROBLEMS, STRENGTHS, REPORTS), []);
  const statusCount = useMemo(() => {
    const out: Record<Status, number> = { problem: 0, watch: 0, strength: 0, context: 0 };
    for (const i of INDICATORS) out[statusOf(i)] += 1;
    return out;
  }, []);
  const allRecords = [...INDICATORS.map((i) => i.confidence), ...PROBLEMS.map((p) => p.confidence), ...STRENGTHS.map((s) => s.confidence)];
  const verifiedShare = allRecords.length ? (allRecords.filter((c) => c === 'verified').length / allRecords.length) * 100 : 0;
  const bothDgs = roll.filter((r) => r.dgs.includes('GROW') && r.dgs.includes('TRADE'));

  const visibleIndicators = INDICATORS.filter(
    (i) =>
      (pillar === 'all' || i.pillar === pillar) &&
      (status === 'all' || statusOf(i) === status) &&
      (dg === 'all' || dgOf(i.reportId) === dg),
  ).sort((a, b) => STATUSES.indexOf(statusOf(a)) - STATUSES.indexOf(statusOf(b)));
  const inScope = (f: Finding) => (pillar === 'all' || f.pillar === pillar) && (dg === 'all' || dgOf(f.reportId) === dg);
  const findingPillars = (pillar === 'all' ? roll.map((r) => r.pillar) : [pillar as Pillar]).filter(
    (p) => PROBLEMS.some((f) => f.pillar === p && inScope(f)) || STRENGTHS.some((f) => f.pillar === p && inScope(f)),
  );
  const maxPressure = Math.max(...roll.map((r) => Math.abs(r.pressure)), 1);

  return (
    <>
      {/* ------------------------------------------------------------ hero */}
      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-primary">Beta module · M · 56 · DG GROW × DG TRADE evidence</p>
      <h1 className="mt-2 text-3xl font-bold text-tertiary-dark">EU Competitiveness Dashboard</h1>
      <p className="mt-3 max-w-3xl text-[14px] leading-relaxed text-tertiary">
        Where is EU competitiveness weakest, according to the Commission&apos;s own DG GROW and DG TRADE reporting? This dashboard brings the
        indicators from those reports together with live Eurostat series. A fixed rule scores each indicator against its same-source comparator
        or target, and the eleven pillars are ranked by where the problems concentrate. The reports&apos; own diagnoses sit next to the strengths
        they record.
      </p>
      <div className="mt-4 max-w-3xl rounded-md border-2 border-accent-orange/60 bg-surface-orange px-4 py-3 text-[12.5px] leading-relaxed text-tertiary-dark">
        <strong>AI-compiled — pending Secretariat verification.</strong> The records were compiled on {COMPILED} by parallel research agents that
        were told to fetch primary sources and to report &ldquo;not found&rdquo; rather than fill gaps. Every record carries a compile-time confidence
        flag. The statuses are computed by a stated rule, so they are not ESABCC assessments. This is not a Board position and must not be cited.
      </div>

      {errors.length > 0 ? (
        <div className="mt-6">
          <ErrorState title="Data integrity check failed" body={`${errors.length} record(s) break the cross-reference rules: ${errors.slice(0, 4).join('; ')}`} />
        </div>
      ) : null}

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatTile label="Indicators" value={String(INDICATORS.length)} sub={`from ${REPORTS.length} reports and datasets`} />
        <StatTile label="Flagged as problem" value={String(statusCount.problem)} sub={`plus ${statusCount.watch} on watch, ${statusCount.strength} strengths`} />
        <StatTile label="Report diagnoses" value={`${PROBLEMS.length} / ${STRENGTHS.length}`} sub="problems / strengths, as the reports state them" />
        <StatTile label="Source fetched" value={`${fmt(verifiedShare, 0)} %`} sub="of records read from the retrieved primary text" />
      </div>

      {/* ---------------------------------------------- where the problems are */}
      <section className="mt-12">
        <SectionHeading
          kicker="1 · Where the problems are"
          title="Pillar pressure ranking"
          lede={`The pillars are ordered by a stated pressure score: ${PRESSURE_FORMULA}. It is an ordering device, not an index of competitiveness. Select a row to filter the board below.`}
        />
        <div className="overflow-x-auto rounded-lg border border-grey-200">
          <table className="w-full min-w-[720px] text-[12.5px]">
            <thead className="bg-grey-50 text-left text-[11px] uppercase tracking-wide text-tertiary-light">
              <tr>
                <th className="px-3 py-2">Pillar</th>
                <th className="px-3 py-2">Pressure</th>
                {STATUSES.map((s) => (
                  <th key={s} className="px-2 py-2 text-center">{STATUS_META[s].label}</th>
                ))}
                <th className="px-2 py-2 text-center">Diagnosed problems</th>
                <th className="px-2 py-2 text-center">Diagnosed strengths</th>
                <th className="px-3 py-2">Flagged by</th>
              </tr>
            </thead>
            <tbody>
              {roll.map((r) => {
                const active = pillar === r.pillar;
                const w = (Math.abs(r.pressure) / maxPressure) * 100;
                return (
                  <tr
                    key={r.pillar}
                    className={`cursor-pointer border-t border-grey-200 hover:bg-grey-50 ${active ? 'bg-surface-blue' : ''}`}
                    onClick={() => setUrl({ pillar: active ? 'all' : r.pillar })}
                  >
                    <td className="px-3 py-2">
                      <button type="button" className="mh-focus text-left font-semibold text-tertiary-dark" aria-pressed={active}>
                        {PILLAR_META[r.pillar].label}
                      </button>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <span className="w-6 text-right font-mono tabular-nums">{r.pressure}</span>
                        <span className="relative h-2 w-28 rounded-sm bg-grey-100">
                          <span
                            className="absolute inset-y-0 left-0 rounded-sm"
                            style={{ width: `${w}%`, background: r.pressure > 0 ? STATUS_C.problem : STATUS_C.strength }}
                          />
                        </span>
                      </div>
                    </td>
                    {STATUSES.map((s) => (
                      <td key={s} className="px-2 py-2 text-center font-mono tabular-nums" style={{ color: r.byStatus[s] ? STATUS_C[s] : undefined }}>
                        {r.byStatus[s] || '·'}
                      </td>
                    ))}
                    <td className="px-2 py-2 text-center font-mono tabular-nums">{r.diagnosedProblems || '·'}</td>
                    <td className="px-2 py-2 text-center font-mono tabular-nums">{r.diagnosedStrengths || '·'}</td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap gap-1">
                        {r.dgs.map((d) => (
                          <DgBadge key={d} dg={d} />
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {bothDgs.length > 0 ? (
          <p className="mt-3 max-w-3xl text-[12.5px] leading-relaxed text-tertiary">
            <strong className="text-tertiary-dark">Where DG GROW and DG TRADE converge:</strong> both DGs&apos; reports diagnose problems in{' '}
            {bothDgs.map((r) => PILLAR_META[r.pillar].short.toLowerCase()).join(', ')}. Agreement between two DGs with different mandates is
            a stronger signal than either report alone.
          </p>
        ) : null}
      </section>

      {/* ---------------------------------------------------- filters */}
      <div className="mt-12 border-y border-grey-200 bg-white py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wide text-tertiary-light">Pillar</span>
          <FilterPill label="All" active={pillar === 'all'} onClick={() => setUrl({ pillar: 'all' })} />
          {PILLARS.map((p) => (
            <FilterPill
              key={p}
              label={PILLAR_META[p].short}
              active={pillar === p}
              count={INDICATORS.filter((i) => i.pillar === p).length}
              onClick={() => setUrl({ pillar: pillar === p ? 'all' : p })}
            />
          ))}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wide text-tertiary-light">Status</span>
          <FilterPill label="All" active={status === 'all'} onClick={() => setUrl({ status: 'all' })} />
          {STATUSES.map((s) => (
            <FilterPill key={s} label={STATUS_META[s].label} active={status === s} count={statusCount[s]} onClick={() => setUrl({ status: status === s ? 'all' : s })} />
          ))}
          <span className="ml-3 text-[11px] font-bold uppercase tracking-wide text-tertiary-light">Source</span>
          <FilterPill label="All" active={dg === 'all'} onClick={() => setUrl({ dg: 'all' })} />
          {DGS.map((d) => (
            <FilterPill key={d} label={DG_LABEL[d]} active={dg === d} onClick={() => setUrl({ dg: dg === d ? 'all' : d })} />
          ))}
          {(pillar !== 'all' || status !== 'all' || dg !== 'all') && (
            <button type="button" onClick={reset} className="mh-focus ml-2 text-[11.5px] font-semibold text-primary underline">
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* ------------------------------------------------- indicator board */}
      <section className="mt-8">
        <SectionHeading
          kicker="2 · Indicator board"
          title={pillar === 'all' ? 'Every sourced indicator' : PILLAR_META[pillar as Pillar].label}
          lede="Each card shows the EU value with its comparators and target from the same source and definition. Sources are never spliced. The status comes from the rule in section 4, and the earlier EU point gives the trend."
        />
        {visibleIndicators.length === 0 ? (
          <EmptyState title="No indicator matches these filters" body="Coverage gaps are recorded honestly rather than filled. Try another pillar or reset the filters." />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visibleIndicators.map((ind) => (
              <IndicatorCard key={ind.id} ind={ind} />
            ))}
          </div>
        )}
      </section>

      {/* -------------------------------------------- what the reports say */}
      <section className="mt-12">
        <SectionHeading
          kicker="3 · What the reports say"
          title="Diagnosed problems, with the strengths beside them"
          lede="Here the reports speak in their own terms. Diagnoses are labelled paraphrases, and quotes are verbatim extracts. Following the workspace's steel-man rule, the strengths the same reports record sit in the right-hand column of each pillar."
        />
        {findingPillars.length === 0 ? (
          <EmptyState title="No diagnoses in scope" body="No report diagnosis matches the current pillar and source filters." />
        ) : (
          <div className="space-y-8">
            {findingPillars.map((p) => {
              const probs = PROBLEMS.filter((f) => f.pillar === p && inScope(f));
              const strs = STRENGTHS.filter((f) => f.pillar === p && inScope(f));
              return (
                <div key={p}>
                  <h3 className="text-[15px] font-bold text-tertiary-dark">{PILLAR_META[p].label}</h3>
                  <div className="mt-2 grid gap-4 md:grid-cols-2">
                    <div>
                      <p className="mb-2 text-[11px] font-bold uppercase tracking-wide" style={{ color: STATUS_C.problem }}>
                        Problems ({probs.length})
                      </p>
                      {probs.length ? (
                        <ul className="space-y-2">{probs.map((f) => <FindingCard key={f.id} f={f} tone="problem" />)}</ul>
                      ) : (
                        <p className="text-[12px] text-tertiary-light">No problem diagnosed in the sourced reports for this pillar.</p>
                      )}
                    </div>
                    <div>
                      <p className="mb-2 text-[11px] font-bold uppercase tracking-wide" style={{ color: STATUS_C.strength }}>
                        Strengths ({strs.length})
                      </p>
                      {strs.length ? (
                        <ul className="space-y-2">{strs.map((f) => <FindingCard key={f.id} f={f} tone="strength" />)}</ul>
                      ) : (
                        <p className="text-[12px] text-tertiary-light">No strength recorded in the sourced reports for this pillar. Absence of a record is not evidence of absence.</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ------------------------------------------------------------ method */}
      <section className="mt-12">
        <SectionHeading kicker="4 · Method" title="How a status is computed" lede="The rules are deterministic and live in model.ts. The same numbers always give the same verdict, and nothing is set by hand." />
        <div className="grid gap-4 md:grid-cols-2">
          <ul className="space-y-2 text-[12.5px] leading-snug text-tertiary">
            {STATUSES.map((s) => (
              <li key={s} className="flex gap-2">
                <StatusBadge status={s} />
                <span>{STATUS_META[s].rule}</span>
              </li>
            ))}
          </ul>
          <div className="space-y-2 text-[12.5px] leading-relaxed text-tertiary">
            <p>
              <strong className="text-tertiary-dark">Gap</strong> is the EU value minus the benchmark, in % of the benchmark, with the sign set so
              that positive always means the EU is ahead. The benchmark is the United States where the source gives a US value, and otherwise the first listed comparator. Light-grey rows are partner breakdowns or other vintages and never enter the rule. The ±{GAP_THRESHOLD_PCT} % band applies to both the
              comparator gap and the target gap, and the worse of the two is used.
            </p>
            <p>
              <strong className="text-tertiary-dark">Trend</strong> compares the EU value with the earlier EU point from the same source. A change smaller
              than {FLAT_TREND_PCT} % counts as flat.
            </p>
            <p>
              <strong className="text-tertiary-dark">What this does not show:</strong> a gap to the US does not prove that the EU has a policy problem,
              because levels differ for structural reasons. One indicator per concept is a sample, not a census, and the pressure ranking depends on how many
              indicators each pillar happened to receive.
            </p>
          </div>
        </div>
        {NOT_FOUND.length > 0 ? (
          <details className="mt-6 rounded-md border border-grey-200 bg-grey-50 p-4">
            <summary className="mh-focus cursor-pointer text-[12.5px] font-semibold text-tertiary-dark">
              Looked for and not sourced ({NOT_FOUND.length}). These were dropped rather than guessed.
            </summary>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-[12px] text-tertiary">
              {NOT_FOUND.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </details>
        ) : null}
      </section>

      {/* -------------------------------------------------- caveats & sources */}
      <section className="mt-12 rounded-lg border border-grey-200 bg-grey-50 p-5">
        <h2 className="text-[15px] font-bold text-tertiary-dark">Caveats &amp; sources</h2>
        <p className="mt-2 max-w-3xl text-[12.5px] leading-relaxed text-tertiary">
          Snapshot compiled {COMPILED}. Report editions and Eurostat vintages move; the year on each point is the reference year of the figure, not
          the publication year. Indicators flagged &ldquo;via secondary&rdquo; or &ldquo;pending verification&rdquo; must be checked against the primary source before any use
          outside the hub. A separate fact-check pass (docs-internal) is required before this module is relied on.
        </p>
        <ul className="mt-3 grid gap-1.5 md:grid-cols-2">
          {REPORTS.map((r) => (
            <li key={r.id} className="text-[12px] leading-snug text-tertiary">
              <DgBadge dg={r.dg} />{' '}
              <a href={r.url} target="_blank" rel="noreferrer" className="mh-focus font-medium text-primary underline decoration-grey-300 underline-offset-2 hover:decoration-primary">
                {r.title} ({r.year}) ↗
              </a>
              {r.docRef ? <span className="text-tertiary-light"> — {r.docRef}</span> : null}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

export default function CompetitivenessPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 sm:py-8">
        <Suspense fallback={<Skeleton.Stack />}>
          <Dashboard />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
