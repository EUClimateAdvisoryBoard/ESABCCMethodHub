/**
 * M · 57 — Indicator Database: reading what a user pastes from Excel.
 * -------------------------------------------------------------------
 * Pure functions behind the entry table of "Add or update data"
 * (src/components/indicator-database/DataGrid.tsx). They turn a clipboard
 * block into years and values without the user having to tidy it first:
 *
 *   • years down a column with values beside them (with or without a header row);
 *   • years across a row with values below (the layout of most Eurostat tables);
 *   • one row or column of values only (the years are typed afterwards);
 *   • a table with several series (the user then chooses one).
 *
 * Numbers are read with decimal points or decimal commas, thousands
 * separators, %, currency signs, units and Eurostat flags such as "(p)".
 * The decimal separator is worked out for the block as a whole, because a
 * single cell like "1,234" cannot be read safely on its own.
 *
 * Rule that every function here keeps: nothing is dropped or changed
 * silently. Cells that cannot be read are returned as they were typed, so the
 * table can show them in red; what was skipped or converted is reported in
 * plain-language notes.
 *
 * Checked by scripts/indicator-database/check_paste.ts.
 * AI-compiled — pending Secretariat verification.
 */

export const YEAR_MIN = 1950;
export const YEAR_MAX = 2100;

export type Decimal = '.' | ',';

export type CellRead =
  | { ok: true; value: number; stripped?: string }
  | { ok: false; missing: true }
  | { ok: false; missing: false; text: string };

// ── one cell ─────────────────────────────────────────────────────────────

const MISSING = new Set(['', '-', '–', '—', ':', '..', '...', '…', 'n/a', 'na', 'n.a.', 'nan', '#n/a', 'null', 'none']);

/** Empty, or one of the usual "not available" marks (":" with a flag is Eurostat's). */
export function isMissing(raw: string): boolean {
  const t = raw.replace(/[   ]/g, ' ').trim().toLowerCase();
  return MISSING.has(t) || /^:\s*\(?[a-z]{1,3}\)?$/.test(t);
}

/** The digits and separators of a cell, with what was taken off around them. */
function core(raw: string): { s: string; stripped: string[]; text: string } {
  const text = raw.replace(/[   ]/g, ' ').trim();
  const stripped: string[] = [];
  let s = text;
  // A flag in brackets after the number: "49.4 (p)", "352,9 (e)".
  const flag = s.match(/\s*\(([a-zA-Z]{1,3})\)$/);
  if (flag && /\d/.test(s.slice(0, flag.index))) {
    stripped.push(`(${flag[1]})`);
    s = s.slice(0, flag.index);
  }
  const sym = s.match(/[%€$£]/g);
  if (sym) {
    stripped.push(...new Set(sym));
    s = s.replace(/[%€$£]/g, '');
  }
  // A unit or a flag letter after the number: "412 Mt", "49.4 p". Not an exponent ("1e5").
  const unit = s.match(/\s*([a-zA-Z][a-zA-Z₂²³/ ]*)$/);
  if (unit && /\d/.test(s.slice(0, unit.index))) {
    stripped.push(unit[1].trim());
    s = s.slice(0, unit.index);
  }
  s = s.replace(/[\s'’]/g, '');
  if (/^\(.*\)$/.test(s)) s = `-${s.slice(1, -1)}`; // accounting style: (12.5) = −12.5
  s = s.replace(/^[−–]/, '-').replace(/^\+/, '');
  return { s, stripped, text };
}

const PLAIN = /^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;

/**
 * Read one cell. With `decimal` the separators are taken as given (the other
 * one is a thousands separator and must sit in groups of three); without it
 * the cell is read on its own, where a single comma counts as a decimal comma.
 */
export function readCell(raw: string, decimal?: Decimal): CellRead {
  if (isMissing(raw)) return { ok: false, missing: true };
  const { stripped, text } = core(raw);
  let { s } = core(raw);
  const bad: CellRead = { ok: false, missing: false, text };
  const hasDot = s.includes('.'), hasComma = s.includes(',');
  if (decimal) {
    const thou = decimal === '.' ? ',' : '.';
    if (s.includes(thou)) {
      const [int] = s.split(decimal);
      const grouped = thou === ',' ? /^-?\d{1,3}(,\d{3})+$/ : /^-?\d{1,3}(\.\d{3})+$/;
      if (!grouped.test(int)) return bad;
      s = s.split(thou).join('');
    }
    if (s.split(decimal).length > 2) return bad;
    if (decimal === ',') s = s.replace(',', '.');
  } else if (hasDot && hasComma) {
    // The separator that comes last is the decimal one.
    s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  } else if (hasComma) {
    s = /^-?\d{1,3}(,\d{3}){2,}$/.test(s) ? s.replace(/,/g, '') : s.replace(',', '.');
  } else if (/^-?\d{1,3}(\.\d{3}){2,}$/.test(s)) {
    s = s.replace(/\./g, ''); // 1.234.567: the points can only be thousands separators
  }
  if (!PLAIN.test(s)) return bad;
  const v = Number(s);
  if (!Number.isFinite(v)) return bad;
  return stripped.length ? { ok: true, value: v, stripped: stripped.join(' ') } : { ok: true, value: v };
}

/** A number as it is written back into the table: plain digits with a decimal point. */
export function canonical(v: number): string {
  return Number.isInteger(v) || Math.abs(v) >= 1e15 ? String(v) : String(Number(v.toPrecision(12)));
}

/** The year a cell holds ("2019", "2019 (p)", "2019p"), or null. */
export function yearOf(raw: string): number | null {
  const m = raw.replace(/[   ]/g, ' ').trim().match(/^(\d{4})\s*(?:\([a-zA-Z]{1,3}\)|[a-zA-Z]{1,2})?$/);
  if (!m) return null;
  const y = Number(m[1]);
  return y >= YEAR_MIN && y <= YEAR_MAX ? y : null;
}

// ── the decimal separator of a block ─────────────────────────────────────

export interface NumberFormat {
  decimal: Decimal;
  /**
   * True when the block does not settle the question: every separator is a
   * single one followed by exactly three digits ("1,234"), which reads as
   * 1.234 or as 1234. The table then says how it read them and offers to switch.
   */
  ambiguous: boolean;
  /** A cell that shows the ambiguity, as pasted. */
  example?: string;
}

function roughness(cells: string[], decimal: Decimal): number | null {
  const vs: number[] = [];
  for (const c of cells) {
    const r = readCell(c, decimal);
    if (r.ok) vs.push(r.value);
    else if (!r.missing) return null;
  }
  let sum = 0;
  for (let i = 1; i < vs.length; i++) {
    const a = Math.abs(vs[i - 1]), b = Math.abs(vs[i]);
    if (a > 0 && b > 0) sum += Math.abs(Math.log(b / a));
  }
  return sum;
}

/** Work out which separator is the decimal one for a whole series of cells. */
export function inferDecimal(cells: string[]): NumberFormat {
  let dot = 0, comma = 0;
  const open: string[] = [];
  for (const raw of cells) {
    if (isMissing(raw)) continue;
    const s = core(raw).s.replace(/e[+-]?\d+$/i, '');
    const nd = s.split('.').length - 1, nc = s.split(',').length - 1;
    if (nd && nc) {
      if (s.lastIndexOf(',') > s.lastIndexOf('.')) comma++;
      else dot++;
    } else if (nd || nc) {
      const sep: Decimal = nd ? '.' : ',';
      const vote = (d: Decimal) => (d === '.' ? dot++ : comma++);
      if (nd + nc > 1) vote(sep === '.' ? ',' : '.'); // repeated: a thousands separator
      else {
        const [int, frac] = s.replace('-', '').split(sep);
        if (frac.length !== 3 || int === '' || int === '0' || int.length > 3) vote(sep);
        else open.push(raw.trim());
      }
    }
  }
  if (dot !== comma) return { decimal: dot > comma ? '.' : ',', ambiguous: false };
  if (!open.length) return { decimal: '.', ambiguous: dot > 0 };
  // Only cells like "1,234". If one reading makes the series much smoother, take it
  // (950 → 1,020 is a small step as 1020 and a collapse as 1.02).
  const sep: Decimal = open.some((c) => c.includes(',')) ? ',' : '.';
  const other: Decimal = sep === ',' ? '.' : ',';
  const asDecimal = roughness(cells, sep), asThousands = roughness(cells, other);
  if (asDecimal != null && asThousands != null && Math.abs(asDecimal - asThousands) > 2) {
    return { decimal: asDecimal < asThousands ? sep : other, ambiguous: false };
  }
  if (asDecimal == null && asThousands != null) return { decimal: other, ambiguous: false };
  return { decimal: sep, ambiguous: true, example: open[0] };
}

// ── the clipboard block ──────────────────────────────────────────────────

/** One number written with spaces between the thousands ("1 234 567,8"), not several cells. */
const GROUPED = /^[-−(]?\d{1,3}(\s\d{3})+([.,]\d+)?\)?\s*[%a-zA-Z()]*$/;

/** Split clipboard text into rows of trimmed cells (tabs from Excel; quoted cells may hold line breaks). */
export function splitBlock(text: string): string[][] {
  const src = text.replace(/\r\n?/g, '\n');
  let rows: string[][] = [];
  if (src.includes('\t')) {
    let row: string[] = [], cell = '', quoted = false;
    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      if (quoted) {
        if (ch === '"' && src[i + 1] === '"') { cell += '"'; i++; }
        else if (ch === '"') quoted = false;
        else cell += ch === '\n' ? ' ' : ch;
      } else if (ch === '"' && cell === '') quoted = true;
      else if (ch === '\t') { row.push(cell); cell = ''; }
      else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  } else {
    const lines = src.split('\n').filter((l) => l.trim());
    if (lines.some((l) => l.includes(';'))) rows = lines.map((l) => l.split(';'));
    else if (lines.length > 1 && lines.every((l) => /^\s*\d{4}\s*,\s*[^,]+$/.test(l))) rows = lines.map((l) => [l.slice(0, l.indexOf(',')), l.slice(l.indexOf(',') + 1)]);
    else if (lines.every((l) => !/\s/.test(l.trim()) || GROUPED.test(l.trim()))) rows = lines.map((l) => [l]);
    else {
      const tokens = lines.map((l) => l.trim().split(/\s+/));
      const same = tokens.every((t) => t.length === tokens[0].length);
      rows = lines.length === 1 || (same && tokens[0].length > 1) ? tokens : lines.map((l) => [l]);
    }
  }
  rows = rows.map((r) => r.map((c) => c.replace(/[   ]/g, ' ').trim())).filter((r) => r.some((c) => c));
  const width = Math.max(0, ...rows.map((r) => r.length));
  rows = rows.map((r) => [...r, ...Array<string>(width - r.length).fill('')]);
  // Columns that are empty throughout (merged or spacer cells) carry nothing.
  const keep = Array.from({ length: width }, (_, j) => rows.some((r) => r[j]));
  return rows.map((r) => r.filter((_, j) => keep[j]));
}

export interface PastedSeries {
  /** The header of the series when the block had one, else "Column B" or "Row 2". */
  label: string;
  /** True when `label` was read from the block and not made up from the position. */
  named: boolean;
  /** One raw cell per year (or per position when the block has no years). */
  cells: string[];
}

export interface PastedBlock {
  /**
   * 'columns' = years down the first column; 'rows' = years across the first
   * row; 'list' = one row or column of values without years; 'years' = only years.
   */
  layout: 'columns' | 'rows' | 'list' | 'years';
  years: number[] | null;
  series: PastedSeries[];
  /** What was recognised and done, in plain words. */
  notes: string[];
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const colName = (j: number) => `Column ${LETTERS[j] ?? j + 1}`;
const quote = (cells: string[]) => cells.filter(Boolean).slice(0, 3).map((c) => `“${c.length > 40 ? `${c.slice(0, 40)}…` : c}”`).join(', ');

/** The first unbroken run of year cells. */
function yearRun(cells: string[]): { from: number; to: number } | null {
  const from = cells.findIndex((c) => yearOf(c) != null);
  if (from < 0) return null;
  let to = from;
  while (to + 1 < cells.length && yearOf(cells[to + 1]) != null) to++;
  return { from, to };
}

/** Years one after the other (2010, 2011, 2012 …), up or down: a list of years and not of values. */
function consecutiveYears(cells: string[]): boolean {
  const ys = cells.map(yearOf);
  if (ys.length < 2 || ys.some((y) => y == null)) return false;
  const step = ys[1]! - ys[0]!;
  return Math.abs(step) === 1 && ys.every((y, i) => i === 0 || y! - ys[i - 1]! === step);
}

/** Read a clipboard block. Returns `{ error }` when no layout fits, never a guess. */
export function readBlock(text: string): PastedBlock | { error: string } {
  const m = splitBlock(text);
  if (!m.length) return { error: 'The clipboard is empty. Copy the cells in Excel first (Ctrl+C), then paste here.' };
  const R = m.length, C = m[0].length;
  const used = (s: PastedSeries) => s.cells.some((c) => !isMissing(c));
  const notes: string[] = [];
  const yearsOnly = (years: number[]): PastedBlock => ({ layout: 'years', years, series: [], notes: ['Only years were pasted: they were put in the Year column.'] });

  // Only years (the year row or column copied on its own).
  if ((R === 1 || C === 1) && consecutiveYears(m.flat())) return yearsOnly(m.flat().map((c) => yearOf(c)!));

  // Years down the first column, below at most three title or heading rows.
  const col0 = m.map((r) => r[0]);
  const down = yearRun(col0);
  const downOk = !!down && C >= 2 && down.from <= 3 && !(R === 1 && C > 2) && down.to - down.from + 1 >= Math.min(2, R - down.from);
  // Years across a row (one of the first four), after at most two label columns.
  let across: { t: number; from: number; to: number } | null = null;
  for (let t = 0; t < Math.min(4, R - 1) && !across; t++) {
    const run = yearRun(m[t]);
    const last = m[t].reduce((k, c, j) => (c ? j : k), -1);
    if (run && run.from <= 2 && run.to === last && run.to > run.from) across = { t, ...run };
  }
  const takeDown = downOk && (!across || down!.to - down!.from >= across.to - across.from);

  if (takeDown) {
    const { from, to } = down!;
    const years = col0.slice(from, to + 1).map((c) => yearOf(c)!);
    const head = from > 0 ? m[from - 1] : null;
    const series = Array.from({ length: C - 1 }, (_, k): PastedSeries => {
      const h = head?.[k + 1] ?? '';
      return { label: h || colName(k + 1), named: !!h, cells: m.slice(from, to + 1).map((r) => r[k + 1] ?? '') };
    }).filter(used);
    if (from > 0) notes.push(`The first ${from === 1 ? 'row was' : `${from} rows were`} read as headings and not as data (${quote(m.slice(0, from).flat())}).`);
    if (to < R - 1) notes.push(`${R - 1 - to} row${R - 1 - to > 1 ? 's' : ''} below the data ${R - 1 - to > 1 ? 'were' : 'was'} not used (${quote(m.slice(to + 1).flat())}).`);
    if (!series.length) return yearsOnly(years);
    return { layout: 'columns', years, series, notes };
  }

  if (across) {
    const { t, from, to } = across;
    const years = m[t].slice(from, to + 1).map((c) => yearOf(c)!);
    const series = m.slice(t + 1).map((r, k): PastedSeries => {
      const h = r.slice(0, from).find(Boolean) ?? '';
      return { label: h || `Row ${t + k + 2}`, named: !!h, cells: r.slice(from, to + 1) };
    }).filter(used);
    notes.push('The years ran across the top, so the block was turned into one row per year.');
    if (t > 0) notes.push(`The first ${t === 1 ? 'row was' : `${t} rows were`} read as headings and not as data (${quote(m.slice(0, t).flat())}).`);
    if (!series.length) return yearsOnly(years);
    return { layout: 'rows', years, series, notes };
  }

  // No years: one row or one column of values.
  if (R === 1 || C === 1) {
    let cells = R === 1 ? m[0] : col0;
    let label = '', named = false;
    const isText = (c: string) => !isMissing(c) && !readCell(c).ok;
    if (cells.length > 1 && isText(cells[0]) && cells.slice(1).some((c) => readCell(c).ok)) {
      label = cells[0];
      named = true;
      cells = cells.slice(1);
      notes.push(`“${label}” was read as a heading and not as data.`);
    }
    notes.push('No years were pasted with the values, so they were put one below the other.');
    return { layout: 'list', years: null, series: [{ label: label || 'Values', named, cells }], notes };
  }

  return { error: 'No row or column of years was found in what you pasted. Copy the years together with the values (years in the first column or in the first row), or copy just one row or column of values.' };
}
