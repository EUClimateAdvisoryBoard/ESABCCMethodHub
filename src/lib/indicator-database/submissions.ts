/**
 * M · 57 — Indicator Database: team submissions (shared by page and API).
 * ------------------------------------------------------------------------
 * Analysts add indicators, yearly values and benchmarks from the page, without
 * Excel or code. Every submission is one change set: a plain-language reason,
 * a structured source (producer, title, URL, locator, date accessed) and the
 * change itself. Submissions are append-only (table `idb_submissions`,
 * migration 092): pending → published or rejected by a reviewer, or withdrawn
 * by the author. Nothing is deleted, so every change stays visible and can be
 * undone by withdrawing it.
 *
 * The design follows patterns from data-entry platforms studied for this
 * module (December 2026): structured provenance per value (Our World in Data
 * origins, Wikidata references), error/warning severities where a warning
 * can be accepted with an explanation (Eurostat validation, DHIS2), approval
 * states (DHIS2), deprecate-not-delete (Wikidata), change sets with a reason
 * (OpenStreetMap), and a paste-then-preview import that never blanks an
 * unreadable cell silently (Flatfile/OneSchema; the anti-pattern is Baserow).
 *
 * The same validators run in the browser (instant feedback) and in the API
 * route (the authority), so a submission cannot bypass them.
 */
import {
  SYSTEMS, type Benchmark, type BenchmarkKind, type DbIndicator, type IndicatorDatabaseFile,
  type SeriesPoint, type SystemId, type TeamMark,
} from './types';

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

export const YEAR_MIN = 1950;
export const YEAR_MAX = 2100;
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

// ── paste from Excel ─────────────────────────────────────────────────────

const MISSING = new Set(['', '-', '–', '—', ':', '..', '...', 'n/a', 'na', 'n.a.', 'nan', '#n/a', 'null']);

export type CellRead = { ok: true; value: number; stripped?: string } | { ok: false; missing: true } | { ok: false; missing: false; text: string };

/** Read one pasted cell: decimal comma or point, thousands separators, %, € and units stripped. */
export function readCell(raw: string): CellRead {
  const t = raw.replace(/ | /g, ' ').trim();
  if (MISSING.has(t.toLowerCase())) return { ok: false, missing: true };
  const symbols = t.match(/[%€$£]|[a-zA-Z][a-zA-Z₂/ ]*$/)?.[0];
  let s = t.replace(/[%€$£]/g, '').replace(/\s*[a-zA-Z][a-zA-Z₂/ ]*$/, '').replace(/[\s']/g, '');
  if (/^\(.*\)$/.test(s)) s = `-${s.slice(1, -1)}`;
  s = s.replace(/^−/, '-');
  const hasDot = s.includes('.'), hasComma = s.includes(',');
  if (hasDot && hasComma) {
    // The separator that comes last is the decimal one.
    s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  } else if (hasComma) {
    s = /^-?\d{1,3}(,\d{3})+$/.test(s) && s.split(',').length > 2 ? s.replace(/,/g, '') : s.replace(',', '.');
  }
  if (!/^-?(\d+\.?\d*|\.\d+)(e-?\d+)?$/i.test(s)) return { ok: false, missing: false, text: t };
  const v = Number(s);
  if (!Number.isFinite(v)) return { ok: false, missing: false, text: t };
  return symbols ? { ok: true, value: v, stripped: symbols.trim() } : { ok: true, value: v };
}

export interface PasteResult {
  points: YearValue[];
  /** Cells that could not be read; never dropped silently. */
  problems: { year: number | null; text: string; message: string }[];
  /** Plain-language notes on what was done (shown to the user). */
  notes: string[];
  /** True when the block had no year row/column and `firstYear` was used. */
  usedFirstYear: boolean;
  needsFirstYear: boolean;
}

const isYear = (c: CellRead) => c.ok && Number.isInteger(c.value) && c.value >= YEAR_MIN && c.value <= YEAR_MAX;

/**
 * Parse a block pasted from Excel. Accepts two rows (years, values), two
 * columns (year, value), or a single row/column of values (then `firstYear`
 * says which year the first value belongs to).
 */
export function parsePaste(text: string, firstYear?: number): PasteResult {
  const rows = text
    .replace(/\r/g, '')
    .split('\n')
    .map((l) => (l.includes('\t') ? l.split('\t') : l.split(/;|\s{2,}/)))
    .filter((r) => r.some((c) => c.trim()));
  const out: PasteResult = { points: [], problems: [], notes: [], usedFirstYear: false, needsFirstYear: false };
  if (!rows.length) return out;
  let pairs: { year: number | null; cell: string }[] = [];
  const nCols = Math.max(...rows.map((r) => r.length));
  const allYears = (cells: string[]) => cells.filter((c) => c.trim()).every((c) => isYear(readCell(c))) && cells.filter((c) => c.trim()).length >= 1;
  if (rows.length === 2 && nCols > 2 && allYears(rows[0])) {
    pairs = rows[0].map((y, i) => ({ year: y.trim() ? (readCell(y) as { value: number }).value : null, cell: rows[1][i] ?? '' })).filter((p) => p.year != null);
  } else if (nCols === 2 && rows.length >= 1 && allYears(rows.map((r) => r[0] ?? ''))) {
    pairs = rows.map((r) => ({ year: (readCell(r[0]) as { value: number }).value, cell: r[1] ?? '' }));
  } else if (rows.length === 1 && nCols === 1 && rows[0][0].trim().split(/\s+/).length > 1) {
    // A single line separated by single spaces.
    return parsePaste(rows[0][0].trim().split(/\s+/).join('\t'), firstYear);
  } else {
    const cells = rows.length === 1 ? rows[0] : rows.map((r) => r[0] ?? '');
    if (!firstYear) {
      out.needsFirstYear = true;
      return out;
    }
    out.usedFirstYear = true;
    pairs = cells.map((c, i) => ({ year: firstYear + i, cell: c }));
  }
  const stripped = new Map<string, number>();
  let missing = 0;
  const seen = new Set<number>();
  for (const p of pairs) {
    const r = readCell(p.cell);
    if (r.ok) {
      if (p.year != null && seen.has(p.year)) {
        out.problems.push({ year: p.year, text: p.cell, message: `${p.year} appears twice in the pasted block.` });
        continue;
      }
      if (p.year != null) seen.add(p.year);
      out.points.push({ year: p.year!, value: r.value });
      if (r.stripped) stripped.set(r.stripped, (stripped.get(r.stripped) ?? 0) + 1);
    } else if (r.missing) {
      missing++;
    } else {
      out.problems.push({ year: p.year, text: r.text, message: `“${r.text}” is not a number. Leave the cell empty or type a number.` });
    }
  }
  for (const [sym, n] of stripped) out.notes.push(`Removed “${sym}” from ${n} cell${n > 1 ? 's' : ''}.`);
  if (missing) out.notes.push(`${missing} empty or “not available” cell${missing > 1 ? 's were' : ' was'} skipped (no value is stored for those years).`);
  out.points.sort((a, b) => a.year - b.year);
  return out;
}

// ── validation ───────────────────────────────────────────────────────────

export function validateSource(s: Partial<SourceRef> | undefined): Issue[] {
  const v: Issue[] = [];
  const e = (field: string, message: string) => v.push({ code: `source-${field}`, level: 'error', field: `source.${field}`, message });
  if (!s) return [{ code: 'source', level: 'error', field: 'source', message: 'Add where the numbers come from.' }];
  if (blank(s.producer)) e('producer', 'Name the organisation that produced the figures, e.g. “Eurostat”.');
  if (blank(s.title)) e('title', 'Give the title of the dataset, report or act.');
  if (blank(s.locator)) e('locator', 'Add where in the source: table code, page, article or CELEX number.');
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
  const id = slugId(m.name ?? '');
  if (id && all.some((d) => d.id === id && d.id !== selfId)) e('name', 'An indicator with this name already exists. Add values to it instead, or choose a distinct name.');
  if (m.name && !blank(m.name)) {
    const sim = similarIndicators(m.name, all.filter((d) => d.id !== selfId));
    if (sim.length) v.push({ code: 'similar-name', level: 'warning', field: 'meta.name', message: `Similar indicators exist: ${sim.map((d) => `“${d.name}”`).join(', ')}. Check it is not the same indicator.` });
  }
  if (m.isShare && m.unit && !m.unit.includes('%')) v.push({ code: 'share-unit', level: 'warning', field: 'meta.unit', message: 'The indicator is marked as a share, but the unit has no “%”.' });
  return v;
}

/** Check new yearly values against each other and against the stored series. */
export function validatePoints(points: YearValue[], ctx: { isShare: boolean; existing: SeriesPoint[] }): Issue[] {
  const v: Issue[] = [];
  if (!points.length) return [{ code: 'no-values', level: 'error', field: 'points', message: 'Add at least one value.' }];
  if (points.length > MAX_POINTS) v.push({ code: 'too-many', level: 'error', field: 'points', message: `At most ${MAX_POINTS} values per submission.` });
  const seen = new Set<number>();
  for (const p of points) {
    const f = String(p.year);
    if (!Number.isInteger(p.year) || p.year < YEAR_MIN || p.year > YEAR_MAX) v.push({ code: 'year-range', level: 'error', field: f, message: `${p.year} is not a year between ${YEAR_MIN} and ${YEAR_MAX}.` });
    if (!Number.isFinite(p.value)) v.push({ code: 'not-number', level: 'error', field: f, message: `The value for ${p.year} is not a number.` });
    if (seen.has(p.year)) v.push({ code: 'dup-year', level: 'error', field: f, message: `${p.year} is entered twice.` });
    seen.add(p.year);
    if (ctx.isShare && Number.isFinite(p.value) && (p.value < 0 || p.value > 100)) v.push({ code: 'share-range', level: 'warning', field: f, message: `${p.year}: ${p.value} is outside 0–100 for a share in %. Shares are stored on the 0–100 scale (25 % = 25).` });
  }
  if (v.some((i) => i.level === 'error')) return v;
  const old = new Map(ctx.existing.map((p) => [p.year, p.value]));
  const changed = points.filter((p) => old.has(p.year) && old.get(p.year) !== p.value);
  if (changed.length) {
    v.push({ code: 'overwrite', level: 'warning', field: 'points', message: `${changed.length} value${changed.length > 1 ? 's' : ''} replace${changed.length > 1 ? '' : 's'} a stored value (${changed.slice(0, 4).map((p) => `${p.year}: ${old.get(p.year)} → ${p.value}`).join('; ')}${changed.length > 4 ? '; …' : ''}).` });
  }
  const merged = new Map(old);
  for (const p of points) merged.set(p.year, p.value);
  const ys = [...merged.keys()].sort((a, b) => a - b);
  const mine = new Set(points.map((p) => p.year));
  const jumps: string[] = [];
  for (let i = 1; i < ys.length; i++) {
    const a = merged.get(ys[i - 1])!, b = merged.get(ys[i])!;
    if (ys[i] - ys[i - 1] !== 1 || !(mine.has(ys[i]) || mine.has(ys[i - 1]))) continue;
    if (Math.abs(a) > 1e-9 && Math.abs(b - a) / Math.abs(a) > 0.5) jumps.push(`${ys[i - 1]}→${ys[i]}: ${a} → ${b}`);
  }
  if (jumps.length) v.push({ code: 'jump', level: 'warning', field: 'points', message: `Change of more than 50 % from one year to the next (${jumps.slice(0, 3).join('; ')}${jumps.length > 3 ? '; …' : ''}). Check the unit and the decimal separator.` });
  const allNonNeg = ctx.existing.length > 0 && ctx.existing.every((p) => p.value >= 0);
  if (allNonNeg && points.some((p) => p.value < 0)) v.push({ code: 'sign', level: 'warning', field: 'points', message: 'Some values are negative, but every stored value is positive.' });
  return v;
}

export function validateBenchmark(b: Partial<BenchmarkInput>, ctx: { isShare: boolean; lastYear: number | null }): Issue[] {
  const v: Issue[] = [];
  const e = (field: string, message: string) => v.push({ code: `bm-${field}`, level: 'error', field: `bm.${field}`, message });
  if (!Number.isInteger(b.year) || b.year! < 2000 || b.year! > YEAR_MAX) e('year', 'Give the target year, e.g. 2030.');
  if (!Number.isFinite(b.value)) e('value', 'Give the benchmark value as a number, in the unit of the indicator.');
  if (blank(b.label)) e('label', 'Give a short label, e.g. “Fit for 55 MIX 2030”.');
  if (!b.kind) e('kind', 'Choose what kind of benchmark this is.');
  if (blank(b.description) || b.description!.trim().length < 15) e('description', 'Say in a sentence what the benchmark is and how it was derived.');
  if (Number.isInteger(b.year) && ctx.lastYear != null && b.year! <= ctx.lastYear) v.push({ code: 'bm-past', level: 'warning', field: 'bm.year', message: `${b.year} is not after the latest value (${ctx.lastYear}); this benchmark will not be scored.` });
  if (ctx.isShare && Number.isFinite(b.value) && (b.value! < 0 || b.value! > 100)) v.push({ code: 'bm-share', level: 'warning', field: 'bm.value', message: 'The value is outside 0–100 for a share in %.' });
  return v;
}

/** Every issue for a submission. `all` = the indicators as currently shown (built + overlay). */
export function validateSubmission(s: SubmissionInput, all: DbIndicator[]): Issue[] {
  const v: Issue[] = [];
  if (blank(s.reason) || s.reason.trim().length < 10) v.push({ code: 'reason', level: 'error', field: 'reason', message: 'Say in one line why you make this change, e.g. “Eurostat published the 2024 values”.' });
  for (const t of [s.reason, s.source?.title, s.source?.locator]) if (typeof t === 'string' && t.length > MAX_TEXT) v.push({ code: 'too-long', level: 'error', message: 'A text field is too long.' });
  v.push(...validateSource(s.source));
  if (s.kind === 'indicator') {
    const p = s.payload;
    v.push(...validateMeta(p?.meta ?? {}, all));
    if (s.indicatorId !== slugId(p?.meta?.name ?? '')) v.push({ code: 'id', level: 'error', message: 'The indicator id does not match its name.' });
    if (p?.points?.length) v.push(...validatePoints(p.points, { isShare: !!p.meta?.isShare, existing: [] }));
    const last = p?.points?.length ? Math.max(...p.points.map((q) => q.year)) : null;
    for (const b of p?.benchmarks ?? []) v.push(...validateBenchmark(b, { isShare: !!p.meta?.isShare, lastYear: last }));
  } else {
    const ind = all.find((d) => d.id === s.indicatorId);
    if (!ind) return [...v, { code: 'unknown-indicator', level: 'error', message: `No indicator with the id “${s.indicatorId}”.` }];
    if (s.kind === 'values') v.push(...validatePoints(s.payload?.points ?? [], { isShare: ind.isShare, existing: ind.series }));
    else v.push(...validateBenchmark(s.payload?.benchmark ?? {}, { isShare: ind.isShare, lastYear: ind.series.at(-1)?.year ?? null }));
  }
  return v;
}

export const warningKey = (i: { code: string; field?: string }) => `${i.code}|${i.field ?? ''}`;

/** Errors left, and warnings not yet explained by the author. */
export function blocking(issues: Issue[], accepted: AcceptedWarning[]): { errors: Issue[]; unexplained: Issue[] } {
  const ok = new Set(accepted.filter((a) => a.explanation.trim().length >= 5).map(warningKey));
  return {
    errors: issues.filter((i) => i.level === 'error'),
    unexplained: issues.filter((i) => i.level === 'warning' && !ok.has(warningKey(i))),
  };
}

// ── overlay on the built dataset ─────────────────────────────────────────

const sourceText = (s: SourceRef) => `${s.producer} — ${s.title} (${s.locator}; accessed ${s.accessed})`;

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
  const ind = file.indicators.map((d) => ({ ...d, series: [...d.series], benchmarks: [...d.benchmarks] }));
  const byId = new Map(ind.map((d) => [d.id, d]));
  const mark = (s: Submission): TeamMark => ({ submissionId: s.id, status: s.status === 'published' ? 'published' : 'pending', by: s.submittedByName, at: s.createdAt.slice(0, 10) });
  const addBench = (d: DbIndicator, b: BenchmarkInput, s: Submission, n: number) =>
    d.benchmarks.push({
      id: `team-${s.id.slice(0, 8)}-${n}`, year: b.year, value: b.value, kind: b.kind, label: b.label,
      description: b.description, source: sourceText(s.source), sourceUrl: s.source.url, defaultOn: b.defaultOn, team: mark(s),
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
  return { ...file, indicators: ind };
}

/** Submissions that concern one indicator, newest first (its history). */
export const historyOf = (subs: Submission[], id: string) => subs.filter((s) => s.indicatorId === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
