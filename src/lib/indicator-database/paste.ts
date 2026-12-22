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
 * plain-language notes. This holds for the year cells too: a row whose year
 * cannot be read ("3020", "2017/18", "FY2019") stays in the block, with the
 * rows after it, and the table marks it red.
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

/**
 * A quarter, half-year or month ("2020-Q1", "2020M01", "2020-01", "Q1 2020", "Jan 2020").
 * The table takes one value per calendar year, so these are named in the messages.
 */
export function isSubAnnual(raw: string): boolean {
  const t = raw.replace(/[   ]/g, ' ').trim();
  return (
    /^\d{4}[-\s]?(q[1-4]|h[12]|m?(0[1-9]|1[0-2]))$/i.test(t) ||
    /^(q[1-4]|h[12])[-\s]?\d{4}$/i.test(t) ||
    /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[-\s.]?\d{2,4}$/i.test(t)
  );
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

/** One line of comma-separated text holding a year and its value: "2019,412.5". */
const isPair = (l: string) => /^\s*\d{4}\s*,\s*[^,]+$/.test(l);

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
    else if (lines.length > 1 && (lines.every(isPair) || (lines.length > 2 && /^[^,\d]*[A-Za-z][^,\d]*,[^,]+$/.test(lines[0]) && lines.slice(1).every(isPair)))) {
      // "2019,412.5" on every line, with or without a heading line such as "year,value".
      rows = lines.map((l) => [l.slice(0, l.indexOf(',')), l.slice(l.indexOf(',') + 1)]);
    }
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
  /**
   * One entry per row of the entry table: the year, or null where the year
   * cell could not be read (that row is kept and shown in red). Null for 'list'.
   */
  years: (number | null)[] | null;
  /**
   * The same rows as text for the Year column: "2019" for a year that was read,
   * otherwise the cell as it was pasted ("3020", "2017/18", "" when it was empty).
   */
  yearCells: string[] | null;
  series: PastedSeries[];
  /** What was recognised and done, in plain words. */
  notes: string[];
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const colName = (j: number) => `Column ${LETTERS[j] ?? j + 1}`;
const quote = (cells: string[]) => cells.filter(Boolean).slice(0, 3).map((c) => `“${c.length > 40 ? `${c.slice(0, 40)}…` : c}”`).join(', ');
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

/** A flag on its own in a cell, as in the flag columns of a Eurostat export: "e", "p", "(b)", "bp". */
const isFlag = (c: string) => /^\(?[a-zA-Z]{1,3}\)?$/.test(c.trim());
/** Cells that hold nothing but flags (at least one), so the row or column carries no value. */
const onlyFlags = (cells: string[]) => cells.some((c) => !isMissing(c)) && cells.every((c) => isMissing(c) || isFlag(c));
const hasContent = (cells: string[]) => cells.some((c) => !isMissing(c));
const hasNumber = (cells: string[]) => cells.some((c) => readCell(c).ok);
/** Short text with a digit: meant as a year or period, but not a calendar year ("3020", "15", "2017/18", "FY2019"). */
const yearLike = (c: string) => c.length <= 12 && /\d/.test(c);

/** Years one after the other (2010, 2011, 2012 …), up or down: a list of years and not of values. */
function consecutiveYears(cells: string[]): boolean {
  const ys = cells.map(yearOf);
  if (ys.length < 2 || ys.some((y) => y == null)) return false;
  const step = ys[1]! - ys[0]!;
  return Math.abs(step) === 1 && ys.every((y, i) => i === 0 || y! - ys[i - 1]! === step);
}

/** How the cells along the year axis (the first column, or the heading row) were sorted. */
interface Axis {
  /** Index of the first cell that belongs to the data. */
  first: number;
  /** Indexes kept as rows of the entry table, in order. */
  keep: number[];
  /** Number of kept cells that hold a readable year. */
  nYears: number;
  /** Kept cells whose year could not be read, as pasted (empty cells left out). */
  unreadable: string[];
  /** Indexes left out because they held only flags. */
  flags: number[];
  /** Indexes inside the data left out because they held no value. */
  blank: number[];
  /** Indexes after the data that were not used (footnotes, totals). */
  after: number[];
}

/**
 * Sort the cells of the year axis. `cells[i]` is the year cell and `other(i)`
 * the cells beside or below it. A cell that is not a readable year stays in
 * the data when values belong to it: always between two readable years, and
 * before the first or after the last one when it looks like a year ("3020",
 * "2017/18") and has a number beside it. Footnotes and totals are left out
 * and reported by the caller.
 */
function readAxis(cells: string[], other: (i: number) => string[], start: number): Axis | null {
  const isYear = cells.map((c, i) => i >= start && yearOf(c) != null);
  const firstYear = isYear.indexOf(true);
  if (firstYear < 0) return null;
  const lastYear = isYear.lastIndexOf(true);
  const stray = (i: number) => !!cells[i] && yearLike(cells[i]) && hasNumber(other(i));
  let first = firstYear;
  for (let i = firstYear - 1; i >= start && stray(i); i--) first = i;
  const a: Axis = { first, keep: [], nYears: 0, unreadable: [], flags: [], blank: [], after: [] };
  for (let i = first; i < cells.length; i++) {
    const rest = other(i);
    if (isYear[i]) {
      a.keep.push(i);
      a.nYears++;
    } else if (!cells[i]) {
      // No year cell at all: a flag column or row, or values whose year is still to be typed.
      if (onlyFlags(rest)) a.flags.push(i);
      else if (hasNumber(rest)) a.keep.push(i);
      else if (hasContent(rest)) (i < lastYear ? a.blank : a.after).push(i);
    } else if (i < lastYear ? hasContent(rest) : stray(i)) {
      a.keep.push(i);
      a.unreadable.push(cells[i]);
    } else (i < lastYear ? a.blank : a.after).push(i);
  }
  return a;
}

/** Read a clipboard block. Returns `{ error }` when no layout fits, never a guess. */
export function readBlock(text: string): PastedBlock | { error: string } {
  const m = splitBlock(text);
  if (!m.length) return { error: 'The clipboard is empty. Copy the cells in Excel first (Ctrl+C), then paste here.' };
  const R = m.length, C = m[0].length;
  const used = (s: PastedSeries) => s.cells.some((c) => !isMissing(c));
  const notes: string[] = [];
  const yearsOnly = (years: (number | null)[]): PastedBlock => {
    const ys = years.filter((y): y is number => y != null);
    return { layout: 'years', years: ys, yearCells: ys.map(String), series: [], notes: ['Only years were pasted: they were put in the Year column.'] };
  };
  /** Series that hold only flags or letter codes carry no value: leave them out, and say so. */
  const withoutFlags = (all: PastedSeries[], what: string): PastedSeries[] => {
    const out = all.filter((s) => !onlyFlags(s.cells));
    for (const s of all) if (onlyFlags(s.cells)) notes.push(`The ${what} “${s.label}” held only letters (${quote(s.cells.filter((c) => !isMissing(c)))}) and no numbers, so it was left out.`);
    return out;
  };
  const yearNotes = (a: Axis, what: 'row' | 'column') => {
    if (a.unreadable.length) {
      const n = a.unreadable.length;
      notes.push(`${n} ${what}${n > 1 ? 's have' : ' has'} a year that could not be read (${quote(a.unreadable)}). ${n > 1 ? 'They are' : 'It is'} in the table, marked red: correct the year or remove the row.`);
    }
    if (a.unreadable.some(isSubAnnual)) notes.push('The table takes one value per calendar year. Quarterly or monthly values cannot be added.');
  };

  // Only years (the year row or column copied on its own).
  if ((R === 1 || C === 1) && consecutiveYears(m.flat())) return yearsOnly(m.flat().map((c) => yearOf(c)!));

  // Years down the first column, below at most three title or heading rows.
  const col0 = m.map((r) => r[0]);
  const down = C >= 2 ? readAxis(col0, (i) => m[i].slice(1), 0) : null;
  const downOk = !!down && down.first <= 3 && !(R === 1 && C > 2) && down.nYears >= Math.min(2, R - down.first);
  // Years across a row (one of the first four), after at most two label columns. Columns without a
  // year in the heading that hold only flags (Eurostat exports) are passed over.
  let across: (Axis & { t: number }) | null = null;
  for (let t = 0; t < Math.min(4, R - 1) && !across; t++) {
    const a = readAxis(m[t], (j) => m.slice(t + 1).map((r) => r[j]), 0);
    // The years must be most of the row: one stray year in a row of text is not a heading of years.
    if (a && a.first <= 2 && a.nYears >= 2 && a.keep.length - a.nYears + a.blank.length + a.after.length <= a.nYears) across = { t, ...a };
  }
  const takeDown = downOk && (!across || down!.nYears >= across.nYears);

  if (takeDown) {
    const a = down!;
    const years = a.keep.map((i) => yearOf(col0[i]));
    const head = a.first > 0 ? m[a.first - 1] : null;
    const series = withoutFlags(
      Array.from({ length: C - 1 }, (_, k): PastedSeries => {
        const h = head?.[k + 1] ?? '';
        return { label: h || colName(k + 1), named: !!h, cells: a.keep.map((i) => m[i][k + 1] ?? '') };
      }).filter(used),
      'column',
    );
    if (a.first > 0) notes.push(`The first ${a.first === 1 ? 'row was' : `${a.first} rows were`} read as headings and not as data (${quote(m.slice(0, a.first).flat())}).`);
    yearNotes(a, 'row');
    if (a.blank.length) notes.push(`${a.blank.length} ${plural(a.blank.length, 'row', 'rows')} inside the data held no value and ${plural(a.blank.length, 'was', 'were')} left out (${quote(a.blank.map((i) => col0[i]))}).`);
    if (a.flags.length) notes.push(`${a.flags.length} ${plural(a.flags.length, 'row', 'rows')} without a year held only flags and ${plural(a.flags.length, 'was', 'were')} left out.`);
    if (a.after.length) notes.push(`${a.after.length} ${plural(a.after.length, 'row', 'rows')} below the data ${plural(a.after.length, 'was', 'were')} not used (${quote(a.after.flatMap((i) => m[i]))}).`);
    if (!series.length) return yearsOnly(years);
    return { layout: 'columns', years, yearCells: a.keep.map((i) => (yearOf(col0[i]) != null ? String(yearOf(col0[i])) : col0[i])), series, notes };
  }

  if (across) {
    const { t } = across;
    const row = m[t];
    const years = across.keep.map((j) => yearOf(row[j]));
    const series = withoutFlags(
      m.slice(t + 1).map((r, k): PastedSeries => {
        const h = r.slice(0, across!.first).find(Boolean) ?? '';
        return { label: h || `Row ${t + k + 2}`, named: !!h, cells: across!.keep.map((j) => r[j] ?? '') };
      }).filter(used),
      'row',
    );
    notes.push('The years ran across the top, so the block was turned into one row per year.');
    if (t > 0) notes.push(`The first ${t === 1 ? 'row was' : `${t} rows were`} read as headings and not as data (${quote(m.slice(0, t).flat())}).`);
    yearNotes(across, 'column');
    if (across.flags.length) {
      const flags = across.flags.flatMap((j) => m.slice(t + 1).map((r) => r[j])).filter((c) => !isMissing(c));
      notes.push(`${across.flags.length} ${plural(across.flags.length, 'column', 'columns')} without a year in the heading held only flags (${quote([...new Set(flags)])}) and ${plural(across.flags.length, 'was', 'were')} left out. Flags are not kept.`);
    }
    const unused = [...across.blank, ...across.after];
    if (unused.length) notes.push(`${unused.length} ${plural(unused.length, 'column', 'columns')} without a year ${plural(unused.length, 'was', 'were')} not used (${quote(unused.map((j) => row[j]))}).`);
    if (!series.length) return yearsOnly(years);
    return { layout: 'rows', years, yearCells: across.keep.map((j) => (yearOf(row[j]) != null ? String(yearOf(row[j])) : row[j])), series, notes };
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
    return { layout: 'list', years: null, yearCells: null, series: [{ label: label || 'Values', named, cells }], notes };
  }

  // Quarters or months where the years should be: say why this cannot be pasted.
  const period = [...col0, ...m.slice(0, 4).flat()].find(isSubAnnual);
  if (period) {
    return { error: `This looks like quarterly or monthly data (“${period}”). The table takes one value per calendar year. Work out the yearly values in Excel first, then paste them.` };
  }
  return {
    error: 'No years were found in what you pasted. Copy the years together with the values, with the years in the first column or in the first row. Or copy only one row or one column of values and type the first year afterwards.',
  };
}

// ── a table of scenarios (benchmarks taken from pathways) ────────────────

/** One scenario row of a pasted or uploaded table. */
export interface PastedScenario {
  /** Short label for the benchmark: "Model · Scenario" when those columns exist. */
  label: string;
  /** Every text cell of the row with its heading, in order ("Model: REMIND 3.2"). */
  fields: { head: string; text: string }[];
  /** The text of a "Unit" column, or ''. */
  unit: string;
  /** The values that could be read, by year. */
  values: Record<number, number>;
}

export interface ScenarioTable {
  /** Every year in the heading, in the order of the table. */
  years: number[];
  scenarios: PastedScenario[];
  /** What was recognised and left out, in plain words. */
  notes: string[];
}

/** Columns that describe the variable rather than name the scenario; left out of the short label. */
const NOT_A_NAME = /^(region|variable|unit|units|area|geo|country)$/i;

/**
 * Read a table with one scenario per row and the years across the heading,
 * as the IAMC/IIASA exports and most scenario workbooks are laid out:
 *
 *   Model | Scenario | Region | Variable | Unit | 2030 | 2040 | 2050
 *
 * Any number of text columns may stand before (or between) the years. A
 * table with the years down the first column and one scenario per column is
 * read too. Cells that are not numbers are reported, never guessed.
 */
export function readScenarioTable(text: string): ScenarioTable | { error: string } {
  const m = splitBlock(text.includes('\t') ? text : csvToTabs(text));
  if (!m.length) return { error: 'Nothing was pasted. Copy the rows in Excel first (Ctrl+C), then paste here.' };
  const across = scenariosAcross(m);
  if (across) return across;
  const width = m[0].length;
  const turned = Array.from({ length: width }, (_, j) => m.map((r) => r[j] ?? ''));
  const down = scenariosAcross(turned);
  if (down) return { ...down, notes: ['The years ran down the first column, so each column was read as one scenario.', ...down.notes] };
  const period = m.slice(0, 4).flat().find(isSubAnnual);
  if (period) return { error: `This looks like quarterly or monthly data (“${period}”). A benchmark takes one value per year.` };
  return {
    error: 'No row of years was found. Copy the heading row with the years (for example 2030, 2040, 2050) together with the scenario rows below it.',
  };
}

/** Comma- or semicolon-separated text (a .csv file) as tab-separated text; quoted cells keep their separators. */
export function csvToTabs(text: string): string {
  const src = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const first = src.split('\n').find((l) => l.trim()) ?? '';
  const sep = first.includes(';') ? ';' : first.split(',').length > 2 || /^[^,]+,[^,]+$/.test(first) ? ',' : '';
  if (!sep) return src;
  let out = '', quoted = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (ch === '"') {
      if (quoted && src[i + 1] === '"') { out += "'"; i++; } else quoted = !quoted;
    } else if (ch === sep && !quoted) out += '\t';
    else out += quoted && ch === '\n' ? ' ' : ch;
  }
  return out;
}

function scenariosAcross(m: string[][]): ScenarioTable | null {
  for (let t = 0; t < Math.min(5, m.length - 1); t++) {
    const head = m[t];
    const yearCols = head.map((c, j) => (yearOf(c) != null ? j : -1)).filter((j) => j >= 0);
    if (!yearCols.length) continue;
    const below = m.slice(t + 1);
    if (!below.some((r) => yearCols.some((j) => readCell(r[j] ?? '').ok))) continue;
    // The heading row must be mostly years and names, not a row of data with one year in it.
    if (yearCols.length === 1 && head.filter((c) => readCell(c).ok).length > 1) continue;
    const notes: string[] = [];
    const seen = new Set<number>();
    const cols = yearCols.filter((j) => {
      const y = yearOf(head[j])!;
      if (seen.has(y)) { notes.push(`The year ${y} appears twice in the heading; the first column was used.`); return false; }
      seen.add(y);
      return true;
    });
    const labelCols = head.map((_, j) => j).filter((j) => !yearCols.includes(j));
    const { decimal, ambiguous, example } = inferDecimal(below.flatMap((r) => cols.map((j) => r[j] ?? '')));
    if (ambiguous && example) notes.push(`Numbers such as “${example}” were read with “${decimal}” as the decimal sign. Check the values.`);
    const bad: string[] = [];
    let empty = 0;
    const scenarios: PastedScenario[] = [];
    below.forEach((r, k) => {
      const values: Record<number, number> = {};
      for (const j of cols) {
        const c = readCell(r[j] ?? '', decimal);
        if (c.ok) values[yearOf(head[j])!] = c.value;
        else if (!c.missing) bad.push(r[j]);
      }
      if (!Object.keys(values).length) { empty++; return; }
      const fields = labelCols.map((j) => ({ head: head[j] || `Column ${j + 1}`, text: (r[j] ?? '').trim() })).filter((f) => f.text);
      const find = (re: RegExp) => fields.find((f) => re.test(f.head.trim()))?.text ?? '';
      const model = find(/^model$/i), scen = find(/^scenario$/i);
      const names = fields.filter((f) => !NOT_A_NAME.test(f.head.trim())).map((f) => f.text);
      const label = model && scen ? `${model} · ${scen}` : names.slice(0, 2).join(' · ') || `Row ${t + k + 2}`;
      scenarios.push({ label, fields, unit: find(/^units?$/i), values });
    });
    if (!scenarios.length) continue;
    if (t > 0) notes.push(`The first ${t === 1 ? 'row was' : `${t} rows were`} read as a title and not as data.`);
    if (empty) notes.push(`${empty} row${empty > 1 ? 's' : ''} without any number under the years ${empty > 1 ? 'were' : 'was'} left out.`);
    if (bad.length) notes.push(`${bad.length} cell${bad.length > 1 ? 's' : ''} could not be read as a number and ${bad.length > 1 ? 'were' : 'was'} left empty (${quote(bad)}).`);
    return { years: cols.map((j) => yearOf(head[j])!), scenarios, notes };
  }
  return null;
}
