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
  CLASH_META,
  Clash,
  ClashKind,
  Evidence,
  LEVER_LABEL,
  Solution,
  clashMatrix,
  integrityErrorsV2,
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
import { CLASHES, COMPILED_V2, SOLUTIONS } from './clashes.generated';
import { ALL_ESABCC_RECOMMENDATIONS } from '@/data/esabcc-recommendations';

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

const CLASH_KINDS: ClashKind[] = ['tension', 'mixed', 'alignment'];

const URL_SCHEMA = {
  pillar: codecs.enum(['all', ...PILLARS] as const, 'all'),
  status: codecs.enum(['all', ...STATUSES] as const, 'all'),
  dg: codecs.enum(['all', ...DGS] as const, 'all'),
  clash: codecs.enum(['all', ...CLASH_KINDS] as const, 'all'),
};

const REPORT_BY_ID = new Map(REPORTS.map((r) => [r.id, r] as const));
const dgOf = (reportId: string): Dg => REPORT_BY_ID.get(reportId)?.dg ?? 'other';

// Clash palette: tension shares the problem red, alignment the strength green,
// and mixed is violet, chosen to stay distinct from both under deuteranopia
// and protanopia. Every chip also prints its label.
const CLASH_C: Record<ClashKind, string> = { tension: '#B83230', mixed: '#7A4FB5', alignment: '#1F8F63' };

const REC_BY_ID = new Map(ALL_ESABCC_RECOMMENDATIONS.map((r) => [r.id, r] as const));
const COMP_TITLE = new Map<string, string>([
  ...PROBLEMS.map((p) => [p.id, p.title] as [string, string]),
  ...STRENGTHS.map((p) => [p.id, p.title] as [string, string]),
  ...INDICATORS.map((i) => [i.id, i.name] as [string, string]),
]);
const CLASH_BY_ID = new Map(CLASHES.map((c) => [c.id, c] as const));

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

function ClashChip({ kind }: { kind: ClashKind }) {
  return (
    <span
      className="inline-block rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white"
      style={{ background: CLASH_C[kind] }}
      title={CLASH_META[kind].title}
    >
      {CLASH_META[kind].label}
    </span>
  );
}

function EvidenceList({ items, label }: { items: Evidence[]; label: string }) {
  if (items.length === 0) return null;
  return (
    <details className="mt-2">
      <summary className="mh-focus cursor-pointer select-none text-[10.5px] font-bold uppercase tracking-wide text-primary">
        {label} ({items.length})
      </summary>
      <ul className="mt-1 space-y-1.5">
        {items.map((e, i) => (
          <li key={i} className="text-[12px] leading-snug text-tertiary">
            <ConfBadge level={e.confidence} /> {e.claim}
            {e.quote ? <span className="block border-l-2 border-grey-300 pl-2 italic text-tertiary-dark">“{e.quote}”</span> : null}
            <a href={e.source.url} target="_blank" rel="noreferrer" className="mh-focus ml-1 text-[11px] font-medium text-primary underline decoration-grey-300 underline-offset-2">
              {e.source.label} ↗
            </a>
            {e.source.locator ? <span className="text-[11px] text-tertiary-light"> — {e.source.locator}</span> : null}
          </li>
        ))}
      </ul>
    </details>
  );
}

function ClashCard({ c }: { c: Clash }) {
  return (
    <article id={`clash-${c.id}`} className="scroll-mt-20 rounded-lg border border-grey-200 bg-white p-4" style={{ borderLeft: `4px solid ${CLASH_C[c.kind]}` }}>
      <div className="flex flex-wrap items-center gap-1.5">
        <ClashChip kind={c.kind} />
        {c.pillars.map((p) => (
          <span key={p} className="rounded border border-grey-300 px-1.5 py-0.5 text-[10px] font-semibold text-tertiary">{PILLAR_META[p].short}</span>
        ))}
        <ConfBadge level={c.confidence} />
      </div>
      <h3 className="mt-2 text-[14px] font-semibold text-tertiary-dark">
        <a href={c.policy.url} target="_blank" rel="noreferrer" className="mh-focus hover:underline">{c.policy.name} ↗</a>
      </h3>
      <p className="text-[11px] text-tertiary-light">{c.policy.ref}</p>
      <p className="mt-2 text-[12.5px] leading-snug text-tertiary">{c.mechanism}</p>
      {c.quantified ? (
        <p className="mt-2 rounded bg-grey-50 px-2 py-1 text-[12px] text-tertiary-dark">
          <span className="font-semibold">{c.quantified.metric}:</span> <span className="font-mono tabular-nums">{c.quantified.value}</span>{' '}
          <a href={c.quantified.source.url} target="_blank" rel="noreferrer" className="mh-focus text-[11px] text-primary underline">{c.quantified.source.label} ↗</a>
        </p>
      ) : null}
      <EvidenceList items={c.evidence} label="Evidence" />
      <EvidenceList items={c.counterEvidence} label="Counter-evidence (steel-man)" />
      {c.competitivenessRefs.length > 0 ? (
        <p className="mt-2 text-[11px] leading-snug text-tertiary-light">
          Touches: {c.competitivenessRefs.map((r) => COMP_TITLE.get(r) ?? r).join(' · ')}
        </p>
      ) : null}
    </article>
  );
}

function SolutionCard({ s }: { s: Solution }) {
  return (
    <article className="rounded-lg border border-grey-200 bg-white p-4">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="rounded bg-primary px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">{LEVER_LABEL[s.lever]}</span>
        {s.pillars.map((p) => (
          <span key={p} className="rounded border border-grey-300 px-1.5 py-0.5 text-[10px] font-semibold text-tertiary">{PILLAR_META[p].short}</span>
        ))}
        <ConfBadge level={s.confidence} />
      </div>
      <h3 className="mt-2 text-[15px] font-bold text-tertiary-dark">{s.title}</h3>
      <p className="mt-1.5 text-[12.5px] leading-snug text-tertiary">
        <span className="text-[10px] font-bold uppercase tracking-wide text-accent-orange">AI-drafted recommendation · </span>
        {s.recommendation}
      </p>
      <p className="mt-2 text-[12px] leading-snug text-tertiary">
        <span className="font-semibold text-tertiary-dark">Why it serves both: </span>
        {s.rationale}
      </p>
      <p className="mt-2 text-[12px] leading-snug text-tertiary">
        <span className="font-semibold" style={{ color: CLASH_C.tension }}>Trade-offs: </span>
        {s.tradeoffs}
      </p>
      <div className="mt-2 flex flex-wrap gap-1">
        <span className="text-[10.5px] font-bold uppercase tracking-wide text-tertiary-light">Resolves</span>
        {s.addresses.map((a) => {
          const c = CLASH_BY_ID.get(a);
          return (
            <a key={a} href={`#clash-${a}`} className="mh-focus rounded border px-1.5 py-0.5 text-[10.5px] text-tertiary-dark hover:underline" style={{ borderColor: c ? CLASH_C[c.kind] : undefined }}>
              {c?.policy.name ?? a}
            </a>
          );
        })}
      </div>
      {s.esabccRecIds.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-1">
          <span className="text-[10.5px] font-bold uppercase tracking-wide text-tertiary-light">Builds on ESABCC advice</span>
          {s.esabccRecIds.map((r) => (
            <a
              key={r}
              href={`/recommendations?id=${r}`}
              className="mh-focus rounded bg-surface-teal px-1.5 py-0.5 text-[10.5px] font-semibold text-tertiary-dark hover:underline"
              title={REC_BY_ID.get(r)?.title}
            >
              {r}
            </a>
          ))}
        </div>
      ) : null}
      <EvidenceList items={s.proposedBy.map((p) => ({ ...p, claim: `${p.who}: ${p.claim}` }))} label="Who already proposes it" />
    </article>
  );
}

/* ---------------------------------------------------------------- page */

function Dashboard() {
  const [{ pillar, status, dg, clash }, setUrl, reset] = useUrlState(URL_SCHEMA);

  const errors = useMemo(
    () => [
      ...integrityErrors(REPORTS, INDICATORS, PROBLEMS, STRENGTHS),
      ...integrityErrorsV2(CLASHES, SOLUTIONS, new Set(COMP_TITLE.keys()), new Set(REC_BY_ID.keys())),
    ],
    [],
  );
  const matrix = useMemo(() => clashMatrix(CLASHES), []);
  const visibleClashes = CLASHES.filter((c) => (clash === 'all' || c.kind === clash) && (pillar === 'all' || c.pillars.includes(pillar as Pillar)));
  const visibleSolutions = SOLUTIONS.filter((s) => pillar === 'all' || s.pillars.includes(pillar as Pillar));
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
        <strong>AI-compiled — pending Secretariat verification.</strong> The indicators were compiled on {COMPILED}, and the climate-policy clashes and common solutions on {COMPILED_V2}, by parallel research agents that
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

      <nav aria-label="Sections" className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px]">
        {[
          ['#problems', '1 · Where the problems are'],
          ['#board', '2 · Indicator board'],
          ['#reports', '3 · What the reports say'],
          ['#clashes', `4 · Clashes with climate policy (${CLASHES.length})`],
          ['#solutions', `5 · Common solutions (${SOLUTIONS.length})`],
          ['#method', '6 · Method'],
        ].map(([href, label]) => (
          <a key={href} href={href} className="mh-focus font-semibold text-primary underline decoration-grey-300 underline-offset-2 hover:decoration-primary">
            {label}
          </a>
        ))}
      </nav>

      {/* ---------------------------------------------- where the problems are */}
      <section id="problems" className="mt-12 scroll-mt-20">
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
      <section id="board" className="scroll-mt-20 mt-8">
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
      <section id="reports" className="scroll-mt-20 mt-12">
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

      {/* ------------------------------------------- clashes with climate policy */}
      <section id="clashes" className="scroll-mt-20 mt-12">
        <SectionHeading
          kicker="4 · Where competitiveness meets climate policy"
          title="Tensions, mixed effects and alignments"
          lede="For each climate instrument, this records how it touches the competitiveness problems above, with evidence and counter-evidence in the same card. Following the steel-man rule, alignments, where climate policy helps competitiveness, are recorded as carefully as tensions. The kind is the reading the cited evidence supports, not an ESABCC judgement."
        />
        <div className="overflow-x-auto rounded-lg border border-grey-200">
          <table className="w-full min-w-[560px] text-[12.5px]">
            <thead className="bg-grey-50 text-left text-[11px] uppercase tracking-wide text-tertiary-light">
              <tr>
                <th className="px-3 py-2">Pillar</th>
                {CLASH_KINDS.map((k) => (
                  <th key={k} className="px-3 py-2 text-center" style={{ color: CLASH_C[k] }}>{CLASH_META[k].label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PILLARS.filter((p) => CLASH_KINDS.some((k) => matrix[p][k] > 0)).map((p) => (
                <tr key={p} className="border-t border-grey-200">
                  <td className="px-3 py-1.5 font-semibold text-tertiary-dark">{PILLAR_META[p].label}</td>
                  {CLASH_KINDS.map((k) => {
                    const n = matrix[p][k];
                    return (
                      <td key={k} className="px-3 py-1.5 text-center">
                        {n ? (
                          <span className="inline-block min-w-[28px] rounded px-1.5 py-0.5 font-mono text-[12px] font-bold tabular-nums text-white" style={{ background: CLASH_C[k], opacity: 0.45 + Math.min(n, 5) * 0.11 }}>
                            {n}
                          </span>
                        ) : (
                          <span className="text-tertiary-light">·</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wide text-tertiary-light">Kind</span>
          <FilterPill label="All" active={clash === 'all'} onClick={() => setUrl({ clash: 'all' })} />
          {CLASH_KINDS.map((k) => (
            <FilterPill key={k} label={CLASH_META[k].label} active={clash === k} count={CLASHES.filter((c) => c.kind === k).length} onClick={() => setUrl({ clash: clash === k ? 'all' : k })} />
          ))}
        </div>
        {visibleClashes.length === 0 ? (
          <div className="mt-4">
            <EmptyState title="No clash matches these filters" body="Try another pillar or kind." />
          </div>
        ) : (
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            {visibleClashes.map((c) => (
              <ClashCard key={c.id} c={c} />
            ))}
          </div>
        )}
      </section>

      {/* ------------------------------------------------- common solutions */}
      <section id="solutions" className="scroll-mt-20 mt-12">
        <SectionHeading
          kicker="5 · Common solutions"
          title="Policy options that address both"
          lede="These are options that ease a competitiveness problem without weakening climate ambition, and in most cases strengthen it. Each recommendation is AI-drafted and links back to the clashes it resolves. Each records who in the literature already proposes it, which earlier ESABCC advice it builds on, and its trade-offs. These are not Board recommendations."
        />
        {visibleSolutions.length === 0 ? (
          <EmptyState title="No solution in scope" body="No common solution is tagged to this pillar yet." />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {visibleSolutions.map((s) => (
              <SolutionCard key={s.id} s={s} />
            ))}
          </div>
        )}
      </section>

      {/* ------------------------------------------------------------ method */}
      <section id="method" className="scroll-mt-20 mt-12">
        <SectionHeading kicker="6 · Method" title="How a status is computed" lede="The rules are deterministic and live in model.ts. The same numbers always give the same verdict, and nothing is set by hand." />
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
