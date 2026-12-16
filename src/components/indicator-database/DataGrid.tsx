/**
 * M · 57 — the entry table of "Add or update data".
 *
 * A small spreadsheet for yearly values: two columns, Year and Value. The
 * user clicks a cell and pastes straight from Excel (Ctrl+V), or types.
 * Whatever shape the copied block has — years down or across, with or
 * without headings, one series or several — is worked out by
 * src/lib/indicator-database/paste.ts; this component shows the result row
 * by row, says in plain words what it did, and lets the user undo it.
 *
 * What it guarantees:
 *   • nothing is dropped silently: a cell that cannot be read stays in the
 *     table as pasted, marked red, until the user corrects or removes it;
 *   • what is shown is what is stored: readable numbers are rewritten with a
 *     decimal point, so "412,5" visibly becomes "412.5";
 *   • every paste, clear, sort and row removal can be undone.
 *
 * Keyboard: Enter and the arrow keys move between cells as in Excel; Tab
 * moves Year → Value → next row.
 * AI-compiled — pending Secretariat verification.
 */
'use client';

import { useMemo, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';
import { showToast } from '@/components/ui/ToastHost';
import type { SeriesPoint } from '@/lib/indicator-database/types';
import type { Issue, YearValue } from '@/lib/indicator-database/submissions';
import {
  YEAR_MAX, YEAR_MIN, canonical, inferDecimal, readBlock, readCell, splitBlock, yearOf,
  type Decimal, type PastedBlock,
} from '@/lib/indicator-database/paste';

export interface Row {
  year: string;
  value: string;
}

/** What a paste revealed about the series, for the "Describe" step. */
export interface PasteInfo {
  /** Heading of the pasted series, when the block had one. */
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

/** The rows that are complete (a year and a number), and what is wrong with the others. */
export function rowsToPoints(rows: Row[]): { points: YearValue[]; cell: Map<number, string> } {
  const points: YearValue[] = [];
  const cell = new Map<number, string>();
  rows.forEach((r, i) => {
    const y = r.year.trim(), v = r.value.trim();
    if (!y && !v) return;
    if (!y) {
      cell.set(i, 'Add the year for this value.');
      return;
    }
    if (!/^\d{4}$/.test(y)) {
      cell.set(i, `“${y}” is not a year.`);
      return;
    }
    const c = readCell(v);
    if (c.ok) points.push({ year: Number(y), value: c.value });
    else if (c.missing) cell.set(i, 'Type the value, or remove the row.');
    else cell.set(i, `“${c.text}” is not a number.`);
  });
  return { points, cell };
}

function sortRows(rows: Row[]): Row[] {
  const dated = rows.filter((r) => /^\d{4}$/.test(r.year.trim()));
  const rest = rows.filter((r) => !/^\d{4}$/.test(r.year.trim()) && !isBlank(r));
  return [...dated.sort((a, b) => Number(a.year) - Number(b.year)), ...rest];
}

type Sel = { r: number; c: 0 | 1 };
type Tone = 'ok' | 'new' | 'same' | 'change' | 'warn' | 'error';

interface LastPaste {
  before: Row[];
  block: PastedBlock;
  idx: number;
  at: Sel | null;
  decimal: Decimal;
  ambiguous: boolean;
  example?: string;
  notes: string[];
  read: number;
}

const TONE: Record<Tone, { cls: string; icon: string }> = {
  ok: { cls: 'text-[var(--mh-status-success)]', icon: '✓' },
  new: { cls: 'text-[var(--mh-status-success)]', icon: '✓' },
  same: { cls: 'text-tertiary dark:text-[var(--mh-muted)]', icon: '=' },
  // The warning token does not reach 4.5:1 on its own tint, so the words stay dark and only the mark is coloured.
  change: { cls: 'text-tertiary-dark dark:text-[var(--mh-fg)]', icon: '↻' },
  warn: { cls: 'text-tertiary-dark dark:text-[var(--mh-fg)]', icon: '△' },
  error: { cls: 'font-semibold text-[var(--mh-status-danger)]', icon: '⚠' },
};

const tool =
  'mh-focus inline-flex items-center gap-1.5 rounded-md border border-grey-300 bg-white px-3 py-1.5 text-[12.5px] font-semibold text-tertiary-dark hover:bg-grey-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)] dark:text-[var(--mh-fg)]';

export default function DataGrid({ rows, setRows, existing, issues, unit, onPasteInfo, minRows = 8 }: {
  rows: Row[];
  setRows: (r: Row[]) => void;
  /** The stored series of the indicator (empty for a new indicator). */
  existing: SeriesPoint[];
  /** Issues from the shared validators; those whose field is a year show in that row. */
  issues: Issue[];
  unit: string;
  onPasteInfo?: (info: PasteInfo) => void;
  minRows?: number;
}) {
  const [history, setHistory] = useState<Row[][]>([]);
  const [chooser, setChooser] = useState<{ block: PastedBlock; at: Sel | null; pick: number } | null>(null);
  const [last, setLast] = useState<LastPaste | null>(null);
  const [firstYear, setFirstYear] = useState('');
  const focus = useRef<Sel | null>(null);
  const refs = useRef(new Map<string, HTMLInputElement>());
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
  const edit = (i: number, k: keyof Row, v: string) => {
    const next = rows.slice();
    while (next.length <= i) next.push({ ...BLANK });
    next[i] = { ...next[i], [k]: v };
    setRows(trimRows(next));
  };
  /** On leaving a cell, show the number as it was understood ("412,5" → "412.5"). */
  const tidy = (i: number, k: keyof Row) => {
    const raw = rows[i]?.[k] ?? '';
    if (!raw.trim()) return;
    if (k === 'year') {
      const y = yearOf(raw);
      if (y != null && String(y) !== raw) edit(i, 'year', String(y));
      else if (raw !== raw.trim()) edit(i, 'year', raw.trim());
      return;
    }
    const c = readCell(raw);
    if (c.ok && canonical(c.value) !== raw) edit(i, 'value', canonical(c.value));
  };

  // ── paste ──────────────────────────────────────────────────────────────

  const applySeries = (block: PastedBlock, idx: number, at: Sel | null, opts: { decimal?: Decimal; base?: Row[]; example?: string } = {}) => {
    const before = opts.base ?? rows;
    const series = block.series[idx];
    const fmt = opts.decimal ? { decimal: opts.decimal, ambiguous: true, example: opts.example } : inferDecimal(series.cells);
    const next = before.map((r) => ({ ...r }));
    let read = 0, missing = 0, bad = 0;
    const stripped = new Map<string, number>();
    /** Text for the value cell, or null when the pasted cell holds no value. */
    const put = (raw: string): string | null => {
      const c = readCell(raw, fmt.decimal);
      if (!c.ok && c.missing) {
        missing++;
        return null;
      }
      if (!c.ok) {
        bad++;
        return raw.trim();
      }
      read++;
      for (const s of c.stripped?.split(' ') ?? []) stripped.set(s, (stripped.get(s) ?? 0) + 1);
      return canonical(c.value);
    };
    let result: Row[];
    if (block.years) {
      // Years came with the values: put each value on its year, replacing a row that already holds that year.
      const where = new Map<string, number>();
      next.forEach((r, i) => r.year.trim() && where.set(r.year.trim(), i));
      const seen = new Set<number>();
      block.years.forEach((y, k) => {
        const v = put(series.cells[k] ?? '');
        if (v == null) return;
        const key = String(y);
        if (!seen.has(y) && where.has(key)) next[where.get(key)!] = { year: key, value: v };
        else next.push({ year: key, value: v }); // a year repeated in the block stays visible as a duplicate
        if (!where.has(key)) where.set(key, next.length - 1);
        seen.add(y);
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
        if (v != null) next[i] = { ...next[i], value: v };
      });
      // Continue the years from the row above, where there is one.
      for (let i = r0; i < r0 + series.cells.length; i++) {
        if (next[i].year.trim() || !next[i].value.trim()) continue;
        let j = i - 1;
        while (j >= Math.max(0, r0 - 1) && yearOf(next[j].year) == null) j--;
        if (j >= Math.max(0, r0 - 1) && j >= 0) next[i] = { ...next[i], year: String(yearOf(next[j].year)! + (i - j)) };
      }
      result = next;
    }
    const notes = [...block.notes];
    // Say what was rewritten, with a cell of this very paste as the example.
    const shown = (test: (c: string) => boolean) => {
      const raw = series.cells.find((c) => test(c) && readCell(c, fmt.decimal).ok);
      const c = raw ? readCell(raw, fmt.decimal) : null;
      return raw && c?.ok ? `“${raw.trim()}” is shown as ${canonical(c.value)}` : null;
    };
    const comma = fmt.decimal === ',' ? shown((c) => c.includes(',')) : null;
    if (comma) notes.push(`Decimal commas were turned into decimal points: ${comma}.`);
    const thousands = fmt.decimal === '.' ? shown((c) => /\d,\d{3}/.test(c)) : null;
    if (thousands) notes.push(`Commas between thousands were taken out: ${thousands}.`);
    for (const [sym, k] of stripped) notes.push(`“${sym}” was taken off ${k} cell${k > 1 ? 's' : ''}.`);
    if (missing) notes.push(`${missing} empty or “not available” cell${missing > 1 ? 's were' : ' was'} skipped: nothing is stored for ${missing > 1 ? 'those years' : 'that year'}.`);
    if (bad) notes.push(`${bad} cell${bad > 1 ? 's' : ''} could not be read as a number and ${bad > 1 ? 'are' : 'is'} marked red in the table. Correct or remove ${bad > 1 ? 'them' : 'it'}.`);
    if (!read && !bad) {
      showToast({ tone: 'warning', message: 'Nothing to paste', description: 'The copied cells hold no numbers.' });
      return;
    }
    if (opts.base) setRows(trimRows(result)); // re-reading the same paste: the undo step is already there
    else commit(result, before);
    setLast({ before, block, idx, at, decimal: fmt.decimal, ambiguous: fmt.ambiguous, example: fmt.example, notes, read });
    setChooser(null);
    onPasteInfo?.({ label: series.named ? series.label : null, percent: stripped.has('%') });
    if (!opts.base) {
      // No "Undo" on the toast itself: an older toast could then take back more than its own paste.
      showToast({
        tone: bad ? 'warning' : 'success',
        message: `${read} value${read === 1 ? '' : 's'} pasted${bad ? `, ${bad} to correct` : ''}`,
        description: 'Check them in the table. The “Undo” button above it takes the paste back.',
        timeoutMs: 4500,
      });
    }
  };

  const handleText = (text: string, at: Sel | null) => {
    const m = splitBlock(text);
    if (m.length === 1 && m[0].length === 1) {
      // A single cell: put it where the cursor is.
      const i = at ? at.r : Math.max(0, rows.findIndex((r) => !r.value.trim()));
      const k: keyof Row = at?.c === 0 ? 'year' : 'value';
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
      b.years!.forEach((y, k) => {
        while (next.length <= r0 + k) next.push({ ...BLANK });
        next[r0 + k] = { ...next[r0 + k], year: String(y) };
      });
      commit(next);
      showToast({ tone: 'success', message: `${b.years!.length} years pasted`, description: 'Now paste or type the values beside them.' });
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

  // ── other actions ──────────────────────────────────────────────────────

  const orphans = rows.filter((r) => r.value.trim() && !r.year.trim()).length;
  const fillYears = () => {
    const first = yearOf(firstYear);
    if (first == null) {
      showToast({ tone: 'warning', message: 'Type the first year', description: `A year between ${YEAR_MIN} and ${YEAR_MAX}, e.g. 2015.` });
      return;
    }
    const i0 = rows.findIndex((r) => r.value.trim() && !r.year.trim());
    commit(rows.map((r, i) => (i >= i0 && r.value.trim() && !r.year.trim() ? { ...r, year: String(first + (i - i0)) } : r)));
    setFirstYear('');
  };
  const numericYears = rows.map((r) => r.year.trim()).filter((y) => /^\d{4}$/.test(y)).map(Number);
  const outOfOrder = numericYears.some((y, i) => i > 0 && y < numericYears[i - 1]);

  // ── what each row says ─────────────────────────────────────────────────

  const yearCount = new Map<string, number>();
  for (const r of rows) if (r.year.trim()) yearCount.set(r.year.trim(), (yearCount.get(r.year.trim()) ?? 0) + 1);
  const status = (r: Row): { tone: Tone; text: string; cell?: keyof Row } | null => {
    const y = r.year.trim(), v = r.value.trim();
    if (!y && !v) return null;
    if (!y) return { tone: 'error', text: 'Add the year', cell: 'year' };
    if (!/^\d{4}$/.test(y)) return { tone: 'error', text: `“${y}” is not a year`, cell: 'year' };
    if (Number(y) < YEAR_MIN || Number(y) > YEAR_MAX) return { tone: 'error', text: `Years run from ${YEAR_MIN} to ${YEAR_MAX}`, cell: 'year' };
    if ((yearCount.get(y) ?? 0) > 1) return { tone: 'error', text: `${y} is entered twice: remove one`, cell: 'year' };
    const c = readCell(v);
    if (!c.ok) return { tone: 'error', text: c.missing ? 'Type the value, or remove the row' : `“${c.text}” is not a number`, cell: 'value' };
    const err = issues.find((x) => x.field === y && x.level === 'error');
    if (err) return { tone: 'error', text: err.message, cell: 'value' };
    const warn = issues.find((x) => x.field === y && x.level === 'warning');
    if (warn) return { tone: 'warn', text: warn.message };
    const old = stored.get(Number(y));
    if (old == null) return hasStored ? { tone: 'new', text: 'New year' } : { tone: 'ok', text: 'Read' };
    if (old === c.value) return { tone: 'same', text: 'Same as stored: left out' };
    return { tone: 'change', text: `Replaces ${fmtNum(old)}` };
  };
  const states = view.map(status);
  const nOk = states.filter((s) => s && s.tone !== 'error').length;
  const nErr = states.filter((s) => s?.tone === 'error').length;
  const nNew = states.filter((s) => s?.tone === 'new').length;
  const nChange = states.filter((s) => s?.tone === 'change').length;
  const nSame = states.filter((s) => s?.tone === 'same').length;
  const span = numericYears.length ? `${Math.min(...numericYears)}–${Math.max(...numericYears)}` : '';

  // ── keyboard ───────────────────────────────────────────────────────────

  const go = (r: number, c: number) => {
    const el = refs.current.get(`${r}:${c}`);
    if (!el) return false;
    el.focus();
    el.select();
    return true;
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>, r: number, c: 0 | 1) => {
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

  const cellCls = 'mh-focus block w-full bg-transparent px-2.5 py-[7px] font-mono text-[13px] tabular-nums text-tertiary-dark placeholder:font-sans placeholder:text-grey-400 dark:text-[var(--mh-fg)]';
  const th = 'border-b border-grey-300 bg-grey-100 px-2.5 py-1.5 text-left text-[11px] font-bold uppercase tracking-[0.06em] text-tertiary-dark dark:border-[var(--mh-border)] dark:bg-[var(--mh-bg)] dark:text-[var(--mh-fg)]';

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" data-guide="paste-button" onClick={pasteButton} className="mh-focus inline-flex items-center gap-1.5 rounded-md bg-secondary px-3 py-1.5 text-[12.5px] font-semibold text-white hover:opacity-90">
          <span aria-hidden="true">⧉</span> Paste from Excel
        </button>
        <button type="button" onClick={undo} disabled={!history.length} className={tool}><span aria-hidden="true">↶</span> Undo</button>
        {outOfOrder && <button type="button" onClick={() => commit(sortRows(rows))} className={tool}>Sort by year</button>}
        <button type="button" onClick={() => { commit([]); setLast(null); }} disabled={empty} className={tool}>Clear the table</button>
        <span className="ml-auto text-[12px] text-tertiary dark:text-[var(--mh-muted)]">
          Click a cell, then <kbd className="rounded border border-grey-300 bg-grey-50 px-1 font-mono text-[11px]">Ctrl</kbd>+<kbd className="rounded border border-grey-300 bg-grey-50 px-1 font-mono text-[11px]">V</kbd> — or just type
        </span>
      </div>

      {chooser && (
        <div role="group" aria-label="Choose the series to paste" className="rounded-lg border-2 border-secondary bg-surface-teal p-3 dark:bg-[var(--mh-card)]">
          <p className="text-[13.5px] font-bold text-tertiary-dark dark:text-[var(--mh-fg)]">You copied {chooser.block.series.length} series. Which one is this indicator?</p>
          <p className="text-[12px] text-tertiary dark:text-[var(--mh-muted)]">One indicator holds one series. The others are not used; add them as separate indicators if you need them.</p>
          <ul className="mt-2 max-h-56 space-y-1 overflow-auto">
            {chooser.block.series.map((s, i) => {
              const fmt = inferDecimal(s.cells);
              const vals = s.cells.map((c) => readCell(c, fmt.decimal)).filter((c) => c.ok).map((c) => (c as { value: number }).value);
              return (
                <li key={i}>
                  <label className={`flex cursor-pointer items-baseline gap-2 rounded-md border px-2.5 py-1.5 text-[13px] ${chooser.pick === i ? 'border-secondary bg-white dark:bg-[var(--mh-bg)]' : 'border-transparent hover:bg-white/60'}`}>
                    <input type="radio" name="idb-series" checked={chooser.pick === i} onChange={() => setChooser({ ...chooser, pick: i })} className="mh-focus" />
                    <span className="font-semibold text-tertiary-dark dark:text-[var(--mh-fg)]">{s.label}</span>
                    <span className="truncate font-mono text-[12px] tabular-nums text-tertiary dark:text-[var(--mh-muted)]">
                      {vals.slice(0, 5).map(fmtNum).join(' · ')}{vals.length > 5 ? ' · …' : ''} ({vals.length} value{vals.length === 1 ? '' : 's'})
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="mh-focus rounded-md bg-primary px-3 py-1.5 text-[12.5px] font-semibold text-white hover:opacity-90" onClick={() => applySeries(chooser.block, chooser.pick, chooser.at)}>
              Use “{chooser.block.series[chooser.pick].label}”
            </button>
            <button type="button" className={tool} onClick={() => setChooser(null)}>Cancel</button>
          </div>
        </div>
      )}

      <div
        onPaste={onPaste}
        data-guide="grid"
        className="max-h-[520px] overflow-auto rounded-lg border border-grey-300 bg-white [--mh-focus-ring-offset:-3px] dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]"
      >
        <table className="w-full border-collapse">
          <caption className="sr-only">Yearly values of the indicator. Paste from Excel into any cell, or type. One row per year.</caption>
          <thead className="sticky top-0 z-10">
            <tr>
              <th scope="col" className={`${th} w-9 text-center`}><span className="sr-only">Row</span></th>
              <th scope="col" className={`${th} w-[92px] border-l`}>Year</th>
              <th scope="col" className={`${th} w-[150px] border-l`}>Value{unit ? <span className="ml-1 font-normal normal-case tracking-normal text-tertiary"> in {unit}</span> : null}</th>
              {hasStored && <th scope="col" className={`${th} w-[110px] border-l`}>Stored now</th>}
              <th scope="col" className={`${th} border-l`}>Check</th>
              <th scope="col" className={`${th} w-9 border-l`}><span className="sr-only">Remove</span></th>
            </tr>
          </thead>
          <tbody>
            {view.map((r, i) => {
              const s = states[i];
              const old = /^\d{4}$/.test(r.year.trim()) ? stored.get(Number(r.year)) : undefined;
              const tint = s?.tone === 'error' ? 'bg-[var(--mh-status-danger-bg)]' : s?.tone === 'change' || s?.tone === 'warn' ? 'bg-[var(--mh-status-warning-bg)]' : '';
              const td = 'border-b border-l border-grey-200 p-0 dark:border-[var(--mh-border)]';
              return (
                <tr key={i} className={tint}>
                  <td className="select-none border-b border-grey-200 bg-grey-50 text-center font-mono text-[11px] text-grey-500 dark:border-[var(--mh-border)] dark:bg-[var(--mh-bg)]">{i + 1}</td>
                  <td className={td}>
                    <input
                      ref={(el) => { if (el) refs.current.set(`${i}:0`, el); else refs.current.delete(`${i}:0`); }}
                      data-cell="year" inputMode="numeric" autoComplete="off" spellCheck={false}
                      className={cellCls} value={r.year} placeholder={empty && i === 0 ? '2015' : undefined}
                      aria-label={`Year, row ${i + 1}`} aria-invalid={s?.tone === 'error' && s.cell === 'year'}
                      onFocus={() => { focus.current = { r: i, c: 0 }; }}
                      onChange={(e) => edit(i, 'year', e.target.value)} onBlur={() => tidy(i, 'year')} onKeyDown={(e) => onKey(e, i, 0)}
                    />
                  </td>
                  <td className={td}>
                    <input
                      ref={(el) => { if (el) refs.current.set(`${i}:1`, el); else refs.current.delete(`${i}:1`); }}
                      data-cell="value" inputMode="decimal" autoComplete="off" spellCheck={false}
                      className={cellCls} value={r.value} placeholder={empty && i === 0 ? 'e.g. 412.5' : undefined}
                      aria-label={`Value${r.year.trim() ? ` for ${r.year.trim()}` : `, row ${i + 1}`}`} aria-invalid={s?.tone === 'error' && s.cell === 'value'}
                      onFocus={() => { focus.current = { r: i, c: 1 }; }}
                      onChange={(e) => edit(i, 'value', e.target.value)} onBlur={() => tidy(i, 'value')} onKeyDown={(e) => onKey(e, i, 1)}
                    />
                  </td>
                  {hasStored && (
                    <td className={`${td} px-2.5 font-mono text-[12.5px] tabular-nums text-tertiary dark:text-[var(--mh-muted)]`}>{old != null ? fmtNum(old) : <span className="text-grey-400">—</span>}</td>
                  )}
                  <td className={`${td} px-2.5 text-[12px] leading-snug`}>
                    {s && (
                      <span className={TONE[s.tone].cls}>
                        <span aria-hidden="true" className={s.tone === 'change' || s.tone === 'warn' ? 'font-bold text-[var(--mh-status-warning)]' : undefined}>{TONE[s.tone].icon}</span> {s.text}
                      </span>
                    )}
                  </td>
                  <td className={`${td} text-center`}>
                    {!isBlank(r) && (
                      <button type="button" tabIndex={-1} className="mh-focus rounded px-2 py-1 text-[12px] text-tertiary hover:text-[var(--mh-status-danger)]" aria-label={`Remove row ${i + 1}${r.year.trim() ? ` (${r.year.trim()})` : ''}`}
                        onClick={() => commit(rows.filter((_, j) => j !== i))}>✕</button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {orphans > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border-2 border-accent-orange/60 bg-surface-orange px-3 py-2 dark:bg-[var(--mh-card)]">
          <label htmlFor="idb-first-year" className="text-[13px] font-semibold text-tertiary-dark dark:text-[var(--mh-fg)]">
            {orphans} value{orphans > 1 ? 's have' : ' has'} no year yet. Which year is the first of them?
          </label>
          <input id="idb-first-year" inputMode="numeric" value={firstYear} onChange={(e) => setFirstYear(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
            onKeyDown={(e) => { if (e.key === 'Enter') fillYears(); }} placeholder="e.g. 2015"
            className="mh-focus w-24 rounded-md border border-grey-300 bg-white px-2 py-1 font-mono text-[13px] tabular-nums dark:border-[var(--mh-border)] dark:bg-[var(--mh-bg)]" />
          <button type="button" onClick={fillYears} className="mh-focus rounded-md bg-primary px-3 py-1.5 text-[12.5px] font-semibold text-white hover:opacity-90">Fill in the years</button>
          <span className="text-[12px] text-tertiary dark:text-[var(--mh-muted)]">The following values get the following years.</span>
        </div>
      )}

      <p className="text-[12.5px] text-tertiary-dark dark:text-[var(--mh-fg)]" aria-live="polite" data-guide="grid-summary">
        {empty ? (
          <span className="text-tertiary dark:text-[var(--mh-muted)]">The table is empty. Paste your numbers, or type a year and its value in the first row.</span>
        ) : (
          <>
            <b className="font-mono tabular-nums">{nOk}</b> value{nOk === 1 ? '' : 's'} ready{span ? ` (${span})` : ''}
            {hasStored && <> · {nNew} new year{nNew === 1 ? '' : 's'} · {nChange} replace{nChange === 1 ? 's' : ''} a stored value{nSame > 0 ? ` · ${nSame} already stored (left out)` : ''}</>}
            {nErr > 0 && <span className="font-semibold text-[var(--mh-status-danger)]"> · {nErr} row{nErr > 1 ? 's' : ''} to correct (marked red)</span>}
          </>
        )}
      </p>

      {last && (
        <div className="rounded-lg border border-grey-200 bg-grey-50 p-3 text-[12.5px] dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]" data-guide="paste-notes">
          <p className="font-bold text-tertiary-dark dark:text-[var(--mh-fg)]">What the page did with your paste</p>
          <ul className="mt-1 space-y-0.5 text-tertiary dark:text-[var(--mh-muted)]">
            <li>• {last.read} value{last.read === 1 ? '' : 's'} read{last.block.series[last.idx].named ? ` from “${last.block.series[last.idx].label}”` : ''}.</li>
            {last.notes.map((n) => <li key={n}>• {n}</li>)}
          </ul>
          {last.ambiguous && last.example && (
            <div className="mt-2 flex flex-wrap items-center gap-2 rounded-md border border-accent-orange/60 bg-surface-orange px-2.5 py-1.5 text-tertiary-dark dark:bg-transparent dark:text-[var(--mh-fg)]">
              <span>
                <b>Please check:</b> “{last.example}” was read as{' '}
                <b className="font-mono">{(() => { const c = readCell(last.example, last.decimal); return c.ok ? fmtNum(c.value) : '?'; })()}</b>.
              </span>
              <button type="button" className="mh-focus font-semibold text-primary underline dark:text-[#74CBC8]"
                onClick={() => applySeries(last.block, last.idx, last.at, { decimal: last.decimal === ',' ? '.' : ',', base: last.before, example: last.example })}>
                No, it means {(() => { const c = readCell(last.example, last.decimal === ',' ? '.' : ','); return c.ok ? fmtNum(c.value) : 'something else'; })()}
              </button>
            </div>
          )}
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
      <p className="text-[13px] font-bold text-tertiary-dark dark:text-[var(--mh-fg)]">Copy it as it is in your Excel file — all of these work</p>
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
          <p className={cap}>A whole table with several series</p>
          <table className="border-collapse"><tbody>
            <tr><td className={head}>TIME</td><td className={head}>2022</td><td className={head}>2023</td><td className={head}>2024</td></tr>
            <tr><td className={cell}>EU-27</td><td className={cell}>49.1</td><td className={cell}>47.9</td><td className={cell}>49.4</td></tr>
            <tr><td className={cell}>Germany</td><td className={cell}>69.6</td><td className={cell}>68.7</td><td className={cell}>69.0</td></tr>
          </tbody></table>
          <p className={sub}>The page asks which series you mean.</p>
        </div>
      </div>
      <p className={`${sub} mt-2`}>
        Decimal commas (49,1), thousands separators (1 234 or 1,234), % and € signs and Eurostat flags such as (p) are understood. Empty cells and “:” are skipped. A cell that cannot be read is never dropped: it stays in the table, marked red.
      </p>
      <p className={`${sub} mt-1`}>Figures in the pictures: Eurostat, recycling rate of municipal waste (sdg_11_60), in %.</p>
    </div>
  );
}
