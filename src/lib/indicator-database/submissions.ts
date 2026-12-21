/**
 * M · 57 — Indicator Database: team submissions (shared by page and API).
 * ------------------------------------------------------------------------
 * Analysts add indicators, yearly values and benchmarks from the page, without
 * Excel or code. Every submission holds a plain-language reason, a structured
 * source (producer, title, URL, locator, date accessed) and the data
 * themselves. Submissions are append-only (table `idb_submissions`,
 * migration 092): pending → published or rejected by a reviewer, or withdrawn
 * by the author. Nothing is deleted, so every change stays visible and can be
 * undone by withdrawing it.
 *
 * The design follows patterns from data-entry platforms studied for this
 * module (December 2026): structured provenance per value (Our World in Data
 * origins, Wikidata references), error/warning severities where a warning
 * can be accepted with an explanation (Eurostat validation, DHIS2), approval
 * states (DHIS2), deprecate-not-delete (Wikidata), change sets with a reason
 * (OpenStreetMap), and a paste import that never blanks an unreadable cell
 * silently (Flatfile/OneSchema; the anti-pattern is Baserow). Reading the
 * pasted block itself is in ./paste.
 *
 * The same validators run in the browser (instant feedback) and in the API
 * route (the authority), so a submission cannot bypass them. A warning is
 * raised once per kind (one for all values outside 0–100, naming the years),
 * never once per year: the author explains it once, and the page and the API
 * compare the same keys (`warningKey`).
 * AI-compiled — pending Secretariat verification.
 */
import {
  SYSTEMS, type Benchmark, type BenchmarkKind, type DbIndicator, type IndicatorDatabaseFile,
  type SeriesPoint, type SystemId, type TeamMark,
} from './types';
import { YEAR_MAX, YEAR_MIN } from './paste';

export { YEAR_MAX, YEAR_MIN };

// ── records ──────────────────────────────────────────────────────────────

export interface SourceRef {
  /** Organisation that produced the figure, e.g. "Eurostat". */
  producer: string;
  /** Title of the dataset, report or act. */
  title: string;
  /** Link to the dataset or document (http/https). */
  url: string;
  /** Where in the source: table code, page, article, CELEX, figure. */
  locator: string;
  /** Date the source was consulted, YYYY-MM-DD. */
  accessed: string;
}

export interface Issue {
  code: string;
  level: 'error' | 'warning';
  /** The field or year the issue concerns, for inline display. */
  field?: string;
  message: string;
}

/** A warning the author accepted, with their explanation (stored with the submission). */
export interface AcceptedWarning {
  code: string;
  field?: string;
  message: string;
  explanation: string;
}

export interface YearValue {
  year: number;
  value: number;
}

export interface BenchmarkInput {
  year: number;
  value: number;
  label: string;
  kind: BenchmarkKind;
  description: string;
  defaultOn: boolean;
}

export interface IndicatorMeta {
  name: string;
  code: string;
  unit: string;
  system: SystemId | '';
  direction: 'up' | 'down' | '';
  isShare: boolean;
  description: string;
}

export type SubmissionKind = 'indicator' | 'values' | 'benchmark';
export type SubmissionStatus = 'pending' | 'published' | 'rejected' | 'withdrawn';

export interface IndicatorPayload {
  meta: IndicatorMeta;
  points: YearValue[];
  benchmarks: BenchmarkInput[];
}
export interface ValuesPayload {
  points: YearValue[];
}
export interface BenchmarkPayload {
  benchmark: BenchmarkInput;
}

export type SubmissionInput =
  | { kind: 'indicator'; indicatorId: string; payload: IndicatorPayload; reason: string; source: SourceRef; warnings: AcceptedWarning[] }
  | { kind: 'values'; indicatorId: string; payload: ValuesPayload; reason: string; source: SourceRef; warnings: AcceptedWarning[] }
  | { kind: 'benchmark'; indicatorId: string; payload: BenchmarkPayload; reason: string; source: SourceRef; warnings: AcceptedWarning[] };

export type Submission = SubmissionInput & {
  id: string;
  status: SubmissionStatus;
  submittedBy: string | null;
  submittedByName: string;
  createdAt: string;
  reviewedByName: string | null;
  reviewedAt: string | null;
  reviewNote: string | null;
};

export const STATUS_LABEL: Record<SubmissionStatus, string> = {
  pending: 'Pending review',
  published: 'Published',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
};

export const KIND_TEXT: Record<SubmissionKind, string> = {
  indicator: 'New indicator',
  values: 'Yearly values',
  benchmark: 'Benchmark',
};

export const UNIT_SUGGESTIONS = ['Mt CO₂e', '%', 'TWh', 'PJ', 'GW', 'GW/yr', 'g CO₂/kWh', 'g CO₂/km', 'million', 'thousand', 'kha', 'EUR billion', 'index (2005 = 100)'];

const MAX_POINTS = 200;
const MAX_TEXT = 4000;

// ── small helpers ────────────────────────────────────────────────────────

const blank = (s: unknown) => typeof s !== 'string' || !s.trim();
export const today = () => new Date().toISOString().slice(0, 10);

/** Stable id for a team-added indicator, from its name. */
export function slugId(name: string): string {
  const s = name
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return s ? `team-${s}` : '';
}

const fold = (s: string) => s.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();

/** The indicator that already carries exactly this name (ignoring capitals and extra spaces), if any. */
export function sameNameIndicator(name: string, all: DbIndicator[], selfId?: string): DbIndicator | undefined {
  const n = fold(name);
  if (!n) return undefined;
  const id = slugId(name);
  return all.find((d) => d.id !== selfId && (fold(d.name) === n || (!!id && d.id === id)));
}

/** Years as a short list with ranges: 2015–2017, 2019. */
export function yearList(years: number[]): string {
  const ys = [...new Set(years)].sort((a, b) => a - b);
  const out: string[] = [];
  for (let i = 0; i < ys.length; i++) {
    let j = i;
    while (j + 1 < ys.length && ys[j + 1] === ys[j] + 1) j++;
    out.push(j === i ? String(ys[i]) : j === i + 1 ? `${ys[i]}, ${ys[j]}` : `${ys[i]}–${ys[j]}`);
    i = j;
  }
  return out.join(', ');
}

export const warningKey = (i: { code: string; field?: string }) => `${i.code}|${i.field ?? ''}`;

/**
 * One warning per kind: warnings that share a key (for example two benchmarks
 * that both lie in the past) become one, with their sentences one after the other.
 */
function mergeWarnings(v: Issue[]): Issue[] {
  const out: Issue[] = [];
  const at = new Map<string, Issue>();
  for (const i of v) {
    const prev = i.level === 'warning' ? at.get(warningKey(i)) : undefined;
    if (prev) {
      if (!prev.message.includes(i.message)) prev.message += ` ${i.message}`;
      continue;
    }
    const c = { ...i };
    if (c.level === 'warning') at.set(warningKey(c), c);
    out.push(c);
  }
  return out;
}

function words(s: string): Set<string> {
  return new Set(
    s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !['the', 'and', 'for', 'eu27', 'from', 'with'].includes(w)),
  );
}

/** Indicators whose names share most of their words with `name` (a warning, never a block). */
export function similarIndicators(name: string, all: DbIndicator[], limit = 3): DbIndicator[] {
  const a = words(name);
  if (a.size < 2) return [];
  const scored = all
    .map((d) => {
      const b = words(d.name);
      let inter = 0;
      for (const w of a) if (b.has(w)) inter++;
      return { d, j: inter / (a.size + b.size - inter || 1) };
    })
    .filter((x) => x.j >= 0.5)
    .sort((x, y) => y.j - x.j);
  return scored.slice(0, limit).map((x) => x.d);
}

// ── reading pasted and typed numbers ─────────────────────────────────────
// Lives in ./paste (shared with the entry table); re-exported for callers of this module.

export { readCell, type CellRead } from './paste';

// ── validation ───────────────────────────────────────────────────────────

/** `of` only fits the wording to what the source is for; the checks and their codes are the same. */
export function validateSource(s: Partial<SourceRef> | undefined, of: 'values' | 'benchmark' = 'values'): Issue[] {
  const v: Issue[] = [];
  const e = (field: string, message: string) => v.push({ code: `source-${field}`, level: 'error', field: `source.${field}`, message });
  if (!s) return [{ code: 'source', level: 'error', field: 'source', message: 'Add where the numbers come from.' }];
  if (blank(s.producer)) e('producer', of === 'benchmark' ? 'Name the organisation that set or published the benchmark, e.g. “European Union”.' : 'Name the organisation that produced the figures, e.g. “Eurostat”.');
  if (blank(s.title)) e('title', 'Give the title of the dataset, report or act.');
  if (blank(s.locator)) e('locator', 'Add where in the source: table code, page, article or CELEX number (the EUR-Lex document number).');
  if (blank(s.url)) e('url', 'Add a link to the source, so a reviewer can check it.');
  else if (!/^https?:\/\/\S+\.\S+/.test(s.url!.trim())) e('url', 'The link should start with http:// or https://.');
  if (blank(s.accessed) || !/^\d{4}-\d{2}-\d{2}$/.test(s.accessed!)) e('accessed', 'Give the date you consulted the source.');
  return v;
}

export function validateMeta(m: Partial<IndicatorMeta>, all: DbIndicator[], selfId?: string): Issue[] {
  const v: Issue[] = [];
  const e = (field: string, message: string) => v.push({ code: `meta-${field}`, level: 'error', field: `meta.${field}`, message });
  if (blank(m.name) || m.name!.trim().length < 5) e('name', 'Give the indicator a name of at least five characters.');
  if (blank(m.unit)) e('unit', 'Choose or type the unit, e.g. “Mt CO₂e” or “%”.');
  if (!m.system || !SYSTEMS.some((s) => s.id === m.system)) e('system', 'Choose the system the indicator belongs to.');
  if (m.direction !== 'up' && m.direction !== 'down') e('direction', 'Say whether higher or lower values are better.');
  if (blank(m.description) || m.description!.trim().length < 20) e('description', 'Describe what the indicator measures in a sentence or two (at least 20 characters).');
  // The same name twice blocks: built-in indicators by their name, team-added ones also by their id.
  const same = m.name && !blank(m.name) ? sameNameIndicator(m.name, all, selfId) : undefined;
  if (same) v.push({ code: 'same-name', level: 'error', field: 'meta.name', message: `An indicator with exactly this name already exists: “${same.name}”. Add values to it instead, or choose a different name.` });
  if (m.name && !blank(m.name)) {
    const sim = similarIndicators(m.name, all.filter((d) => d.id !== selfId && d.id !== same?.id));
    if (sim.length) v.push({ code: 'similar-name', level: 'warning', field: 'meta.name', message: `Similar indicators exist: ${sim.map((d) => `“${d.name}”`).join(', ')}. Check that yours is not the same indicator, and say how it differs.` });
  }
  if (m.isShare && m.unit && !m.unit.includes('%')) v.push({ code: 'share-unit', level: 'warning', field: 'meta.unit', message: 'The indicator is marked as measured in %, but the unit has no “%”. Add “%” to the unit, or untick “The indicator is measured in %”.' });
  return v;
}

/** What the checks of the yearly values found; shared by the warnings and by the notes in the table rows. */
interface PointScan {
  errors: Issue[];
  /** Values outside 0–100 of an indicator measured in %. */
  outside: YearValue[];
  /** Values that differ from the value in the database for the same year. */
  changed: { year: number; old: number; value: number }[];
  /** Changes of more than 50 % from one year to the next that involve a submitted value. */
  jumps: { from: number; to: number; a: number; b: number; mine: number }[];
  negative: boolean;
}

function scanPoints(points: YearValue[], ctx: { isShare: boolean; existing: SeriesPoint[] }): PointScan {
  const r: PointScan = { errors: [], outside: [], changed: [], jumps: [], negative: false };
  const seen = new Set<number>();
  for (const p of points) {
    const f = String(p.year);
    if (!Number.isInteger(p.year) || p.year < YEAR_MIN || p.year > YEAR_MAX) r.errors.push({ code: 'year-range', level: 'error', field: f, message: `${p.year} is not a year between ${YEAR_MIN} and ${YEAR_MAX}.` });
    if (!Number.isFinite(p.value)) r.errors.push({ code: 'not-number', level: 'error', field: f, message: `The value for ${p.year} is not a number.` });
    if (seen.has(p.year)) r.errors.push({ code: 'dup-year', level: 'error', field: f, message: `${p.year} is entered twice.` });
    seen.add(p.year);
    if (ctx.isShare && Number.isFinite(p.value) && (p.value < 0 || p.value > 100)) r.outside.push(p);
  }
  if (r.errors.length) return r;
  const old = new Map(ctx.existing.map((p) => [p.year, p.value]));
  for (const p of points) if (old.has(p.year) && old.get(p.year) !== p.value) r.changed.push({ year: p.year, old: old.get(p.year)!, value: p.value });
  const merged = new Map(old);
  for (const p of points) merged.set(p.year, p.value);
  const ys = [...merged.keys()].sort((a, b) => a - b);
  const mine = new Set(points.map((p) => p.year));
  for (let i = 1; i < ys.length; i++) {
    const a = merged.get(ys[i - 1])!, b = merged.get(ys[i])!;
    if (ys[i] - ys[i - 1] !== 1 || !(mine.has(ys[i]) || mine.has(ys[i - 1]))) continue;
    if (Math.abs(a) > 1e-9 && Math.abs(b - a) / Math.abs(a) > 0.5) r.jumps.push({ from: ys[i - 1], to: ys[i], a, b, mine: mine.has(ys[i]) ? ys[i] : ys[i - 1] });
  }
  r.negative = ctx.existing.length > 0 && ctx.existing.every((p) => p.value >= 0) && points.some((p) => p.value < 0);
  return r;
}

/**
 * Check new yearly values against each other and against the values in the
 * database. Each warning is raised once, naming the years it is about.
 */
export function validatePoints(points: YearValue[], ctx: { isShare: boolean; existing: SeriesPoint[] }): Issue[] {
  if (!points.length) return [{ code: 'no-values', level: 'error', field: 'points', message: 'Add at least one value.' }];
  const v: Issue[] = [];
  if (points.length > MAX_POINTS) v.push({ code: 'too-many', level: 'error', field: 'points', message: `A submission can hold at most ${MAX_POINTS} values. Split yours into two submissions.` });
  const r = scanPoints(points, ctx);
  v.push(...r.errors);
  if (r.outside.length) {
    const n = r.outside.length;
    const which = n <= 3 ? r.outside.map((p) => `${p.year}: ${p.value}`).join('; ') : yearList(r.outside.map((p) => p.year));
    v.push({ code: 'share-range', level: 'warning', field: 'points', message: `${n} value${n > 1 ? 's are' : ' is'} outside 0–100, although the indicator is measured in % (${which}). Type 25 % as 25, not as 0.25.` });
  }
  if (v.some((i) => i.level === 'error')) return v;
  const more = (n: number, shown: number) => (n > shown ? `; and ${n - shown} more` : '');
  if (r.changed.length) {
    const n = r.changed.length;
    v.push({ code: 'overwrite', level: 'warning', field: 'points', message: `${n} value${n > 1 ? 's replace' : ' replaces'} a value in the database (${r.changed.slice(0, 4).map((p) => `${p.year}: ${p.old} → ${p.value}`).join('; ')}${more(n, 4)}).` });
  }
  if (r.jumps.length) v.push({ code: 'jump', level: 'warning', field: 'points', message: `Change of more than 50 % from one year to the next (${r.jumps.slice(0, 3).map((j) => `${j.from}→${j.to}: ${j.a} → ${j.b}`).join('; ')}${more(r.jumps.length, 3)}). Check the unit and the decimal separator.` });
  if (r.negative) v.push({ code: 'sign', level: 'warning', field: 'points', message: 'Some values are negative, but all values in the database are zero or positive. Check the sign.' });
  return v;
}

/**
 * Short notes for single rows of the entry table: the years that the warnings
 * of `validatePoints` are about. The warning itself is explained once, on the
 * last step; these notes only show where to look.
 */
export function pointHints(points: YearValue[], ctx: { isShare: boolean; existing: SeriesPoint[] }): Map<number, string> {
  const r = scanPoints(points, ctx);
  const m = new Map<number, string>();
  const add = (y: number, t: string) => m.set(y, m.has(y) ? `${m.get(y)} · ${t}` : t);
  for (const p of r.outside) add(p.year, 'Outside 0–100 for an indicator measured in %');
  for (const j of r.jumps) add(j.mine, j.mine === j.to ? `Jump from ${j.a} (${j.from}) to ${j.b}: typing error?` : `Jump from ${j.a} to ${j.b} (${j.to}): typing error?`);
  return m;
}

export function validateBenchmark(b: Partial<BenchmarkInput>, ctx: { isShare: boolean; lastYear: number | null }): Issue[] {
  const v: Issue[] = [];
  const e = (field: string, message: string) => v.push({ code: `bm-${field}`, level: 'error', field: `bm.${field}`, message });
  if (!Number.isInteger(b.year) || b.year! < 2000 || b.year! > YEAR_MAX) e('year', `Give the year of the benchmark, between 2000 and ${YEAR_MAX}, for example 2030.`);
  if (!Number.isFinite(b.value)) e('value', 'Give the benchmark value as a number, in the unit of the indicator.');
  if (blank(b.label)) e('label', 'Give a short label, e.g. “RED III target 2030”.');
  if (!b.kind) e('kind', 'Choose the type of benchmark.');
  if (blank(b.description)) e('description', 'Describe in one sentence what the benchmark is and how it was calculated.');
  else if (b.description!.trim().length < 15) e('description', 'Write a full sentence about the benchmark (at least 15 characters).');
  const which = Number.isInteger(b.year) ? `The benchmark for ${b.year}` : 'The benchmark';
  if (Number.isInteger(b.year) && ctx.lastYear != null && b.year! <= ctx.lastYear) v.push({ code: 'bm-past', level: 'warning', field: 'bm.year', message: `${which} is not later than the latest year with a value (${ctx.lastYear}). It is shown but gets no score.` });
  if (ctx.isShare && Number.isFinite(b.value) && (b.value! < 0 || b.value! > 100)) v.push({ code: 'bm-share', level: 'warning', field: 'bm.value', message: `${which} (${b.value}) is outside 0–100, although the indicator is measured in %. Type 25 % as 25.` });
  return v;
}

const REASON_ASK: Record<SubmissionKind, string> = {
  indicator: 'Say in one line why this indicator should be added.',
  values: 'Say in one line why you are making this change, e.g. “Eurostat published the 2024 values”.',
  benchmark: 'Say in one line why this benchmark should be added.',
};

/** Every issue for a submission. `all` = the indicators as currently shown (built + overlay). */
export function validateSubmission(s: SubmissionInput, all: DbIndicator[]): Issue[] {
  const v: Issue[] = [];
  if (blank(s.reason)) v.push({ code: 'reason', level: 'error', field: 'reason', message: REASON_ASK[s.kind] ?? REASON_ASK.values });
  else if (s.reason.trim().length < 10) v.push({ code: 'reason', level: 'error', field: 'reason', message: 'Please write a little more (at least 10 characters).' });
  for (const [t, name] of [[s.reason, 'The reason'], [s.source?.title, 'The title of the source'], [s.source?.locator, '“Where in the source”']] as const) {
    if (typeof t === 'string' && t.length > MAX_TEXT) v.push({ code: 'too-long', level: 'error', message: `${name} is longer than ${MAX_TEXT.toLocaleString('en-GB')} characters. Shorten it.` });
  }
  v.push(...validateSource(s.source, s.kind === 'benchmark' ? 'benchmark' : 'values'));
  if (s.kind === 'indicator') {
    const p = s.payload;
    v.push(...validateMeta(p?.meta ?? {}, all));
    if (s.indicatorId !== slugId(p?.meta?.name ?? '')) v.push({ code: 'id', level: 'error', message: 'Something went wrong with the name of the indicator. Change the name slightly and try again.' });
    if (p?.points?.length) v.push(...validatePoints(p.points, { isShare: !!p.meta?.isShare, existing: [] }));
    const last = p?.points?.length ? Math.max(...p.points.map((q) => q.year)) : null;
    for (const b of p?.benchmarks ?? []) v.push(...validateBenchmark(b, { isShare: !!p.meta?.isShare, lastYear: last }));
  } else {
    const ind = all.find((d) => d.id === s.indicatorId);
    if (!ind) return [...v, { code: 'unknown-indicator', level: 'error', message: 'This indicator is not in the database. The link may be old, or the indicator was a submission that has been withdrawn or rejected.' }];
    if (s.kind === 'values') v.push(...validatePoints(s.payload?.points ?? [], { isShare: ind.isShare, existing: ind.series }));
    else v.push(...validateBenchmark(s.payload?.benchmark ?? {}, { isShare: ind.isShare, lastYear: ind.series.at(-1)?.year ?? null }));
  }
  return mergeWarnings(v);
}

/** How short an explanation of a warning may be. */
export const MIN_EXPLANATION = 5;

/** Errors left, and warnings not yet explained by the author. */
export function blocking(issues: Issue[], accepted: AcceptedWarning[]): { errors: Issue[]; unexplained: Issue[] } {
  const ok = new Set(accepted.filter((a) => a.explanation.trim().length >= MIN_EXPLANATION).map(warningKey));
  return {
    errors: issues.filter((i) => i.level === 'error'),
    unexplained: issues.filter((i) => i.level === 'warning' && !ok.has(warningKey(i))),
  };
}

// ── overlay on the built dataset ─────────────────────────────────────────

const sourceText = (s: SourceRef) => `${s.producer} — ${s.title} (${s.locator}; accessed ${s.accessed})`;

/** The built file behind an overlaid one, so that a view can still say what was in the database before. */
const BUILT = new WeakMap<IndicatorDatabaseFile, IndicatorDatabaseFile>();
export const builtFileOf = (file: IndicatorDatabaseFile): IndicatorDatabaseFile => BUILT.get(file) ?? file;

/**
 * Apply submissions, oldest first, to a copy of the built file. Published ones
 * always; pending ones when `includePending` (marked as such). Rejected and
 * withdrawn ones never.
 */
export function applySubmissions(file: IndicatorDatabaseFile, subs: Submission[], includePending: boolean): IndicatorDatabaseFile {
  const live = subs
    .filter((s) => s.status === 'published' || (includePending && s.status === 'pending'))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  if (!live.length) return file;
  const built = builtFileOf(file);
  const ind = file.indicators.map((d) => ({ ...d, series: [...d.series], benchmarks: [...d.benchmarks] }));
  const byId = new Map(ind.map((d) => [d.id, d]));
  const mark = (s: Submission): TeamMark => ({ submissionId: s.id, status: s.status === 'published' ? 'published' : 'pending', by: s.submittedByName, at: s.createdAt.slice(0, 10) });
  // A new indicator is submitted with one source, that of its yearly values. Its benchmarks may come
  // from elsewhere (the form asks the author to name that in the description), so the source line of
  // such a benchmark says what the reference is, and does not pass it off as the benchmark's source.
  const addBench = (d: DbIndicator, b: BenchmarkInput, s: Submission, n: number) =>
    d.benchmarks.push({
      id: `team-${s.id.slice(0, 8)}-${n}`, year: b.year, value: b.value, kind: b.kind, label: b.label,
      description: b.description,
      source: s.kind === 'indicator' ? `see the description of the benchmark. The yearly values of the indicator come from ${sourceText(s.source)}` : sourceText(s.source),
      sourceUrl: s.source.url, defaultOn: b.defaultOn, team: mark(s),
    } as Benchmark);
  const setPoints = (d: DbIndicator, pts: YearValue[], s: Submission) => {
    const m = new Map(d.series.map((p) => [p.year, p]));
    for (const p of pts) m.set(p.year, { year: p.year, value: p.value, team: mark(s) });
    d.series = [...m.values()].sort((a, b) => a.year - b.year);
  };
  for (const s of live) {
    if (s.kind === 'indicator') {
      if (byId.has(s.indicatorId)) continue;
      const m = s.payload.meta;
      const d: DbIndicator = {
        id: s.indicatorId, code: m.code || undefined, name: m.name, unit: m.unit, direction: m.direction as 'up' | 'down',
        description: m.description, source: sourceText(s.source), sourceUrl: s.source.url, group: 'team', provisional: true,
        isShare: m.isShare, system: m.system as SystemId, systemBasis: 'category', locations: [], series: [], benchmarks: [],
        projections: [], scenarioPoints: [], team: mark(s),
      };
      setPoints(d, s.payload.points, s);
      s.payload.benchmarks.forEach((b, i) => addBench(d, b, s, i));
      ind.push(d);
      byId.set(d.id, d);
    } else {
      const d = byId.get(s.indicatorId);
      if (!d) continue;
      if (s.kind === 'values') setPoints(d, s.payload.points, s);
      else addBench(d, s.payload.benchmark, s, 0);
    }
  }
  const out = { ...file, indicators: ind };
  BUILT.set(out, built);
  return out;
}

/**
 * The yearly values of an indicator as they are in the database without one
 * submission: the built data plus what was published before it. Used by the
 * review list to show "in the database now → new".
 */
export function seriesBefore(file: IndicatorDatabaseFile, subs: Submission[], s: Submission): SeriesPoint[] {
  const others = subs.filter((t) => t.id !== s.id && t.status === 'published' && (s.status === 'pending' || t.createdAt < s.createdAt));
  return applySubmissions(builtFileOf(file), others, false).indicators.find((d) => d.id === s.indicatorId)?.series ?? [];
}

/** Submissions that concern one indicator, newest first (its history). */
export const historyOf = (subs: Submission[], id: string) => subs.filter((s) => s.indicatorId === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
