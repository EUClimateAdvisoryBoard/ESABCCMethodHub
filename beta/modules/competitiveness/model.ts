/**
 * EU Competitiveness Dashboard — types and deterministic assessment rules
 * (beta module M · 56).
 *
 * There is no estimation in this file. It holds the type contracts for the
 * records in data.generated.ts and the explicit, reproducible rules that
 * turn an indicator's numbers into a status (problem / watch / strength /
 * context). Each judgement about which figures exist and what they cover
 * lives in the data file, where it carries a source, a locator and a
 * confidence flag. The status is computed here, never typed in by hand, so
 * the same numbers always give the same verdict.
 */

import VOCAB from './framing-vocab.json';

/* ------------------------------------------------------------------ types */

export type Pillar =
  | 'productivity'
  | 'innovation'
  | 'investment'
  | 'energy'
  | 'skills'
  | 'single-market'
  | 'trade'
  | 'dependencies'
  | 'cleantech'
  | 'regulation'
  | 'digital';

export const PILLARS: Pillar[] = [
  'productivity',
  'innovation',
  'investment',
  'energy',
  'skills',
  'single-market',
  'trade',
  'dependencies',
  'cleantech',
  'regulation',
  'digital',
];

export const PILLAR_META: Record<Pillar, { label: string; short: string }> = {
  productivity: { label: 'Productivity & growth', short: 'Productivity' },
  innovation: { label: 'Innovation & R&D', short: 'Innovation' },
  investment: { label: 'Investment & finance', short: 'Investment' },
  energy: { label: 'Energy prices & costs', short: 'Energy' },
  skills: { label: 'Skills & labour', short: 'Skills' },
  'single-market': { label: 'Single market integration', short: 'Single market' },
  trade: { label: 'Trade performance & market access', short: 'Trade' },
  dependencies: { label: 'Strategic dependencies & economic security', short: 'Dependencies' },
  cleantech: { label: 'Net-zero industry', short: 'Clean tech' },
  regulation: { label: 'SMEs & regulatory burden', short: 'Regulation' },
  digital: { label: 'Digital & advanced technologies', short: 'Digital' },
};

/**
 * Compile-time confidence of a record. It records how the compiling agent saw
 * the figure. It is not a verification verdict, which is the Secretariat's job.
 *   verified  — the primary PDF, page or API was fetched and the figure was
 *               read from the retrieved text;
 *   secondary — a reputable secondary write-up was fetched, but the primary
 *               document was not;
 *   snippet   — seen only in search-result snippets; pending verification.
 */
export type Confidence = 'verified' | 'secondary' | 'snippet';

export const CONFIDENCE_META: Record<Confidence, { label: string; title: string }> = {
  verified: {
    label: 'source fetched',
    title: 'The primary source page, PDF or API was fetched and the figure read from the retrieved text.',
  },
  secondary: {
    label: 'via secondary',
    title: 'A reputable secondary report was fetched; the primary document was not directly retrieved.',
  },
  snippet: {
    label: 'pending verification',
    title: 'Seen only in search-result snippets — must be verified against the source before quoting.',
  },
};

export type SourceRef = {
  label: string;
  url: string;
  /** Publication or retrieval date, ISO where known. */
  date?: string;
  /** Page, figure, table, section or API filter inside the source. */
  locator?: string;
};

export type Dg = 'GROW' | 'TRADE' | 'other';

export type Report = {
  id: string;
  title: string;
  dg: Dg;
  year: number;
  url: string;
  docRef?: string;
};

export type Point = { value: number; year: string };

export type Indicator = {
  id: string;
  pillar: Pillar;
  name: string;
  unit: string;
  higherIsBetter: boolean;
  eu: Point;
  /** An earlier EU point from the same source and definition, for the trend. */
  euEarlier: Point | null;
  /** Comparators from the same source and definition as the EU value. The first one is the benchmark. */
  comparators: { label: string; value: number; year: string }[];
  /**
   * Same-source context values that are NOT benchmarks (partner breakdowns,
   * other vintages, sub-components). They are shown on the card but never
   * enter the status rule.
   */
  breakdown?: { label: string; value: number; year: string }[];
  target: { value: number; year: string; label: string } | null;
  reportId: string;
  source: SourceRef;
  confidence: Confidence;
  note: string;
};

/** A problem or strength as diagnosed by the report itself (labelled paraphrase plus optional verbatim quote). */
export type Finding = {
  id: string;
  pillar: Pillar;
  title: string;
  diagnosis: string;
  quote: string | null;
  reportId: string;
  locator: string;
  url: string;
  confidence: Confidence;
  climateLink: string | null;
};

/* ------------------------------------------------- the assessment rules */

export type Status = 'problem' | 'watch' | 'strength' | 'context';

export const STATUS_META: Record<Status, { label: string; rule: string }> = {
  problem: {
    label: 'Problem',
    rule: 'The EU is more than 10 % behind its benchmark comparator (the US where given) or its target, and the trend is not improving.',
  },
  watch: {
    label: 'Watch',
    rule: 'The EU is more than 10 % behind but improving, or slightly behind (0–10 %) and worsening, or it has no benchmark and is worsening.',
  },
  strength: {
    label: 'Strength',
    rule: 'The EU is at least 10 % ahead of its benchmark comparator, or it already meets its target, and the trend is not worsening.',
  },
  context: {
    label: 'Context',
    rule: 'None of the above. The EU is within ±10 % of its benchmark, or there is no benchmark and the trend is flat or improving.',
  },
};

/** Thresholds, stated once. */
export const GAP_THRESHOLD_PCT = 10;
export const FLAT_TREND_PCT = 2;

export type Trend = 'improving' | 'flat' | 'worsening' | 'n/a';

/** Direction of the EU's own change between euEarlier and eu, from the reader's point of view. */
export function trendOf(ind: Indicator): Trend {
  if (!ind.euEarlier) return 'n/a';
  const a = ind.euEarlier.value;
  const b = ind.eu.value;
  const rel = a === 0 ? (b === 0 ? 0 : 100) : ((b - a) / Math.abs(a)) * 100;
  if (Math.abs(rel) < FLAT_TREND_PCT) return 'flat';
  const up = b > a;
  return up === ind.higherIsBetter ? 'improving' : 'worsening';
}

/**
 * The benchmark comparator: the United States where the source gives one
 * (the competitiveness debate's reference economy since the Draghi report),
 * otherwise the first listed comparator.
 */
export function benchmarkOf(ind: Indicator): Indicator['comparators'][number] | null {
  return ind.comparators.find((c) => /^(US|United States)\b/.test(c.label)) ?? ind.comparators[0] ?? null;
}

/**
 * Signed gap to the benchmark comparator in % of the comparator's value,
 * oriented so that positive always means "EU better". null without a comparator.
 */
export function gapToComparatorPct(ind: Indicator): number | null {
  const c = benchmarkOf(ind);
  if (!c || c.value === 0) return null;
  const raw = ((ind.eu.value - c.value) / Math.abs(c.value)) * 100;
  return ind.higherIsBetter ? raw : -raw;
}

/**
 * Signed distance to target in % of the target value, oriented so that
 * positive or zero means "target met". null without a target.
 */
export function gapToTargetPct(ind: Indicator): number | null {
  const t = ind.target;
  if (!t || t.value === 0) return null;
  const raw = ((ind.eu.value - t.value) / Math.abs(t.value)) * 100;
  return ind.higherIsBetter ? raw : -raw;
}

/**
 * The status rule. It is deterministic: the comparator gap and the target gap
 * are each read against the ±10 % band, the worse reading wins, and the
 * EU's own trend then upgrades or downgrades by one step as STATUS_META states.
 */
export function statusOf(ind: Indicator): Status {
  const trend = trendOf(ind);
  const gaps = [gapToComparatorPct(ind), gapToTargetPct(ind)].filter((g): g is number => g !== null);
  if (gaps.length === 0) return trend === 'worsening' ? 'watch' : 'context';
  const worst = Math.min(...gaps);
  const targetMet = (gapToTargetPct(ind) ?? -1) >= 0;
  if (worst <= -GAP_THRESHOLD_PCT) return trend === 'improving' ? 'watch' : 'problem';
  if (worst < 0) return trend === 'worsening' ? 'watch' : 'context';
  if (worst >= GAP_THRESHOLD_PCT || targetMet) return trend === 'worsening' ? 'context' : 'strength';
  return 'context';
}

/* ------------------------------------------------------ pillar roll-up */

export type PillarRollup = {
  pillar: Pillar;
  indicators: number;
  byStatus: Record<Status, number>;
  diagnosedProblems: number;
  diagnosedStrengths: number;
  /** DGs whose reports diagnose a problem in this pillar. */
  dgs: Dg[];
  pressure: number;
};

/**
 * Pressure score used only to order the pillars. It is stated in the UI:
 * 2 × problem indicators + watch indicators + report-diagnosed problems
 * − strength indicators − report-diagnosed strengths. It is an ordering
 * device with stated weights, not an index of competitiveness.
 */
export const PRESSURE_FORMULA =
  '2 × problem indicators + 1 × watch indicators + 1 × report-diagnosed problems − 1 × strength indicators − 1 × report-diagnosed strengths';

export function rollup(
  indicators: Indicator[],
  problems: Finding[],
  strengths: Finding[],
  reports: Report[],
): PillarRollup[] {
  const dgOf = new Map(reports.map((r) => [r.id, r.dg] as const));
  return PILLARS.map((pillar) => {
    const inds = indicators.filter((i) => i.pillar === pillar);
    const byStatus: Record<Status, number> = { problem: 0, watch: 0, strength: 0, context: 0 };
    for (const i of inds) byStatus[statusOf(i)] += 1;
    const probs = problems.filter((p) => p.pillar === pillar);
    const strs = strengths.filter((s) => s.pillar === pillar);
    const dgs = Array.from(new Set(probs.map((p) => dgOf.get(p.reportId) ?? 'other'))).sort() as Dg[];
    const pressure = 2 * byStatus.problem + byStatus.watch + probs.length - byStatus.strength - strs.length;
    return {
      pillar,
      indicators: inds.length,
      byStatus,
      diagnosedProblems: probs.length,
      diagnosedStrengths: strs.length,
      dgs,
      pressure,
    };
  }).sort((a, b) => b.pressure - a.pressure || b.diagnosedProblems - a.diagnosedProblems);
}

/* ------------------------------------------------------------ integrity */

/**
 * Cross-reference integrity: every reportId must resolve, ids must be unique,
 * and every record must carry a URL and a locator. Returns the list of
 * violations; the page shows them loudly rather than hiding broken rows.
 */
export function integrityErrors(
  reports: Report[],
  indicators: Indicator[],
  problems: Finding[],
  strengths: Finding[],
): string[] {
  const errs: string[] = [];
  const rep = new Set(reports.map((r) => r.id));
  const seen = new Set<string>();
  const check = (kind: string, id: string, reportId: string, url: string, locator: string | undefined) => {
    if (seen.has(`${kind}:${id}`)) errs.push(`${kind} ${id}: duplicate id`);
    seen.add(`${kind}:${id}`);
    if (!rep.has(reportId)) errs.push(`${kind} ${id}: unknown reportId ${reportId}`);
    if (!url) errs.push(`${kind} ${id}: missing URL`);
    if (!locator) errs.push(`${kind} ${id}: missing locator`);
  };
  for (const i of indicators) check('indicator', i.id, i.reportId, i.source.url, i.source.locator);
  for (const p of problems) check('problem', p.id, p.reportId, p.url, p.locator);
  for (const s of strengths) check('strength', s.id, s.reportId, s.url, s.locator);
  return errs;
}

/* ------------------------------------------------------------ formatting */

export const fmt = (n: number, d = 1): string => {
  // Sub-unit values (€/kWh, index 0–1) keep three significant digits so that
  // 0.07 does not round to 0.1.
  if (n !== 0 && Math.abs(n) < 1) return n.toLocaleString('en-GB', { maximumSignificantDigits: 3 });
  const digits = Math.abs(n) >= 100 ? 0 : d;
  return n.toLocaleString('en-GB', { minimumFractionDigits: 0, maximumFractionDigits: digits });
};

export const fmtSigned = (n: number): string => `${n > 0 ? '+' : n < 0 ? '−' : '±'}${fmt(Math.abs(n), 0)} %`;

/* ======================================================= round 2 (v2) */

/**
 * Where a competitiveness problem meets a climate policy. `kind` is the
 * reading the evidence supports: 'tension' (the climate instrument worsens
 * the competitiveness problem), 'alignment' (it helps), or 'mixed' (both,
 * through different channels). Following the workspace's steel-man rule,
 * every clash carries counter-evidence where any was found, and alignments
 * are recorded as carefully as tensions.
 */
export type ClashKind = 'tension' | 'alignment' | 'mixed';

export const CLASH_META: Record<ClashKind, { label: string; title: string }> = {
  tension: { label: 'Tension', title: 'The evidence indicates the climate instrument worsens this competitiveness problem.' },
  mixed: { label: 'Mixed', title: 'The instrument helps through one channel and hurts through another.' },
  alignment: { label: 'Alignment', title: 'The evidence indicates the climate instrument helps EU competitiveness here.' },
};

export type Evidence = {
  claim: string;
  quote: string | null;
  source: SourceRef;
  confidence: Confidence;
};

export type Clash = {
  id: string;
  policy: { name: string; ref: string; url: string };
  kind: ClashKind;
  pillars: Pillar[];
  /** Round-1 problem / indicator / strength ids this touches (must resolve). */
  competitivenessRefs: string[];
  mechanism: string;
  evidence: Evidence[];
  counterEvidence: Evidence[];
  quantified: { metric: string; value: string; source: SourceRef } | null;
  confidence: Confidence;
};

export type Lever =
  | 'pricing'
  | 'regulation'
  | 'finance'
  | 'trade'
  | 'energy-system'
  | 'innovation'
  | 'skills'
  | 'governance';

export const LEVER_LABEL: Record<Lever, string> = {
  pricing: 'Carbon pricing',
  regulation: 'Regulation',
  finance: 'Finance & state aid',
  trade: 'Trade',
  'energy-system': 'Energy system',
  innovation: 'Innovation',
  skills: 'Skills',
  governance: 'Governance',
};

/**
 * A common solution: a policy option that serves both the competitiveness
 * and the climate objective. The recommendation text is AI-drafted and is
 * labelled as such in the UI; `proposedBy` records who in the literature
 * already argues for it, with sources. `esabccRecIds` must resolve in the
 * Recommendations registry (src/data/esabcc-recommendations.ts).
 */
export type Solution = {
  id: string;
  title: string;
  lever: Lever;
  addresses: string[];
  pillars: Pillar[];
  recommendation: string;
  rationale: string;
  proposedBy: (Evidence & { who: string })[];
  esabccRecIds: string[];
  tradeoffs: string;
  confidence: Confidence;
};

/** Tally of clash kinds per pillar, for the clash matrix. */
export function clashMatrix(clashes: Clash[]): Record<Pillar, Record<ClashKind, number>> {
  const out = Object.fromEntries(
    PILLARS.map((p) => [p, { tension: 0, mixed: 0, alignment: 0 }]),
  ) as Record<Pillar, Record<ClashKind, number>>;
  for (const c of clashes) for (const p of c.pillars) out[p][c.kind] += 1;
  return out;
}

/**
 * Cross-reference integrity for round 2: every competitivenessRef must
 * resolve to a round-1 record, every solution must address at least one
 * existing clash, and every ESABCC recommendation id must resolve.
 */
export function integrityErrorsV2(
  clashes: Clash[],
  solutions: Solution[],
  knownCompIds: Set<string>,
  knownRecIds: Set<string>,
): string[] {
  const errs: string[] = [];
  const clashIds = new Set<string>();
  for (const c of clashes) {
    if (clashIds.has(c.id)) errs.push(`clash ${c.id}: duplicate id`);
    clashIds.add(c.id);
    for (const r of c.competitivenessRefs) if (!knownCompIds.has(r)) errs.push(`clash ${c.id}: unknown ref ${r}`);
    if (c.evidence.length === 0) errs.push(`clash ${c.id}: no evidence`);
    for (const e of [...c.evidence, ...c.counterEvidence]) if (!e.source.url) errs.push(`clash ${c.id}: evidence without URL`);
  }
  const solIds = new Set<string>();
  for (const s of solutions) {
    if (solIds.has(s.id)) errs.push(`solution ${s.id}: duplicate id`);
    solIds.add(s.id);
    if (s.addresses.length === 0) errs.push(`solution ${s.id}: addresses no clash`);
    for (const a of s.addresses) if (!clashIds.has(a)) errs.push(`solution ${s.id}: unknown clash ${a}`);
    for (const r of s.esabccRecIds) if (!knownRecIds.has(r)) errs.push(`solution ${s.id}: unknown ESABCC rec ${r}`);
    if (s.proposedBy.length === 0) errs.push(`solution ${s.id}: no source proposes it`);
  }
  return errs;
}

/* ======================================================= round 3 (v3) */


/**
 * How DG GROW and DG TRADE set priorities and put climate change, read from
 * their own planning documents: strategic plans, management plans, annual
 * activity reports, Commissioners' mission letters, and the Commission Work
 * Programme. Classification is deterministic (workspace rule 8). Each quoted
 * climate statement is tagged with every frame whose vocabulary it matches,
 * after veto phrases are removed (framing-vocab.json). The salience counts
 * over the full document texts come from scripts/build-competitiveness-dg-framing.py
 * with the same vocabulary.
 */
export type DgKey = 'GROW' | 'TRADE';
export type Frame = 'opportunity' | 'cost' | 'security' | 'commitment';
export const FRAMES: Frame[] = ['opportunity', 'cost', 'security', 'commitment'];
export type SalienceGroup = 'climate' | 'green-transition' | 'competitiveness' | 'security' | 'simplification';
export const SALIENCE_GROUPS: SalienceGroup[] = ['climate', 'green-transition', 'competitiveness', 'security', 'simplification'];

type VocabEntry = { label: string; description?: string; patterns: string[]; vetoes?: string[] };
const V = VOCAB as unknown as { frames: Record<Frame, VocabEntry>; salience: Record<SalienceGroup, VocabEntry> };
export const FRAME_META: Record<Frame, { label: string; description: string }> = Object.fromEntries(
  FRAMES.map((f) => [f, { label: V.frames[f].label, description: V.frames[f].description ?? '' }]),
) as Record<Frame, { label: string; description: string }>;
export const SALIENCE_LABEL: Record<SalienceGroup, string> = Object.fromEntries(
  SALIENCE_GROUPS.map((g) => [g, V.salience[g].label]),
) as Record<SalienceGroup, string>;

const rx = (p: string) => new RegExp(`\\b(?:${p})\\b`, 'gi');

/** Count matches of each frame's vocabulary in a text, after its veto phrases are removed. */
export function frameHits(text: string): Record<Frame, string[]> {
  const out = { opportunity: [], cost: [], security: [], commitment: [] } as Record<Frame, string[]>;
  for (const f of FRAMES) {
    let t = text;
    for (const v of V.frames[f].vetoes ?? []) t = t.replace(rx(v), ' ');
    for (const p of V.frames[f].patterns) for (const m of t.match(rx(p)) ?? []) out[f].push(m.toLowerCase());
  }
  return out;
}

/** Every frame with at least one hit; an empty list means "climate named without a frame". */
export function framesOf(text: string): Frame[] {
  const h = frameHits(text);
  return FRAMES.filter((f) => h[f].length > 0);
}

export type DgDocument = {
  id: string;
  dg: DgKey | 'COLLEGE';
  title: string;
  type: 'strategic-plan' | 'management-plan' | 'annual-activity-report' | 'work-programme' | 'mission-letter' | 'political-guidelines' | 'other';
  year: number;
  url: string;
  docRef?: string;
  /** Words in the saved full text, and term-group hits per 10,000 words (build script). */
  words: number | null;
  per10k: Record<SalienceGroup, number> | null;
};

export type DgPriority = {
  id: string;
  dg: DgKey;
  rank: number | null;
  title: string;
  description: string;
  quote: string | null;
  docId: string;
  locator: string;
  confidence: Confidence;
  climateRelated: boolean;
};

export type ClimateStatement = {
  id: string;
  dg: DgKey;
  quote: string;
  context: string;
  docId: string;
  locator: string;
  confidence: Confidence;
};

export type DgKpi = {
  id: string;
  dg: DgKey;
  name: string;
  target: string | null;
  docId: string;
  locator: string;
  climateRelated: boolean;
  confidence: Confidence;
};

export type WorkProgrammeItem = {
  id: string;
  title: string;
  leadDg: DgKey | 'other';
  quarter: string | null;
  climateRelated: boolean;
  docId: string;
  locator: string;
  basisForLeadDg: string;
  /** Marked as a simplification initiative in the work programme (blue shading in CWP 2026 Annex I). */
  simplification?: boolean;
  confidence: Confidence;
};

/** Frame tally over a set of climate statements (multi-label, plus an "unframed" count). */
export function frameTally(statements: ClimateStatement[]): Record<Frame | 'none', number> {
  const out: Record<Frame | 'none', number> = { opportunity: 0, cost: 0, security: 0, commitment: 0, none: 0 };
  for (const s of statements) {
    const fs = framesOf(s.quote);
    if (fs.length === 0) out.none += 1;
    for (const f of fs) out[f] += 1;
  }
  return out;
}

/** Integrity for v3: every docId resolves, and ids are unique. */
export function integrityErrorsV3(
  docs: DgDocument[],
  groups: { kind: string; items: { id: string; docId: string }[] }[],
): string[] {
  const errs: string[] = [];
  const ids = new Set(docs.map((d) => d.id));
  for (const g of groups) {
    const seen = new Set<string>();
    for (const it of g.items) {
      if (seen.has(it.id)) errs.push(`${g.kind} ${it.id}: duplicate id`);
      seen.add(it.id);
      if (!ids.has(it.docId)) errs.push(`${g.kind} ${it.id}: unknown docId ${it.docId}`);
    }
  }
  return errs;
}
