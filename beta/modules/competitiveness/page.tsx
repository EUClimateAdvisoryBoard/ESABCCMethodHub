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

import { Suspense, useMemo, useState } from 'react';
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
  integrityErrorsV3,
  DgKey,
  FRAMES,
  FRAME_META,
  Frame,
  SALIENCE_GROUPS,
  SALIENCE_LABEL,
  frameHits,
  framesOf,
  frameTally,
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
import { CLIMATE_STATEMENTS, COMPILED_V3, DG_DOCUMENTS, DG_KPIS, DG_PRIORITIES, WP_ITEMS } from './dg-framing.generated';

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
const DG_LABEL: Record<Dg, string> = { GROW: 'DG GROW', TRADE: 'DG TRADE', other: 'Other source' };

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

// The board and the report findings are long (118 indicators, 110 findings).
// They open with a preview so that the page can be read top to bottom; the
// filters above still apply to the full set, and nothing is hidden from the
// counts.
const BOARD_PREVIEW = 12;
const FINDINGS_PREVIEW = 2;

function ShowMore(props: { expanded: boolean; onToggle: () => void; more: string; less: string }) {
  return (
    <button
      type="button"
      onClick={props.onToggle}
      aria-expanded={props.expanded}
      className="mh-focus mt-3 rounded border border-grey-300 bg-white px-3 py-1.5 text-[12px] font-semibold text-primary hover:bg-grey-50"
    >
      {props.expanded ? props.less : props.more}
    </button>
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


/* ------------------------------------------------- v3: how the DGs think */

// Frame palette for the "how climate is put" bars: four categorical hues plus
// grey for unframed mentions, checked for colour-vision deficiency on white.
// Labels are always printed beside the colour.
const FRAME_C: Record<Frame | 'none', string> = {
  opportunity: '#1F8F63',
  cost: '#B83230',
  security: '#0065A4',
  commitment: '#E0701A',
  none: '#A3AEB9',
};
const DG_KEYS: DgKey[] = ['GROW', 'TRADE'];
const DG_FULL: Record<DgKey, string> = {
  GROW: 'DG GROW — Internal Market, Industry, Entrepreneurship and SMEs',
  TRADE: 'DG TRADE — Trade and Economic Security',
};
const DOC_BY_ID = new Map(DG_DOCUMENTS.map((d) => [d.id, d] as const));

function FrameChips({ text }: { text: string }) {
  const hits = frameHits(text);
  const fs = framesOf(text);
  if (fs.length === 0)
    return (
      <span className="rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white" style={{ background: FRAME_C.none }} title="Climate is named, but no frame vocabulary matched.">
        unframed
      </span>
    );
  return (
    <>
      {fs.map((f) => (
        <span
          key={f}
          className="rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white"
          style={{ background: FRAME_C[f] }}
          title={`Matched: ${Array.from(new Set(hits[f])).join(', ')}`}
        >
          {FRAME_META[f].label}
        </span>
      ))}
    </>
  );
}

function FrameBar({ dg }: { dg: DgKey }) {
  const st = CLIMATE_STATEMENTS.filter((s) => s.dg === dg);
  const t = frameTally(st);
  const keys: (Frame | 'none')[] = [...FRAMES, 'none'];
  const total = keys.reduce((a, k) => a + t[k], 0) || 1;
  return (
    <div>
      <div className="flex h-4 w-full overflow-hidden rounded-sm" role="img" aria-label={`Frames in ${st.length} climate statements`}>
        {keys.map((k) => (t[k] ? <span key={k} style={{ width: `${(t[k] / total) * 100}%`, background: FRAME_C[k] }} /> : null))}
      </div>
      <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-tertiary">
        {keys.map((k) => (
          <li key={k} className="flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: FRAME_C[k] }} />
            {k === 'none' ? 'Unframed' : FRAME_META[k].label} <span className="font-mono tabular-nums text-tertiary-dark">{t[k]}</span>
          </li>
        ))}
      </ul>
      <p className="mt-1 text-[11px] text-tertiary-light">
        {st.length} sampled climate statements. A statement can carry several frames.
      </p>
    </div>
  );
}

function DgColumn({ dg }: { dg: DgKey }) {
  const pr = DG_PRIORITIES.filter((p) => p.dg === dg);
  // Ranks are only meaningful inside one document, so priorities are grouped
  // by their source document (in the order the documents are listed) and
  // ordered by the rank that document gives them.
  const prByDoc = Array.from(new Set(pr.map((p) => p.docId)))
    .sort((a, b) => DG_DOCUMENTS.findIndex((d) => d.id === a) - DG_DOCUMENTS.findIndex((d) => d.id === b))
    .map((docId) => ({ docId, items: pr.filter((p) => p.docId === docId).sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99)) }));
  const kp = DG_KPIS.filter((k) => k.dg === dg);
  const st = CLIMATE_STATEMENTS.filter((s) => s.dg === dg);
  const docs = DG_DOCUMENTS.filter((d) => d.dg === dg);
  return (
    <div className="rounded-lg border border-grey-200 bg-white p-4">
      <h3 className="text-[15px] font-bold text-tertiary-dark">{DG_FULL[dg]}</h3>
      <p className="mt-0.5 text-[11.5px] text-tertiary-light">
        Read from {docs.length} of its own documents ·{' '}
        <span className="font-mono tabular-nums">{pr.filter((p) => p.climateRelated).length}/{pr.length}</span> priorities and{' '}
        <span className="font-mono tabular-nums">{kp.filter((k) => k.climateRelated).length}/{kp.length}</span> KPIs name climate in their own text
      </p>

      <p className="mt-4 text-[10.5px] font-bold uppercase tracking-wide text-tertiary-light">What its documents say matters most</p>
      {pr.length === 0 ? (
        <p className="mt-1 text-[12px] text-tertiary-light">No priorities sourced.</p>
      ) : (
        prByDoc.map(({ docId, items }) => (
          <div key={docId} className="mt-2">
            <p className="text-[11px] font-semibold text-tertiary-light">In: {DOC_BY_ID.get(docId)?.title ?? docId}</p>
            <ol className="mt-1 space-y-1.5">
              {items.map((p) => (
            <li key={p.id} className="text-[12.5px] leading-snug text-tertiary">
              <span className="mr-1 font-mono text-[11px] tabular-nums text-tertiary-light">{p.rank ?? '–'}.</span>
              <span className="font-semibold text-tertiary-dark">{p.title}</span>
              {p.climateRelated ? <span className="ml-1.5 rounded bg-surface-teal px-1 py-0.5 text-[9.5px] font-bold uppercase text-tertiary-dark">names climate</span> : null}
              <details className="ml-5">
                <summary className="mh-focus cursor-pointer select-none text-[11px] text-primary">source</summary>
                <p className="text-[11.5px]">{p.description}</p>
                {p.quote ? <p className="border-l-2 border-grey-300 pl-2 text-[11.5px] italic text-tertiary-dark">“{p.quote}”</p> : null}
                <p className="text-[11px] text-tertiary-light">
                  <ConfBadge level={p.confidence} />{' '}
                  <a href={DOC_BY_ID.get(p.docId)?.url} target="_blank" rel="noreferrer" className="mh-focus text-primary underline">{DOC_BY_ID.get(p.docId)?.title ?? p.docId} ↗</a> — {p.locator}
                </p>
              </details>
            </li>
              ))}
            </ol>
          </div>
        ))
      )}

      <p className="mt-5 text-[10.5px] font-bold uppercase tracking-wide text-tertiary-light">How it puts climate change</p>
      <div className="mt-1.5">
        <FrameBar dg={dg} />
      </div>
      <details className="mt-2">
        <summary className="mh-focus cursor-pointer select-none text-[11.5px] font-semibold text-primary">Read the {st.length} climate statements</summary>
        <ul className="mt-2 space-y-2">
          {st.map((s) => (
            <li key={s.id} className="text-[12px] leading-snug text-tertiary">
              <div className="flex flex-wrap gap-1">
                <FrameChips text={s.quote} />
                <ConfBadge level={s.confidence} />
              </div>
              <p className="mt-1 border-l-2 border-grey-300 pl-2 italic text-tertiary-dark">“{s.quote}”</p>
              <p className="text-[11px] text-tertiary-light">
                {s.context}{' '}
                <a href={DOC_BY_ID.get(s.docId)?.url} target="_blank" rel="noreferrer" className="mh-focus text-primary underline">{DOC_BY_ID.get(s.docId)?.title ?? s.docId} ↗</a> — {s.locator}
              </p>
            </li>
          ))}
        </ul>
      </details>

      {kp.length > 0 ? (
        <details className="mt-3">
          <summary className="mh-focus cursor-pointer select-none text-[11.5px] font-semibold text-primary">Its KPIs ({kp.length})</summary>
          <ul className="mt-2 space-y-1">
            {kp.map((k) => (
              <li key={k.id} className="text-[11.5px] leading-snug text-tertiary">
                {k.climateRelated ? <span className="mr-1 rounded bg-surface-teal px-1 text-[9.5px] font-bold uppercase text-tertiary-dark">climate</span> : null}
                <span className="text-tertiary-dark">{k.name}</span>
                {k.target ? <span className="text-tertiary-light"> — target: {k.target}</span> : null}
                <span className="text-tertiary-light"> ({DOC_BY_ID.get(k.docId)?.title ?? k.docId}, {k.locator})</span>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </div>
  );
}

function SalienceTable() {
  const rows = DG_DOCUMENTS.filter((d) => d.per10k);
  if (rows.length === 0) return <EmptyState title="No salience counts" body="The document texts have not been counted yet." />;
  const max: Record<string, number> = Object.fromEntries(SALIENCE_GROUPS.map((g) => [g, Math.max(...rows.map((r) => r.per10k![g]), 1e-9)]));
  return (
    <div className="overflow-x-auto rounded-lg border border-grey-200">
      <table className="w-full min-w-[760px] text-[12px]">
        <thead className="bg-grey-50 text-left text-[10.5px] uppercase tracking-wide text-tertiary-light">
          <tr>
            <th className="px-3 py-2">Document</th>
            <th className="px-2 py-2 text-right">Words</th>
            {SALIENCE_GROUPS.map((g) => (
              <th key={g} className="px-2 py-2 text-right">{SALIENCE_LABEL[g]}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((d) => (
            <tr key={d.id} className="border-t border-grey-200">
              <td className="px-3 py-1.5">
                {d.dg === 'COLLEGE' ? (
                  <span className="inline-block rounded border border-grey-300 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-tertiary">Commission</span>
                ) : (
                  <DgBadge dg={d.dg} />
                )}{' '}
                <a href={d.url} target="_blank" rel="noreferrer" className="mh-focus text-tertiary-dark hover:underline">{d.title} ({d.year}) ↗</a>
              </td>
              <td className="px-2 py-1.5 text-right font-mono tabular-nums text-tertiary-light">{d.words?.toLocaleString('en-GB')}</td>
              {SALIENCE_GROUPS.map((g) => {
                const v = d.per10k![g];
                return (
                  <td key={g} className="px-2 py-1.5 text-right font-mono tabular-nums text-tertiary-dark" style={{ background: `rgba(0,75,127,${(v / max[g]) * 0.28})` }}>
                    {fmt(v)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------------------------------------------------------------- page */

function Dashboard() {
  const [{ pillar, status, dg, clash }, setUrl, reset] = useUrlState(URL_SCHEMA);

  const errors = useMemo(
    () => [
      ...integrityErrors(REPORTS, INDICATORS, PROBLEMS, STRENGTHS),
      ...integrityErrorsV2(CLASHES, SOLUTIONS, new Set(COMP_TITLE.keys()), new Set(REC_BY_ID.keys())),
      ...integrityErrorsV3(DG_DOCUMENTS, [
        { kind: 'priority', items: DG_PRIORITIES },
        { kind: 'climate statement', items: CLIMATE_STATEMENTS },
        { kind: 'KPI', items: DG_KPIS },
        { kind: 'work-programme item', items: WP_ITEMS },
      ]),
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

  const [showAllBoard, setShowAllBoard] = useState(false);
  const [openPillars, setOpenPillars] = useState<Set<Pillar>>(() => new Set());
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
        <strong>AI-compiled — pending Secretariat verification.</strong> The indicators were compiled on {COMPILED}, the climate-policy clashes and common solutions on {COMPILED_V2}, and the DG priorities and framing on {COMPILED_V3}, by parallel research agents that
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
          ['#dgs', '6 · How DG GROW and DG TRADE think'],
          ['#method', '7 · Method'],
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
          <>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {(showAllBoard ? visibleIndicators : visibleIndicators.slice(0, BOARD_PREVIEW)).map((ind) => (
                <IndicatorCard key={ind.id} ind={ind} />
              ))}
            </div>
            {visibleIndicators.length > BOARD_PREVIEW ? (
              <ShowMore
                expanded={showAllBoard}
                onToggle={() => setShowAllBoard((v) => !v)}
                more={`Show all ${visibleIndicators.length} indicators`}
                less={`Show the first ${BOARD_PREVIEW} only`}
              />
            ) : null}
          </>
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
              const probsAll = PROBLEMS.filter((f) => f.pillar === p && inScope(f));
              const strsAll = STRENGTHS.filter((f) => f.pillar === p && inScope(f));
              const open = openPillars.has(p);
              const probs = open ? probsAll : probsAll.slice(0, FINDINGS_PREVIEW);
              const strs = open ? strsAll : strsAll.slice(0, FINDINGS_PREVIEW);
              const hidden = probsAll.length + strsAll.length - probs.length - strs.length;
              return (
                <div key={p}>
                  <h3 className="text-[15px] font-bold text-tertiary-dark">{PILLAR_META[p].label}</h3>
                  <div className="mt-2 grid gap-4 md:grid-cols-2">
                    <div>
                      <p className="mb-2 text-[11px] font-bold uppercase tracking-wide" style={{ color: STATUS_C.problem }}>
                        Problems ({probsAll.length})
                      </p>
                      {probs.length ? (
                        <ul className="space-y-2">{probs.map((f) => <FindingCard key={f.id} f={f} tone="problem" />)}</ul>
                      ) : (
                        <p className="text-[12px] text-tertiary-light">No problem diagnosed in the sourced reports for this pillar.</p>
                      )}
                    </div>
                    <div>
                      <p className="mb-2 text-[11px] font-bold uppercase tracking-wide" style={{ color: STATUS_C.strength }}>
                        Strengths ({strsAll.length})
                      </p>
                      {strs.length ? (
                        <ul className="space-y-2">{strs.map((f) => <FindingCard key={f.id} f={f} tone="strength" />)}</ul>
                      ) : (
                        <p className="text-[12px] text-tertiary-light">No strength recorded in the sourced reports for this pillar. Absence of a record is not evidence of absence.</p>
                      )}
                    </div>
                  </div>
                  {hidden > 0 || open ? (
                    <ShowMore
                      expanded={open}
                      onToggle={() =>
                        setOpenPillars((prev) => {
                          const next = new Set(prev);
                          if (next.has(p)) next.delete(p);
                          else next.add(p);
                          return next;
                        })
                      }
                      more={`Show ${hidden} more for ${PILLAR_META[p].short}`}
                      less="Show fewer"
                    />
                  ) : null}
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

      {/* ------------------------------------------- how the DGs think (v3) */}
      <section id="dgs" className="scroll-mt-20 mt-12">
        <SectionHeading
          kicker="6 · How DG GROW and DG TRADE think"
          title="Their own priorities, and the way they put climate change"
          lede="This section is read from the DGs' own planning documents: the 2025 and 2026 management plans (there is no standalone strategic plan for 2025–2029; the 2025 management plan carries that outlook), annual activity reports, the Commissioners' mission letters and the Commission Work Programmes 2025 and 2026. Priorities are listed in the order the documents state them. How climate is put is tagged by a fixed vocabulary, not by interpretation (framing-vocab.json). Hover over a frame chip to see the words that matched."
        />
        <div className="grid gap-4 lg:grid-cols-2">
          {DG_KEYS.map((d) => (
            <DgColumn key={d} dg={d} />
          ))}
        </div>

        <h3 className="mt-8 text-[15px] font-bold text-tertiary-dark">How often each theme appears</h3>
        <p className="mb-3 mt-1 max-w-3xl text-[12.5px] leading-relaxed text-tertiary">
          Term-group hits per 10,000 words of each full document. The counts are reproducible with{' '}
          <code className="text-[11.5px]">scripts/build-competitiveness-dg-framing.py</code> from the public PDFs. Salience is not stance:
          a document can mention carbon leakage often precisely because it treats climate policy as a cost.
        </p>
        <SalienceTable />

        <h3 className="mt-8 text-[15px] font-bold text-tertiary-dark">Commission Work Programme 2026: items in their remit</h3>
        {WP_ITEMS.length === 0 ? (
          <EmptyState title="No work-programme items sourced" body="No 2026 work-programme item could be mapped to DG GROW or DG TRADE with stated evidence." />
        ) : (
          <div className="mt-3 overflow-x-auto rounded-lg border border-grey-200">
            <table className="w-full min-w-[680px] text-[12px]">
              <thead className="bg-grey-50 text-left text-[10.5px] uppercase tracking-wide text-tertiary-light">
                <tr>
                  <th className="px-3 py-2">Initiative</th>
                  <th className="px-2 py-2">Lead</th>
                  <th className="px-2 py-2">When</th>
                  <th className="px-2 py-2">Names climate</th>
                  <th className="px-2 py-2">Simplification</th>
                  <th className="px-3 py-2">Basis for lead DG</th>
                </tr>
              </thead>
              <tbody>
                {WP_ITEMS.map((w) => (
                  <tr key={w.id} className="border-t border-grey-200 align-top">
                    <td className="px-3 py-1.5 text-tertiary-dark">
                      {w.title}
                      <span className="block text-[10.5px] text-tertiary-light">{w.locator}</span>
                    </td>
                    <td className="px-2 py-1.5">{w.leadDg === 'other' ? <span className="text-tertiary-light">other</span> : <DgBadge dg={w.leadDg} />}</td>
                    <td className="px-2 py-1.5 text-tertiary">{w.quarter ?? '—'}</td>
                    <td className="px-2 py-1.5">{w.climateRelated ? <span className="rounded bg-surface-teal px-1 text-[10px] font-bold uppercase text-tertiary-dark">yes</span> : <span className="text-tertiary-light">no</span>}</td>
                    <td className="px-2 py-1.5">{w.simplification ? <span className="rounded bg-surface-blue px-1 text-[10px] font-bold uppercase text-tertiary-dark">yes</span> : <span className="text-tertiary-light">no</span>}</td>
                    <td className="px-3 py-1.5 text-[11px] text-tertiary">{w.basisForLeadDg}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ------------------------------------------------------------ method */}
      <section id="method" className="scroll-mt-20 mt-12">
        <SectionHeading kicker="7 · Method" title="How a status is computed" lede="The rules are deterministic and live in model.ts. The same numbers always give the same verdict, and nothing is set by hand." />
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
        <ul className="mt-3 grid grid-cols-1 gap-1.5 md:grid-cols-2">
          {REPORTS.map((r) => (
            <li key={r.id} className="min-w-0 text-[12px] leading-snug text-tertiary">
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
      <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 sm:py-8 [&_a]:[overflow-wrap:anywhere]">
        <Suspense fallback={<Skeleton.Stack />}>
          <Dashboard />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
