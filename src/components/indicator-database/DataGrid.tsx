/**
 * M · 57 — the entry table of "Add or update data".
 *
 * A small spreadsheet for yearly values: two columns, Year and Value. The
 * user clicks a cell and pastes straight from Excel (Ctrl+V), or types.
 * Whatever shape the copied block has — years down or across, with or
 * without headings, one row of values or several — is worked out by
 * src/lib/indicator-database/paste.ts; this component shows the result row
 * by row, says in plain words what it did, and lets the user undo it.
 *
 * What it guarantees:
 *   • nothing is dropped silently: a cell that cannot be read stays in the
 *     table as pasted, marked red, until the user corrects or removes it.
 *     This includes the year cell: a row whose year cannot be read ("3020",
 *     "2017/18") stays, and so do the rows after it;
 *   • nothing is guessed: a value written differently from the rest of its
 *     block ("650,5" among "1,234.5") stays red until it is typed again;
 *   • what is shown is what is submitted: readable numbers are rewritten with
 *     a decimal point, so "412,5" visibly becomes "412.5";
 *   • one count for one thing: the message after a paste, the notes, the line
 *     under the table and the summary on the last step all come from
 *     `rowStates` / `tallyRows` below;
 *   • every paste, clear, sort and row removal can be undone.
 *
 * Keyboard: Enter and the arrow keys move between cells as in Excel; Tab
 * moves Year → Value → next row; Ctrl+Delete removes the row.
 * AI-compiled — pending Secretariat verification.
 */
'use client';

import { useEffect, useMemo, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';
import { showToast } from '@/components/ui/ToastHost';
import type { SeriesPoint } from '@/lib/indicator-database/types';
import { pointHints, yearList, type Issue, type YearValue } from '@/lib/indicator-database/submissions';
import {
  YEAR_MAX, YEAR_MIN, canonical, inferDecimal, isSubAnnual, readBlock, readCell, splitBlock, yearOf,
  type Decimal, type PastedBlock,
} from '@/lib/indicator-database/paste';

export interface Row {
  year: string;
  value: string;
  /**
   * Set by a paste when the value is written differently from the other cells
   * of its block, so that reading it would be a guess. The row stays red until
   * the user types the value again.
   */
  odd?: boolean;
}

/** What a paste revealed about the values, for the "Describe the indicator" step. */
export interface PasteInfo {
  /** Heading of the pasted values, when the block had one. */
  label: string | null;
  /** True when the cells carried a % sign. */
  percent: boolean;
}

const BLANK: Row = { year: '', value: '' };
const isBlank = (r: Row) => !r.year.trim() && !r.value.trim();
const trimRows = (rows: Row[]) => {
  let n = rows.length;
  while (n > 0 && isBlank(rows[n - 1])) n--;
  return rows.slice(0, n);
};
const fmtNum = (v: number) => v.toLocaleString('en-GB', { maximumFractionDigits: 6 });
const s = (n: number) => (n === 1 ? '' : 's');

// ── what each row says ───────────────────────────────────────────────────

/**
 * ok = read (new indicator); new / same / change = compared with the value in
 * the database; year = a value that still needs its year (amber, the page asks
 * for the first year); error = cannot be submitted as it is (red).
 */
export type RowKind = 'ok' | 'new' | 'same' | 'change' | 'year' | 'error';
export interface RowState {
  kind: RowKind;
  text: string;
  /** The cell to correct. */
  cell?: keyof Row & ('year' | 'value');
  /** A note from the checks of the values (a jump, a value above 100 %): something to look at, not an error. */
  hint?: string;
}

/** The state of every row. The one place that decides what counts as read, new, replaced or to correct. */
export function rowStates(rows: Row[], existing: SeriesPoint[], opts: { issues?: Issue[]; hints?: Map<number, string> } = {}): (RowState | null)[] {
  const stored = new Map(existing.map((p) => [p.year, p.value]));
  const count = new Map<string, number>();
  for (const r of rows) if (r.year.trim()) count.set(r.year.trim(), (count.get(r.year.trim()) ?? 0) + 1);
  return rows.map((r): RowState | null => {
    const y = r.year.trim(), v = r.value.trim();
    if (!y && !v) return null;
    if (!y) return { kind: 'year', text: 'Add the year', cell: 'year' };
    if (!/^\d{4}$/.test(y)) return { kind: 'error', text: isSubAnnual(y) ? `“${y}” is not a year: the table takes one value per calendar year` : `“${y}” is not a year`, cell: 'year' };
    if (Number(y) < YEAR_MIN || Number(y) > YEAR_MAX) return { kind: 'error', text: `Years run from ${YEAR_MIN} to ${YEAR_MAX}`, cell: 'year' };
    if ((count.get(y) ?? 0) > 1) return { kind: 'error', text: `${y} is entered twice: remove one`, cell: 'year' };
    if (r.odd) return { kind: 'error', text: `“${v}” is written differently from the other values: type it again to confirm it`, cell: 'value' };
    const c = readCell(v);
    if (!c.ok) return { kind: 'error', text: c.missing ? 'Type the value, or remove the row' : `“${c.text}” is not a number`, cell: 'value' };
    const err = opts.issues?.find((x) => x.field === y && x.level === 'error');
    if (err) return { kind: 'error', text: err.message, cell: 'value' };
    const hint = opts.hints?.get(Number(y));
    const old = stored.get(Number(y));
    if (old == null) return existing.length ? { kind: 'new', text: 'New year', hint } : { kind: 'ok', text: 'OK', hint };
    if (old === c.value) return { kind: 'same', text: 'Same as in the database: not submitted' };
    return { kind: 'change', text: `Replaces ${fmtNum(old)}`, hint };
  });
}

/** The rows that can be submitted (a year and a number, each year once), and what is wrong with the others. */
export function rowsToPoints(rows: Row[]): { points: YearValue[]; cell: Map<number, string>; toCorrect: number; noYear: number } {
  const points: YearValue[] = [];
  const cell = new Map<number, string>();
  let toCorrect = 0, noYear = 0;
  rowStates(rows, []).forEach((st, i) => {
    if (!st) return;
    if (st.kind === 'year') {
      noYear++;
      cell.set(i, 'Add the year for this value.');
    } else if (st.kind === 'error') {
      toCorrect++;
      cell.set(i, `${st.text}.`);
    } else {
      const c = readCell(rows[i].value);
      if (c.ok) points.push({ year: Number(rows[i].year.trim()), value: c.value });
    }
  });
  return { points, cell, toCorrect, noYear };
}

/** The notes for single rows (jumps, values outside 0–100), from the same checks as the warnings on the last step. */
function hintsFor(rows: Row[], existing: SeriesPoint[], isShare: boolean): Map<number, string> {
  const stored = new Map(existing.map((p) => [p.year, p.value]));
  // A value that is already in the database is not submitted, so it is not checked as a change either.
  return pointHints(rowsToPoints(rows).points.filter((p) => stored.get(p.year) !== p.value), { isShare, existing });
}

export interface Tally {
  /** Rows with a year and a number, each year once. */
  ready: number;
  /** Of those: years not yet in the database, values that replace one, values that are the same. */
  fresh: number;
  replaced: number;
  same: number;
  /** ready − same: what a submission to an existing indicator contains. */
  submitted: number;
  /** Rows marked red. */
  toCorrect: number;
  /** Values without a year. */
  noYear: number;
  /** Rows with a note to look at (amber △). */
  toCheck: number;
  /** First and last year of what will be submitted. */
  span: string;
}

/** Count the rows of the table. Every count shown on the page comes from here. */
export function tallyRows(rows: Row[], existing: SeriesPoint[], isShare = false): Tally {
  const st = rowStates(rows, existing, { hints: hintsFor(rows, existing, isShare) });
  const n = (k: RowKind) => st.filter((x) => x?.kind === k).length;
  const same = n('same'), fresh = n('new'), replaced = n('change');
  const ready = n('ok') + fresh + replaced + same;
  const years = rows.filter((_, i) => st[i] && st[i]!.kind !== 'error' && st[i]!.kind !== 'year' && st[i]!.kind !== 'same').map((r) => Number(r.year.trim()));
  const span = years.length ? (Math.min(...years) === Math.max(...years) ? String(years[0]) : `${Math.min(...years)}–${Math.max(...years)}`) : '';
  return { ready, fresh, replaced, same, submitted: ready - same, toCorrect: n('error'), noYear: n('year'), toCheck: st.filter((x) => x?.hint).length, span };
}

/**
 * The count as a sentence, the number first. For a new indicator: "5 values
 * ready (2010–2014)". For an indicator that has values: "2 values will be
 * submitted (2024–2025): 1 new, 1 replacement; 3 are unchanged and left out".
 */
export function tallyText(t: Tally, hasStored: boolean): [number, string] {
  if (!hasStored) return [t.ready, ` value${s(t.ready)} ready${t.span ? ` (${t.span})` : ''}`];
  const n = t.submitted;
  let text = ` value${s(n)} will be submitted${n && t.span ? ` (${t.span})` : ''}`;
  if (n) text += `: ${t.fresh} new, ${t.replaced} replacement${s(t.replaced)}`;
  if (t.same) text += `; ${t.same} ${t.same === 1 ? 'is' : 'are'} unchanged and left out`;
  return [n, text];
}

/**
 * Rows in the order of their years. A row without a readable year stays behind
 * the row it followed, so that it is found where it was pasted.
 */
function sortRows(rows: Row[]): Row[] {
  let last = -Infinity;
  return rows
    .filter((r) => !isBlank(r))
    .map((r, i) => {
      // A year outside the range (a typing error such as "3020") counts as unreadable, so it stays where it was pasted.
      const dated = /^\d{4}$/.test(r.year.trim()) && Number(r.year) >= YEAR_MIN && Number(r.year) <= YEAR_MAX;
      if (dated) last = Number(r.year);
      return { r, i, key: dated ? Number(r.year) : last + 0.5 };
    })
    .sort((a, b) => a.key - b.key || a.i - b.i)
    .map((x) => x.r);
}

type Sel = { r: number; c: 0 | 1 };

interface LastPaste {
  before: Row[];
  block: PastedBlock;
  idx: number;
  at: Sel | null;
  decimal: Decimal;
  ambiguous: boolean;
  example?: string;
  notes: string[];
  /** Counted on the table as it stood after the paste, with the same rules as the line under the table. */
  ok: number;
  toCorrect: number;
  noYear: number;
}

const ICON: Record<RowKind, { cls: string; icon: string; mark?: boolean }> = {
  ok: { cls: 'text-[var(--mh-status-success)]', icon: '✓' },
  new: { cls: 'text-[var(--mh-status-success)]', icon: '✓' },
  same: { cls: 'text-tertiary dark:text-[var(--mh-muted)]', icon: '=' },
  // The warning token does not reach 4.5:1 on its own tint, so the words stay dark and only the mark is coloured.
  change: { cls: 'text-tertiary-dark dark:text-[var(--mh-fg)]', icon: '↻', mark: true },
  year: { cls: 'font-semibold text-tertiary-dark dark:text-[var(--mh-fg)]', icon: '△', mark: true },
  error: { cls: 'font-semibold text-[var(--mh-status-danger)]', icon: '⚠' },
};

const tool =
  'mh-focus inline-flex min-h-8 items-center gap-1.5 rounded-md border border-grey-300 bg-white px-3 py-1.5 text-[12.5px] font-semibold text-tertiary-dark hover:bg-grey-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)] dark:text-[var(--mh-fg)]';
const kbd = 'rounded border border-grey-300 bg-grey-50 px-1 font-mono text-[11px] dark:border-[var(--mh-border)] dark:bg-[var(--mh-bg)]';

export default function DataGrid({ rows, setRows, existing, issues, unit, isShare = false, onPasteInfo, minRows = 8 }: {
  rows: Row[];
  setRows: (r: Row[]) => void;
  /** The values of the indicator that are in the database (empty for a new indicator). */
  existing: SeriesPoint[];
  /** Issues from the shared validators; those whose field is a year show in that row. */
  issues: Issue[];
  unit: string;
  /** The indicator is measured in %: values outside 0–100 get a note in their row. */
  isShare?: boolean;
  onPasteInfo?: (info: PasteInfo) => void;
  minRows?: number;
}) {
  const [history, setHistory] = useState<Row[][]>([]);
  const [chooser, setChooser] = useState<{ block: PastedBlock; at: Sel | null; pick: number } | null>(null);
  const [last, setLast] = useState<LastPaste | null>(null);
  const [firstYear, setFirstYear] = useState('');
  const focus = useRef<Sel | null>(null);
  const refs = useRef(new Map<string, HTMLInputElement>());
  const firstRadio = useRef<HTMLInputElement>(null);
  const yearBox = useRef<HTMLInputElement>(null);
  /** Set by a paste of values without years: the question for the first year then takes the focus. */
  const askYear = useRef(false);
  const hasStored = existing.length > 0;
  const stored = useMemo(() => new Map(existing.map((p) => [p.year, p.value])), [existing]);

  const shown = Math.max(minRows, rows.length + 2);
  const view = Array.from({ length: shown }, (_, i) => rows[i] ?? BLANK);
  const empty = rows.every(isBlank);

  // ── changes ────────────────────────────────────────────────────────────

  /** A change the user can undo (paste, clear, sort, remove a row, fill in the years). */
  const commit = (next: Row[], before: Row[] = rows) => {
    setHistory((h) => [...h.slice(-29), before]);
    setRows(trimRows(next));
  };
  const undo = () => {
    const prev = history.at(-1);
    if (!prev) return;
    setHistory(history.slice(0, -1));
    setRows(prev);
    setLast(null);
  };
  const edit = (i: number, k: keyof Row & ('year' | 'value'), v: string) => {
    const next = rows.slice();
    while (next.length <= i) next.push({ ...BLANK });
    // Typing the value again is how a value that did not fit its block is confirmed.
    next[i] = k === 'value' ? { year: next[i].year, value: v } : { ...next[i], year: v };
    setRows(trimRows(next));
  };
  /** On leaving a cell, show the number as it was understood ("412,5" → "412.5"). */
  const tidy = (i: number, k: keyof Row & ('year' | 'value')) => {
    const raw = rows[i]?.[k] ?? '';
    if (!raw.trim()) return;
    if (k === 'year') {
      const y = yearOf(raw);
      if (y != null && String(y) !== raw) edit(i, 'year', String(y));
      else if (raw !== raw.trim()) edit(i, 'year', raw.trim());
      return;
    }
    if (rows[i]?.odd) return;
    const c = readCell(raw);
    if (c.ok && canonical(c.value) !== raw) edit(i, 'value', canonical(c.value));
  };

  // ── paste ──────────────────────────────────────────────────────────────

  const applySeries = (block: PastedBlock, idx: number, at: Sel | null, opts: { decimal?: Decimal; base?: Row[]; example?: string } = {}) => {
    const before = opts.base ?? rows;
    const series = block.series[idx];
    const fmt = opts.decimal ? { decimal: opts.decimal, ambiguous: true, example: opts.example } : inferDecimal(series.cells);
    const next: Row[] = before.map((r) => ({ ...r }));
    /** The rows this paste wrote, to count them afterwards with the rules of the table. */
    const pasted = new Set<Row>();
    let bad = 0, skippedCells = 0;
    const skipped: number[] = [];
    let skippedAs = '';
    const odd: string[] = [];
    const replaced: { year: string; old: string; now: string }[] = [];
    const stripped = new Map<string, number>();
    /** Text for the value cell, or null when the pasted cell holds no value. */
    const put = (raw: string): { value: string; odd?: true } | null => {
      const c = readCell(raw, fmt.decimal);
      if (!c.ok && c.missing) return null;
      if (!c.ok) {
        // Readable on its own, but not the way the rest of the block is written ("650,5" among "1,234.5"):
        // it stays as pasted and red, because reading it would be a guess.
        if (readCell(raw).ok) {
          odd.push(raw.trim());
          return { value: raw.trim(), odd: true };
        }
        bad++;
        return { value: raw.trim() };
      }
      for (const sym of c.stripped?.split(' ') ?? []) stripped.set(sym, (stripped.get(sym) ?? 0) + 1);
      return { value: canonical(c.value) };
    };
    let result: Row[];
    if (block.yearCells && block.years) {
      // Years came with the values: put each value on its year, replacing a row that already holds that year.
      const where = new Map<string, number>();
      next.forEach((r, i) => r.year.trim() && where.set(r.year.trim(), i));
      const seen = new Set<string>();
      block.yearCells.forEach((key, k) => {
        const raw = series.cells[k] ?? '';
        const v = put(raw);
        const isYear = block.years![k] != null;
        if (v == null) {
          if (isYear) {
            skipped.push(block.years![k]!);
            skippedAs ||= raw.trim();
          } else if (key) {
            // A year that cannot be read, without a value: the row is still shown, so that nothing vanishes.
            const row: Row = { year: key, value: '' };
            next.push(row);
            pasted.add(row);
          }
          return;
        }
        const row: Row = { year: key, value: v.value, ...(v.odd ? { odd: true } : {}) };
        if (isYear && !seen.has(key) && where.has(key)) {
          const old = next[where.get(key)!].value.trim();
          if (old && old !== row.value) replaced.push({ year: key, old, now: row.value });
          next[where.get(key)!] = row;
        } else next.push(row); // a year repeated in the block stays visible as a duplicate
        if (isYear && !where.has(key)) where.set(key, next.length - 1);
        if (isYear) seen.add(key);
        pasted.add(row);
      });
      result = sortRows(next);
    } else {
      // Values only: down the Value column from the selected row, keeping years that are already there.
      let r0 = at ? at.r : next.findIndex((r) => !r.value.trim());
      if (r0 < 0) r0 = next.length;
      series.cells.forEach((raw, k) => {
        const i = r0 + k;
        while (next.length <= i) next.push({ ...BLANK });
        const v = put(raw);
        if (v == null) {
          skippedCells++;
          return;
        }
        next[i] = { year: next[i].year, value: v.value, ...(v.odd ? { odd: true } : {}) };
        pasted.add(next[i]);
      });
      // Continue the years from the row above, where there is one.
      for (let i = r0; i < r0 + series.cells.length; i++) {
        if (next[i].year.trim() || !next[i].value.trim()) continue;
        let j = i - 1;
        while (j >= Math.max(0, r0 - 1) && yearOf(next[j].year) == null) j--;
        if (j >= Math.max(0, r0 - 1) && j >= 0) next[i].year = String(yearOf(next[j].year)! + (i - j));
      }
      result = next;
    }
    if (!pasted.size) {
      showToast({ tone: 'warning', message: 'Nothing to paste', description: 'The copied cells hold no numbers.' });
      return;
    }
    result = trimRows(result);
    // Count what this paste put in the table with the rules of the table itself, so that the message,
    // the notes and the line under the table cannot disagree.
    const states = rowStates(result, existing);
    let ok = 0, toCorrect = 0, noYear = 0;
    result.forEach((r, i) => {
      if (!pasted.has(r) || !states[i]) return;
      if (states[i]!.kind === 'error') toCorrect++;
      else if (states[i]!.kind === 'year') noYear++;
      else ok++;
    });

    const notes = [...block.notes];
    // Say what was rewritten, with a cell of this very paste as the example.
    const shownAs = (test: (c: string) => boolean) => {
      const raw = series.cells.find((c) => test(c) && readCell(c, fmt.decimal).ok);
      const c = raw ? readCell(raw, fmt.decimal) : null;
      return raw && c?.ok ? `“${raw.trim()}” is shown as ${canonical(c.value)}` : null;
    };
    const comma = fmt.decimal === ',' ? shownAs((c) => c.includes(',')) : null;
    if (comma) notes.push(`Decimal commas were turned into decimal points: ${comma}.`);
    const thousands = fmt.decimal === '.' ? shownAs((c) => /\d,\d{3}/.test(c)) : null;
    if (thousands) notes.push(`Commas between thousands were taken out: ${thousands}.`);
    for (const [sym, k] of stripped) notes.push(`“${sym}” was taken off ${k} cell${s(k)}.`);
    if (skipped.length) {
      const many = skipped.length > 1;
      notes.push(`${yearList(skipped)} had no value${skippedAs ? ` (“${skippedAs}”)` : ''} and ${many ? 'were' : 'was'} skipped: nothing is submitted for ${many ? 'those years' : 'that year'}.`);
    }
    if (skippedCells) notes.push(`${skippedCells} empty or “not available” cell${skippedCells > 1 ? 's were' : ' was'} skipped.`);
    if (replaced.length > 4) notes.push(`${replaced.length} years were already in the table and their values were replaced (${yearList(replaced.map((r) => Number(r.year)))}).`);
    else for (const r of replaced) notes.push(`${r.year} was already in the table: its value ${r.old} was replaced by ${r.now}.`);
    if (bad) notes.push(`${bad} cell${s(bad)} could not be read as a number and ${bad > 1 ? 'are' : 'is'} marked red in the table. Correct or remove ${bad > 1 ? 'them' : 'it'}.`);
    if (odd.length) {
      notes.push(`${odd.length} value${odd.length > 1 ? 's are' : ' is'} written differently from the other values (${odd.slice(0, 3).map((c) => `“${c}”`).join(', ')}) and ${odd.length > 1 ? 'are' : 'is'} marked red. Type ${odd.length > 1 ? 'them' : 'it'} again to confirm ${odd.length > 1 ? 'them' : 'it'}.`);
    }

    if (opts.base) setRows(result); // re-reading the same paste: the undo step is already there
    else commit(result, before);
    setLast({ before, block, idx, at, decimal: fmt.decimal, ambiguous: fmt.ambiguous, example: fmt.example, notes, ok, toCorrect, noYear });
    setChooser(null);
    onPasteInfo?.({ label: series.named ? series.label : null, percent: stripped.has('%') });
    if (noYear) askYear.current = true;
    if (!opts.base) {
      // No "Undo" on the toast itself: an older toast could then take back more than its own paste.
      const n = ok + noYear;
      showToast({
        tone: toCorrect || noYear ? 'warning' : 'success',
        message: `${n} value${s(n)} pasted${toCorrect ? `, ${toCorrect} row${s(toCorrect)} to correct` : ''}`,
        description: noYear
          ? 'Now type the first year in the box above the table. The page fills in the other years.'
          : toCorrect
            ? 'The rows to correct are marked red in the table. The “Undo” button above it takes the paste back.'
            : 'Check them in the table. The “Undo” button above it takes the paste back.',
        timeoutMs: toCorrect || noYear ? 9000 : 4500,
      });
    }
  };

  const handleText = (text: string, at: Sel | null) => {
    const m = splitBlock(text);
    if (m.length === 1 && m[0].length === 1) {
      // A single cell: put it where the cursor is.
      const i = at ? at.r : Math.max(0, rows.findIndex((r) => !r.value.trim()));
      const k = at?.c === 0 ? 'year' : 'value';
      const c = readCell(m[0][0]);
      edit(i, k, k === 'value' && c.ok ? canonical(c.value) : m[0][0]);
      return;
    }
    const b = readBlock(text);
    if ('error' in b) {
      showToast({ tone: 'warning', message: 'That could not be pasted', description: b.error, timeoutMs: 14000 });
      return;
    }
    if (b.layout === 'years') {
      let r0 = at ? at.r : rows.findIndex((r) => !r.year.trim());
      if (r0 < 0) r0 = rows.length;
      const next = rows.map((r) => ({ ...r }));
      b.yearCells!.forEach((y, k) => {
        while (next.length <= r0 + k) next.push({ ...BLANK });
        next[r0 + k] = { ...next[r0 + k], year: y };
      });
      commit(next);
      showToast({ tone: 'success', message: `${b.yearCells!.length} years pasted`, description: 'Now paste or type the values beside them.' });
      return;
    }
    if (b.series.length > 1) {
      setChooser({ block: b, at, pick: 0 });
      return;
    }
    applySeries(b, 0, at);
  };

  const onPaste = (e: ClipboardEvent<HTMLDivElement>) => {
    const text = e.clipboardData.getData('text/plain');
    const m = splitBlock(text);
    if (!m.length || (m.length === 1 && m[0].length === 1)) return; // one cell: let the browser paste it into the field
    e.preventDefault();
    handleText(text, focus.current);
  };

  const pasteButton = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) showToast({ tone: 'warning', message: 'The clipboard is empty', description: 'Copy the cells in Excel first (Ctrl+C).' });
      else handleText(text, focus.current);
    } catch {
      showToast({ tone: 'warning', message: 'The browser did not allow reading the clipboard', description: 'Click the first empty cell of the table and press Ctrl+V (⌘V on a Mac) instead.', timeoutMs: 14000 });
    }
  };

  // The chooser and the question for the first year appear above the table: move the focus there,
  // so that keyboard and screen-reader users learn that the page is asking something.
  const choosing = chooser?.block;
  useEffect(() => {
    if (choosing) firstRadio.current?.focus();
  }, [choosing]);

  // ── other actions ──────────────────────────────────────────────────────

  const orphans = rows.filter((r) => r.value.trim() && !r.year.trim()).length;
  useEffect(() => {
    if (askYear.current && orphans > 0) yearBox.current?.focus();
    askYear.current = false;
  }, [orphans, last]);
  const fillYears = () => {
    const first = yearOf(firstYear);
    if (first == null) {
      showToast({ tone: 'warning', message: 'Type the first year', description: `A year between ${YEAR_MIN} and ${YEAR_MAX}, e.g. 2015.` });
      yearBox.current?.focus();
      return;
    }
    const i0 = rows.findIndex((r) => r.value.trim() && !r.year.trim());
    commit(rows.map((r, i) => (i >= i0 && r.value.trim() && !r.year.trim() ? { ...r, year: String(first + (i - i0)) } : r)));
    setFirstYear('');
  };
  const numericYears = rows.map((r) => r.year.trim()).filter((y) => /^\d{4}$/.test(y)).map(Number).filter((y) => y >= YEAR_MIN && y <= YEAR_MAX);
  const outOfOrder = numericYears.some((y, i) => i > 0 && y < numericYears[i - 1]);

  // ── what each row says ─────────────────────────────────────────────────

  const hints = useMemo(() => hintsFor(rows, existing, isShare), [rows, existing, isShare]);
  const states = rowStates(view, existing, { issues, hints });
  const tally = tallyRows(rows, existing, isShare);
  const [count, countText] = tallyText(tally, hasStored);

  // ── keyboard ───────────────────────────────────────────────────────────

  const go = (r: number, c: number) => {
    const el = refs.current.get(`${r}:${c}`);
    if (!el) return false;
    el.focus();
    el.select();
    return true;
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>, r: number, c: 0 | 1) => {
    if (e.ctrlKey && e.key === 'Delete') {
      // The ✕ buttons are left out of the tab order, so that Tab runs Year → Value → next row. This is their key.
      e.preventDefault();
      if (rows[r] && !isBlank(rows[r])) commit(rows.filter((_, j) => j !== r));
      return;
    }
    const el = e.currentTarget;
    const atStart = el.selectionStart === 0 && el.selectionEnd === 0;
    const atEnd = el.selectionStart === el.value.length;
    let moved = false;
    if (e.key === 'Enter' || e.key === 'ArrowDown') moved = go(r + 1, c);
    else if (e.key === 'ArrowUp') moved = go(r - 1, c);
    else if (e.key === 'ArrowLeft' && c === 1 && atStart) moved = go(r, 0);
    else if (e.key === 'ArrowRight' && c === 0 && atEnd) moved = go(r, 1);
    else return;
    if (moved || e.key === 'Enter') e.preventDefault();
  };

  const cellCls = 'mh-focus block w-full bg-transparent px-2.5 py-[7px] font-mono text-[13px] tabular-nums text-tertiary-dark placeholder:font-sans placeholder:text-grey-600 dark:text-[var(--mh-fg)] dark:placeholder:text-[var(--mh-muted)]';
  const th = 'border-b border-grey-300 bg-grey-100 px-2.5 py-1.5 text-left text-[11px] font-bold uppercase tracking-[0.06em] text-tertiary-dark dark:border-[var(--mh-border)] dark:bg-[var(--mh-bg)] dark:text-[var(--mh-fg)]';
  const thUnit = 'ml-1 font-normal normal-case tracking-normal text-tertiary dark:text-[var(--mh-muted)]';
  const what = chooser?.block.layout === 'rows' ? 'rows' : 'columns';

  return (
    <div className="min-w-0 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" data-guide="paste-button" onClick={pasteButton} className="mh-focus inline-flex min-h-8 items-center gap-1.5 rounded-md bg-secondary px-3 py-1.5 text-[12.5px] font-semibold text-white hover:opacity-90">
          <span aria-hidden="true">⧉</span> Paste from Excel
        </button>
        <button type="button" onClick={undo} disabled={!history.length} className={tool}><span aria-hidden="true">↶</span> Undo</button>
        {outOfOrder && <button type="button" onClick={() => commit(sortRows(rows))} className={tool}>Sort by year</button>}
        <button type="button" onClick={() => { commit([]); setLast(null); }} disabled={empty} className={tool}>Clear the table</button>
        <span className="ml-auto text-[12px] text-tertiary dark:text-[var(--mh-muted)]">
          Click a cell, then <kbd className={kbd}>Ctrl</kbd>+<kbd className={kbd}>V</kbd> (⌘V on a Mac) — or just type
        </span>
      </div>

      {chooser && (
        <div role="group" aria-label="Choose the values to paste" data-guide="chooser" className="rounded-lg border-2 border-secondary bg-surface-teal p-3 dark:bg-[var(--mh-card)]">
          <p className="text-[13.5px] font-bold text-tertiary-dark dark:text-[var(--mh-fg)]">You copied {chooser.block.series.length} {what} of values. Which one belongs to this indicator?</p>
          <p className="text-[12px] text-tertiary dark:text-[var(--mh-muted)]">An indicator has one set of yearly values. The others are not used. If you need them, add them as separate indicators.</p>
          <ul className="mt-2 max-h-56 space-y-1 overflow-auto">
            {chooser.block.series.map((ser, i) => {
              const fmt = inferDecimal(ser.cells);
              const vals = ser.cells.map((c) => readCell(c, fmt.decimal)).filter((c) => c.ok).map((c) => (c as { value: number }).value);
              return (
                <li key={i}>
                  <label className={`flex cursor-pointer items-baseline gap-2 rounded-md border px-2.5 py-1.5 text-[13px] ${chooser.pick === i ? 'border-secondary bg-white dark:bg-[var(--mh-bg)]' : 'border-transparent hover:bg-white/60 dark:hover:bg-[var(--mh-bg)]'}`}>
                    <input ref={i === 0 ? firstRadio : undefined} type="radio" name="idb-series" checked={chooser.pick === i} onChange={() => setChooser({ ...chooser, pick: i })} className="mh-focus" />
                    <span className="font-semibold text-tertiary-dark dark:text-[var(--mh-fg)]">{ser.label}</span>
                    <span className="truncate font-mono text-[12px] tabular-nums text-tertiary dark:text-[var(--mh-muted)]">
                      {vals.slice(0, 5).map(fmtNum).join(' · ')}{vals.length > 5 ? ' · …' : ''} ({vals.length} value{s(vals.length)})
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="mh-focus min-h-8 rounded-md bg-primary px-3 py-1.5 text-[12.5px] font-semibold text-white hover:opacity-90" onClick={() => applySeries(chooser.block, chooser.pick, chooser.at)}>
              Use “{chooser.block.series[chooser.pick].label}”
            </button>
            <button type="button" className={tool} onClick={() => setChooser(null)}>Cancel</button>
          </div>
        </div>
      )}

      {orphans > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border-2 border-[var(--mh-status-warning)] bg-[var(--mh-status-warning-bg)] px-3 py-2" data-guide="first-year">
          <label htmlFor="idb-first-year" className="text-[13px] font-semibold text-tertiary-dark dark:text-[var(--mh-fg)]">
            {orphans} value{orphans > 1 ? 's have' : ' has'} no year yet. Which year belongs to the first of them?
          </label>
          <input ref={yearBox} id="idb-first-year" inputMode="numeric" value={firstYear} onChange={(e) => setFirstYear(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
            onKeyDown={(e) => { if (e.key === 'Enter') fillYears(); }} placeholder="e.g. 2015"
            className="mh-focus w-24 rounded-md border border-grey-300 bg-white px-2 py-1 font-mono text-[13px] tabular-nums text-tertiary-dark placeholder:text-grey-600 dark:border-[var(--mh-border)] dark:bg-[var(--mh-bg)] dark:text-[var(--mh-fg)] dark:placeholder:text-[var(--mh-muted)]" />
          <button type="button" onClick={fillYears} className="mh-focus min-h-8 rounded-md bg-primary px-3 py-1.5 text-[12.5px] font-semibold text-white hover:opacity-90">Fill in the years</button>
          <span className="text-[12px] text-tertiary-dark dark:text-[var(--mh-fg)]">The values below it get the next years, one per row.</span>
        </div>
      )}

      <div
        onPaste={onPaste}
        data-guide="grid"
        className="relative max-h-[520px] overflow-auto rounded-lg border border-grey-300 bg-white [--mh-focus-ring-offset:-3px] dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]"
      >
        <table className="w-full border-collapse">
          <caption className="sr-only">Yearly values of the indicator. Paste from Excel into any cell, or type. One row per year. Control and Delete removes the row you are in.</caption>
          <thead className="sticky top-0 z-10">
            <tr>
              <th scope="col" className={`${th} w-7 text-center sm:w-9`}><span className="sr-only">Row</span></th>
              <th scope="col" className={`${th} w-[64px] border-l sm:w-[92px]`}>Year</th>
              <th scope="col" className={`${th} w-[96px] border-l sm:w-[150px]`}>Value{unit ? <span className={thUnit}> in {unit}</span> : null}</th>
              {hasStored && <th scope="col" className={`${th} w-[84px] border-l sm:w-[120px]`}>In the database now</th>}
              <th scope="col" className={`${th} border-l`}>Result</th>
              <th scope="col" className={`${th} w-9 border-l`}><span className="sr-only">Remove</span></th>
            </tr>
          </thead>
          <tbody>
            {view.map((r, i) => {
              const st = states[i];
              const old = /^\d{4}$/.test(r.year.trim()) ? stored.get(Number(r.year)) : undefined;
              const tint = st?.kind === 'error' ? 'bg-[var(--mh-status-danger-bg)]' : st?.kind === 'change' || st?.kind === 'year' || st?.hint ? 'bg-[var(--mh-status-warning-bg)]' : '';
              const td = 'border-b border-l border-grey-200 p-0 dark:border-[var(--mh-border)]';
              const msg = st && (st.kind === 'error' || st.kind === 'year' || st.hint) ? `idb-row-${i}-msg` : undefined;
              return (
                <tr key={i} className={tint}>
                  <td className="select-none border-b border-grey-200 bg-grey-50 text-center font-mono text-[11px] text-grey-600 dark:border-[var(--mh-border)] dark:bg-[var(--mh-bg)] dark:text-[var(--mh-muted)]">{i + 1}</td>
                  <td className={td}>
                    <input
                      ref={(el) => { if (el) refs.current.set(`${i}:0`, el); else refs.current.delete(`${i}:0`); }}
                      data-cell="year" inputMode="numeric" autoComplete="off" spellCheck={false}
                      className={cellCls} value={r.year} placeholder={empty && i === 0 ? '2015' : undefined}
                      aria-label={`Year, row ${i + 1}`} aria-invalid={(st?.kind === 'error' || st?.kind === 'year') && st.cell === 'year'} aria-describedby={st?.cell === 'year' ? msg : undefined}
                      onFocus={() => { focus.current = { r: i, c: 0 }; }}
                      onChange={(e) => edit(i, 'year', e.target.value)} onBlur={() => tidy(i, 'year')} onKeyDown={(e) => onKey(e, i, 0)}
                    />
                  </td>
                  <td className={td}>
                    <input
                      ref={(el) => { if (el) refs.current.set(`${i}:1`, el); else refs.current.delete(`${i}:1`); }}
                      data-cell="value" inputMode="decimal" autoComplete="off" spellCheck={false}
                      className={cellCls} value={r.value} placeholder={empty && i === 0 ? 'e.g. 412.5' : undefined}
                      aria-label={`Value${r.year.trim() ? ` for ${r.year.trim()}` : `, row ${i + 1}`}`} aria-invalid={st?.kind === 'error' && st.cell === 'value'} aria-describedby={st?.cell !== 'year' ? msg : undefined}
                      onFocus={() => { focus.current = { r: i, c: 1 }; }}
                      onChange={(e) => edit(i, 'value', e.target.value)} onBlur={() => tidy(i, 'value')} onKeyDown={(e) => onKey(e, i, 1)}
                    />
                  </td>
                  {hasStored && (
                    <td className={`${td} px-2.5 font-mono text-[12.5px] tabular-nums text-tertiary dark:text-[var(--mh-muted)]`}>{old != null ? fmtNum(old) : <span className="text-grey-500 dark:text-[var(--mh-muted)]">—</span>}</td>
                  )}
                  <td className={`${td} px-2 py-1 text-[12px] leading-snug sm:px-2.5`} id={msg}>
                    {st && (
                      <span className={ICON[st.kind].cls}>
                        <span aria-hidden="true" className={ICON[st.kind].mark ? 'font-bold text-[var(--mh-status-warning)]' : undefined}>{ICON[st.kind].icon}</span> {st.text}
                      </span>
                    )}
                    {st?.hint && (
                      <span className="block text-tertiary-dark dark:text-[var(--mh-fg)]">
                        <span aria-hidden="true" className="font-bold text-[var(--mh-status-warning)]">△</span> {st.hint}
                      </span>
                    )}
                  </td>
                  <td className={`${td} text-center`}>
                    {!isBlank(r) && (
                      <button type="button" tabIndex={-1} className="mh-focus min-h-6 rounded px-2 py-1 text-[12px] text-tertiary hover:text-[var(--mh-status-danger)] dark:text-[var(--mh-muted)]" aria-label={`Remove row ${i + 1}${r.year.trim() ? ` (${r.year.trim()})` : ''}`} title="Remove this row (Ctrl+Delete)"
                        onClick={() => commit(rows.filter((_, j) => j !== i))}>✕</button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-[12.5px] text-tertiary-dark dark:text-[var(--mh-fg)]" aria-live="polite" data-guide="grid-summary">
        {empty ? (
          <span className="text-tertiary dark:text-[var(--mh-muted)]">The table is empty. Paste your numbers, or type a year and its value in the first row.</span>
        ) : (
          <>
            <b className="font-mono tabular-nums">{count}</b>{countText}
            {tally.toCheck > 0 && <span> · {tally.toCheck} value{s(tally.toCheck)} to check (marked <span aria-hidden="true" className="font-bold text-[var(--mh-status-warning)]">△</span>)</span>}
            {tally.noYear > 0 && <span className="font-semibold"> · {tally.noYear} value{tally.noYear > 1 ? 's need' : ' needs'} a year</span>}
            {tally.toCorrect > 0 && <span className="font-semibold text-[var(--mh-status-danger)]"> · {tally.toCorrect} row{s(tally.toCorrect)} to correct (marked red)</span>}
          </>
        )}
      </p>
      {!empty && (
        <p className="text-[12px] text-tertiary dark:text-[var(--mh-muted)]">
          Enter and the arrow keys move between cells. <kbd className={kbd}>Ctrl</kbd>+<kbd className={kbd}>Delete</kbd> or ✕ removes a row. “Undo” takes the last change back.
        </p>
      )}

      {last && (
        <div className="rounded-lg border border-grey-200 bg-grey-50 p-3 text-[12.5px] dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]" data-guide="paste-notes">
          <p className="font-bold text-tertiary-dark dark:text-[var(--mh-fg)]">What the page did with your paste</p>
          <ul className="mt-1 space-y-0.5 text-tertiary dark:text-[var(--mh-muted)]">
            <li>• {last.ok + last.noYear} value{s(last.ok + last.noYear)} read{last.block.series[last.idx].named ? ` from “${last.block.series[last.idx].label}”` : ''}.</li>
            {last.toCorrect > 0 && <li className="font-semibold text-[var(--mh-status-danger)]">• {last.toCorrect} row{last.toCorrect > 1 ? 's need' : ' needs'} correcting (marked red in the table).</li>}
            {last.notes.map((n) => <li key={n}>• {n}</li>)}
          </ul>
          {last.ambiguous && last.example && (() => {
            const example = last.example;
            const readings = (['.', ','] as Decimal[]).map((d) => ({ d, c: readCell(example, d) })).filter((x) => x.c.ok) as { d: Decimal; c: { ok: true; value: number } }[];
            if (readings.length < 2) return null;
            return (
              <div className="mt-2 rounded-md border border-[var(--mh-status-warning)] bg-[var(--mh-status-warning-bg)] px-2.5 py-2 text-tertiary-dark dark:text-[var(--mh-fg)]" role="group" aria-label={`How should ${example} be read?`}>
                <p><b>Please check:</b> how should “{example}” be read?</p>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {readings.map(({ d, c }) => {
                    const on = last.decimal === d;
                    return (
                      <button key={d} type="button" aria-pressed={on}
                        className={`mh-focus min-h-8 rounded-md border px-2.5 py-1 text-left ${on ? 'border-secondary bg-white font-semibold dark:bg-[var(--mh-bg)]' : 'border-grey-300 bg-white/60 hover:bg-white dark:border-[var(--mh-border)] dark:bg-transparent dark:hover:bg-[var(--mh-bg)]'}`}
                        onClick={() => { if (!on) applySeries(last.block, last.idx, last.at, { decimal: d, base: last.before, example }); }}>
                        {on && <span aria-hidden="true">✓ </span>}<b className="font-mono tabular-nums">{canonical(c.value)}</b> — {Number.isInteger(c.value) ? 'a whole number' : 'a number with decimals'}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-1.5">The table now shows the reading with the tick. Choose the other one if that is wrong: all values of this paste are read again.</p>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}

/**
 * Small pictures of the layouts that can be pasted. Shown while the table is empty.
 * The figures in them are real: Eurostat, recycling rate of municipal waste
 * (sdg_11_60, % of total waste generated), EU-27 and Germany, 2022–2024, as
 * published on 15 October 2026 and consulted on 16 December 2026.
 */
export function PasteLayouts() {
  const cell = 'border border-grey-300 px-1.5 py-0.5 font-mono text-[10.5px] tabular-nums dark:border-[var(--mh-border)]';
  const head = `${cell} bg-grey-100 font-sans font-semibold dark:bg-[var(--mh-bg)]`;
  const fig = 'rounded-md border border-grey-200 bg-white p-2.5 dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]';
  const cap = 'mb-1.5 text-[12px] font-semibold text-tertiary-dark dark:text-[var(--mh-fg)]';
  const sub = 'mt-1.5 text-[11.5px] leading-snug text-tertiary dark:text-[var(--mh-muted)]';
  return (
    <div data-guide="layouts">
      <p className="text-[13px] font-bold text-tertiary-dark dark:text-[var(--mh-fg)]">Copy it as it is in Excel — all of these work</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <div className={fig}>
          <p className={cap}>Years down, values beside them</p>
          <table className="border-collapse"><tbody>
            <tr><td className={head}>Year</td><td className={head}>Value</td></tr>
            <tr><td className={cell}>2022</td><td className={cell}>49,1</td></tr>
            <tr><td className={cell}>2023</td><td className={cell}>47,9</td></tr>
            <tr><td className={cell}>2024</td><td className={cell}>49,4</td></tr>
          </tbody></table>
          <p className={sub}>With or without the heading row.</p>
        </div>
        <div className={fig}>
          <p className={cap}>Years across, values below</p>
          <table className="border-collapse"><tbody>
            <tr><td className={head}>2022</td><td className={head}>2023</td><td className={head}>2024</td></tr>
            <tr><td className={cell}>49,1</td><td className={cell}>47,9</td><td className={cell}>49,4</td></tr>
          </tbody></table>
          <p className={sub}>As in most Eurostat tables. The page turns it round.</p>
        </div>
        <div className={fig}>
          <p className={cap}>Only the values</p>
          <table className="border-collapse"><tbody>
            <tr><td className={cell}>49,1</td><td className={cell}>47,9</td><td className={cell}>49,4</td></tr>
          </tbody></table>
          <p className={sub}>One row or one column. You then type the first year and the page fills in the rest.</p>
        </div>
        <div className={fig}>
          <p className={cap}>A whole table with several rows of values</p>
          <table className="border-collapse"><tbody>
            <tr><td className={head}>TIME</td><td className={head}>2022</td><td className={head}>2023</td><td className={head}>2024</td></tr>
            <tr><td className={cell}>EU-27</td><td className={cell}>49.1</td><td className={cell}>47.9</td><td className={cell}>49.4</td></tr>
            <tr><td className={cell}>Germany</td><td className={cell}>69.6</td><td className={cell}>68.7</td><td className={cell}>69.0</td></tr>
          </tbody></table>
          <p className={sub}>The page asks which row you want.</p>
        </div>
      </div>
      <p className={`${sub} mt-2`}>
        Decimal commas (49,1), thousands separators (1 234 or 1,234), % and € signs and Eurostat flags such as (p) are understood. Empty cells and “:” are skipped, and the page says which years.
      </p>
      <p className={`${sub} mt-1`}>
        A cell that cannot be read is never dropped: it stays in the table, marked red. The table takes one value per calendar year, so quarterly or monthly values cannot be pasted.
      </p>
      <p className={`${sub} mt-1`}>Figures in the pictures: Eurostat, recycling rate of municipal waste (sdg_11_60), in %.</p>
    </div>
  );
}
