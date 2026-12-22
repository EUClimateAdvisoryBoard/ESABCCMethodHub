/**
 * M · 57 — raw data and the formula that turns them into the final values.
 *
 * A table with one row per year and one column per raw series (A, B, C …), a
 * formula bar with buttons for the columns, the mathematical operators and a
 * few functions, and the result of every year beside the data. The calculation
 * is src/lib/indicator-database/derive.ts, the same as on the server.
 *
 * As in the table of final values, nothing is dropped silently: a cell that is
 * not a number stays and is marked red, and a year without a result says why.
 * AI-compiled — pending Secretariat verification.
 */
'use client';

import { useLayoutEffect, useMemo, useRef, useState, type ClipboardEvent } from 'react';
import { showToast } from '@/components/ui/ToastHost';
import type { DbIndicator } from '@/lib/indicator-database/types';
import { yearList, type Issue, type YearValue } from '@/lib/indicator-database/submissions';
import { MAX_COLUMNS, RECIPES, checkFormula, derive, letter, prettyFormula, type Derivation, type Derived } from '@/lib/indicator-database/derive';
import { YEAR_MAX, YEAR_MIN, canonical, inferDecimal, isMissing, readBlock, readCell, splitBlock, yearOf, type Decimal } from '@/lib/indicator-database/paste';
import type { Row } from './DataGrid';
import { btnSecondary, ink, link, muted } from './styles';

export interface RawDraft {
  cols: { label: string; unit: string }[];
  rows: { year: string; cells: string[] }[];
  formula: string;
}
export const EMPTY_RAW: RawDraft = { cols: [{ label: '', unit: '' }, { label: '', unit: '' }], rows: [], formula: '' };

const fmtNum = (v: number) => v.toLocaleString('en-GB', { maximumFractionDigits: 6 });
const s = (n: number) => (n === 1 ? '' : 's');
const colEmpty = (raw: RawDraft, c: number) => !raw.cols[c]?.label.trim() && raw.rows.every((r) => !(r.cells[c] ?? '').trim());
export const rawStarted = (raw: RawDraft | null | undefined) => !!raw && (raw.rows.some((r) => r.year.trim() || r.cells.some((c) => c?.trim())) || raw.cols.some((c) => c.label.trim()) || !!raw.formula.trim());

// ── from the table to the calculation and back ───────────────────────────

export interface Calculated {
  derivation: Derivation;
  points: YearValue[];
  left: Derived['left'];
  /** Problems of the table itself (cells, years); those of the formula come from the shared validator. */
  issues: Issue[];
  bad: Set<string>;
}

export function calculate(raw: RawDraft): Calculated {
  let n = raw.cols.length;
  while (n > 0 && colEmpty(raw, n - 1)) n--;
  const bad = new Set<string>();
  const count = new Map<string, number>();
  for (const r of raw.rows) if (r.year.trim()) count.set(r.year.trim(), (count.get(r.year.trim()) ?? 0) + 1);
  const columns = raw.cols.slice(0, n).map((c) => ({ label: c.label.trim(), unit: c.unit.trim(), points: [] as YearValue[] }));
  raw.rows.forEach((r, i) => {
    const y = Number(r.year.trim());
    const okYear = /^\d{4}$/.test(r.year.trim()) && y >= YEAR_MIN && y <= YEAR_MAX && count.get(r.year.trim()) === 1;
    if (!okYear && (r.year.trim() || r.cells.some((c) => c?.trim()))) bad.add(`${i}:y`);
    columns.forEach((c, j) => {
      const text = (r.cells[j] ?? '').trim();
      if (!text || isMissing(text)) return;
      const v = readCell(text);
      if (!v.ok) bad.add(`${i}:${j}`);
      else if (okYear) c.points.push({ year: y, value: v.value });
    });
  });
  columns.forEach((c) => c.points.sort((a, b) => a.year - b.year));
  const derivation = { formula: raw.formula.trim(), columns };
  const res = columns.length ? derive(derivation) : { points: [], left: [] };
  const issues: Issue[] = bad.size ? [{ code: 'raw-cells', level: 'error', field: 'points', message: `${bad.size} cell${s(bad.size)} of the raw data need${bad.size === 1 ? 's' : ''} correcting (marked red).` }] : [];
  return { derivation, points: res.points, left: res.left, issues, bad };
}

export function rawFrom(d: Derivation): RawDraft {
  const years = [...new Set(d.columns.flatMap((c) => c.points.map((p) => p.year)))].sort((a, b) => a - b);
  const maps = d.columns.map((c) => new Map(c.points.map((p) => [p.year, p.value])));
  return {
    cols: d.columns.map((c) => ({ label: c.label, unit: c.unit })),
    rows: years.map((y) => ({ year: String(y), cells: maps.map((m) => (m.has(y) ? canonical(m.get(y)!) : '')) })),
    formula: d.formula,
  };
}
/** The values of the plain table as raw column A, when the author decides to calculate from them. */
export const rawFromRows = (rows: Row[], label = '', unit = ''): RawDraft => ({
  ...EMPTY_RAW,
  cols: [{ label, unit }, { label: '', unit: '' }],
  rows: rows.filter((r) => r.year.trim() || r.value.trim()).map((r) => ({ year: r.year, cells: [r.value] })),
});

// ── paste ────────────────────────────────────────────────────────────────

interface Pasted { raw: RawDraft; cols: number[]; values: number; unused: number; ambiguous?: { example: string; decimal: Decimal } }

/** Lay a copied block into the table, from column `at.c` on (or the first empty column). */
export function pasteRaw(raw: RawDraft, text: string, at: { r: number; c: number } | null, force?: Decimal): Pasted | { error: string } {
  const b = readBlock(text);
  if ('error' in b) return b;
  const cols = raw.cols.map((c) => ({ ...c }));
  let rows = raw.rows.map((r) => ({ year: r.year, cells: [...r.cells] }));
  if (b.layout === 'years') {
    const r0 = at?.r ?? rows.length;
    b.yearCells!.forEach((y, k) => { while (rows.length <= r0 + k) rows.push({ year: '', cells: [] }); rows[r0 + k].year = y; });
    return { raw: { ...raw, rows }, cols: [], values: 0, unused: 0 };
  }
  // A series that brings its own years never lands on a column that already says something else for one of them:
  // the years it does not cover would keep the old numbers, and one column would hold two series.
  const clash = (c: number) => !!b.yearCells && b.series.some((ser, k) => ser.cells.some((cell, i) => {
    const old = rows.find((r) => r.year.trim() === b.yearCells![i])?.cells[c + k]?.trim();
    const v = readCell(cell, force ?? inferDecimal(ser.cells).decimal);
    return !!old && !isMissing(cell) && old !== (v.ok ? canonical(v.value) : cell.trim());
  }));
  let first = at && !clash(at.c) ? at.c : cols.findIndex((_, c) => cols.slice(c, c + b.series.length).every((__, k) => colEmpty(raw, c + k)));
  if (first < 0) first = cols.length;
  const used: number[] = [];
  let values = 0, ambiguous: Pasted['ambiguous'];
  const list = !b.yearCells;
  const r0 = list ? at?.r ?? 0 : 0;
  if (list && b.series[0].cells.some((c, k) => !isMissing(c) && !rows[r0 + k]?.year.trim())) {
    return { error: 'These values have no years. Copy the years together with the values, or enter the years in the table first.' };
  }
  b.series.forEach((ser, k) => {
    const c = first + k;
    if (c >= MAX_COLUMNS) return;
    while (cols.length <= c) cols.push({ label: '', unit: '' });
    used.push(c);
    if (ser.named && !cols[c].label.trim()) cols[c].label = ser.label;
    const f = inferDecimal(ser.cells);
    const decimal = force ?? f.decimal;
    if (f.ambiguous && f.example) ambiguous ??= { example: f.example, decimal };
    ser.cells.forEach((cell, i) => {
      if (isMissing(cell)) return;
      const v = readCell(cell, decimal);
      // Written differently from the rest of its column ("650,5" among "1,234.5"): reading it would be a guess, so it stays red.
      const out = v.ok ? canonical(v.value) : readCell(cell).ok ? `${cell.trim()} ?` : cell.trim();
      let row = list ? rows[r0 + i] : rows.find((r) => r.year.trim() === b.yearCells![i]);
      if (!row) rows.push(row = { year: b.yearCells![i], cells: [] });
      while (row.cells.length <= c) row.cells.push('');
      row.cells[c] = out;
      values++;
    });
  });
  rows = rows.filter((r) => r.year.trim() || r.cells.some((c) => c.trim())).sort((x, y) => (yearOf(x.year) ?? 9999) - (yearOf(y.year) ?? 9999));
  return { raw: { ...raw, cols, rows }, cols: used, values, unused: b.series.length - used.length, ambiguous };
}

// ── the switch above the values ──────────────────────────────────────────

/** `count`: how many final values the formula has put into “Final values”. */
export function ValuesMode({ raw, count, onFinal, onRaw }: { raw: boolean; count: number; onFinal: () => void; onRaw: () => void }) {
  const item = (on: boolean, text: string, click: () => void, guide: string) => (
    <button type="button" role="radio" aria-checked={on} onClick={() => { if (!on) click(); }} data-guide={guide}
      className={`mh-focus min-h-8 rounded-md px-3 py-1.5 text-[13px] font-semibold ${on ? 'bg-primary text-white' : `${ink} hover:bg-grey-100 dark:hover:bg-[var(--mh-bg)]`}`}>{text}</button>
  );
  return (
    <div role="radiogroup" aria-label="What are you entering?" className="mb-3 inline-flex flex-wrap gap-1 rounded-lg border border-grey-300 p-1 dark:border-[var(--mh-border)]">
      {item(!raw, `Final values${count ? ` (${count})` : ''}`, onFinal, 'mode-final')}
      {item(raw, 'Raw data + formula', onRaw, 'mode-raw')}
    </div>
  );
}

// ── the table and the formula bar ────────────────────────────────────────

const OPERATORS: [show: string, insert: string, name: string][] = [
  ['+', ' + ', 'plus'], ['−', ' - ', 'minus'], ['×', ' * ', 'times'], ['÷', ' / ', 'divided by'], ['(', '(', 'open bracket'], [')', ')', 'close bracket'], ['xⁿ', '^', 'to the power of'],
];
const FUNCTION_HELP: [show: string, insert: string, help: string][] = [
  ['PREV(A)', 'PREV(A)', 'the value of A one year earlier'],
  ['AT(A, 2005)', 'AT(A, 2005)', 'the value of A in a fixed year'],
  ['ROUND(A, 1)', 'ROUND(A, 1)', 'rounded to one decimal'],
  ['ABS(A)', 'ABS(A)', 'without the minus sign'],
  ['MIN(A, B)', 'MIN(A, B)', 'the smaller of the two'],
  ['MAX(A, B)', 'MAX(A, B)', 'the larger of the two'],
];

export default function RawData({ raw, setRaw, calc, unit }: { raw: RawDraft; setRaw: (r: RawDraft) => void; calc: Calculated; unit: string }) {
  const [history, setHistory] = useState<RawDraft[]>([]);
  const [ask, setAsk] = useState<{ before: RawDraft; text: string; at: { r: number; c: number } | null; example: string; decimal: Decimal } | null>(null);
  const focus = useRef<{ r: number; c: number } | null>(null);
  const formula = useRef<HTMLInputElement>(null);
  /** Where the cursor goes after a button has written into the formula: set before the next key can arrive. */
  const caret = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (caret.current == null) return;
    formula.current?.focus();
    formula.current?.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  }, [raw.formula]);
  const check = useMemo(() => checkFormula(raw.formula, calc.derivation.columns.length), [raw.formula, calc.derivation.columns.length]);
  const result = new Map(calc.points.map((p) => [p.year, p.value]));
  const why = new Map(calc.left.map((x) => [x.year, x.why]));
  const empty = raw.rows.length === 0;
  const view = [...raw.rows, ...Array.from({ length: Math.max(2, 8 - raw.rows.length) }, () => ({ year: '', cells: [] as string[] }))];

  const commit = (next: RawDraft) => { setHistory((h) => [...h.slice(-29), raw]); setRaw(next); };
  const undo = () => { const p = history.at(-1); if (p) { setHistory(history.slice(0, -1)); setRaw(p); setAsk(null); } };
  const edit = (r: number, c: number | 'y', v: string) => {
    const rows = raw.rows.map((x) => ({ year: x.year, cells: [...x.cells] }));
    while (rows.length <= r) rows.push({ year: '', cells: [] });
    if (c === 'y') rows[r].year = v;
    else { while (rows[r].cells.length <= c) rows[r].cells.push(''); rows[r].cells[c] = v; }
    while (rows.length && !rows.at(-1)!.year.trim() && rows.at(-1)!.cells.every((x) => !x.trim())) rows.pop();
    setRaw({ ...raw, rows });
  };
  const tidy = (r: number, c: number) => {
    const text = raw.rows[r]?.cells[c] ?? '';
    const v = readCell(text);
    if (v.ok && canonical(v.value) !== text) edit(r, c, canonical(v.value));
  };
  const setCol = (c: number, p: Partial<RawDraft['cols'][number]>) => setRaw({ ...raw, cols: raw.cols.map((x, i) => (i === c ? { ...x, ...p } : x)) });
  const removeCol = (c: number) => commit({ ...raw, cols: raw.cols.filter((_, i) => i !== c), rows: raw.rows.map((r) => ({ ...r, cells: r.cells.filter((_, i) => i !== c) })) });

  const take = (text: string, at: { r: number; c: number } | null, force?: Decimal, base = raw) => {
    const p = pasteRaw(base, text, at, force);
    if ('error' in p) { showToast({ tone: 'warning', message: 'That could not be pasted', description: p.error, timeoutMs: 14000 }); return; }
    if (force) setRaw(p.raw); else commit(p.raw);
    setAsk(p.ambiguous ? { before: base, text, at, ...p.ambiguous } : null);
    if (!force && p.values) {
      const names = p.cols.map(letter).join(', ');
      showToast({
        tone: p.unused ? 'warning' : 'success', message: `${p.values} value${s(p.values)} pasted into column${s(p.cols.length)} ${names}`,
        description: p.unused ? `${p.unused} further column${s(p.unused)} did not fit: the table takes ${MAX_COLUMNS}.` : 'Now write the formula under the table.',
      });
    }
  };
  const onPaste = (e: ClipboardEvent<HTMLDivElement>) => {
    const text = e.clipboardData.getData('text/plain');
    const m = splitBlock(text);
    if (!m.length || (m.length === 1 && m[0].length === 1)) return;
    e.preventDefault();
    take(text, focus.current);
  };
  const pasteButton = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text.trim()) take(text, null);
      else showToast({ tone: 'warning', message: 'The clipboard is empty', description: 'Copy the cells in Excel first (Ctrl+C).' });
    } catch {
      showToast({ tone: 'warning', message: 'The browser did not allow reading the clipboard', description: 'Click a cell of the table and press Ctrl+V instead.', timeoutMs: 14000 });
    }
  };
  /** Put text where the cursor stands in the formula. */
  const insert = (t: string) => {
    const el = formula.current;
    const a = el?.selectionStart ?? raw.formula.length, b = el?.selectionEnd ?? a;
    const next = `${raw.formula.slice(0, a)}${t}${raw.formula.slice(b)}`.replace(/ {2,}/g, ' ');
    const cursor = next.length - (raw.formula.length - b);
    caret.current = cursor;
    setRaw({ ...raw, formula: next });
  };

  const n = Math.max(1, calc.derivation.columns.length);
  const firstYear = calc.derivation.columns[0]?.points[0]?.year ?? 2005;
  const td = 'border-b border-l border-grey-200 p-0 dark:border-[var(--mh-border)]';
  const cell = `mh-focus block w-full min-w-[84px] bg-transparent px-2 py-[6px] font-mono text-[13px] tabular-nums ${ink}`;
  const head = `mh-focus block w-full bg-transparent px-2 py-1 text-[12px] font-normal normal-case tracking-normal placeholder:text-grey-600 dark:placeholder:text-[var(--mh-muted)] ${ink}`;
  const th = `border-b border-grey-300 bg-grey-100 text-left align-top text-[11px] font-bold dark:border-[var(--mh-border)] dark:bg-[var(--mh-bg)] ${ink}`;
  const key = 'mh-focus min-h-8 min-w-8 rounded-md border border-grey-300 bg-white px-2 py-1 font-mono text-[13px] font-semibold hover:bg-grey-50 dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)] dark:hover:bg-[var(--mh-bg)] ' + ink;
  const error = raw.formula.trim() && 'error' in check ? check.error : '';

  return (
    <div className="min-w-0 space-y-3" data-guide="raw-data">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={pasteButton} data-guide="raw-paste" className="mh-focus inline-flex min-h-8 items-center gap-1.5 rounded-md bg-secondary px-3 py-1.5 text-[12.5px] font-semibold text-white hover:opacity-90"><span aria-hidden="true">⧉</span> Paste from Excel</button>
        <button type="button" onClick={undo} disabled={!history.length} className={`${btnSecondary} !px-3 !py-1.5 !text-[12.5px]`}><span aria-hidden="true">↶</span> Undo</button>
        <button type="button" onClick={() => commit({ ...raw, cols: [...raw.cols, { label: '', unit: '' }] })} disabled={raw.cols.length >= MAX_COLUMNS} className={`${btnSecondary} !px-3 !py-1.5 !text-[12.5px]`}>+ Column</button>
        <span className={muted}>Copy the years and one or more columns in Excel, then paste.</span>
      </div>
      {ask && (
        <p className={`flex flex-wrap items-center gap-2 rounded-md border border-[var(--mh-status-warning)] bg-[var(--mh-status-warning-bg)] px-3 py-2 text-[12.5px] ${ink}`} role="status">
          “{ask.example}” was read as <b className="font-mono">{(() => { const c = readCell(ask.example, ask.decimal); return c.ok ? canonical(c.value) : ask.example; })()}</b>.
          <button type="button" className={link} onClick={() => take(ask.text, ask.at, ask.decimal === '.' ? ',' : '.', ask.before)}>
            Read it as {(() => { const c = readCell(ask.example, ask.decimal === '.' ? ',' : '.'); return c.ok ? canonical(c.value) : '…'; })()} instead
          </button>
        </p>
      )}
      <div onPaste={onPaste} className="relative max-h-[420px] overflow-auto rounded-lg border border-grey-300 bg-white [--mh-focus-ring-offset:-3px] dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]" data-guide="raw-grid">
        <table className="w-full border-collapse">
          <caption className="sr-only">Raw data, one row per year and one column per series, with the result of the formula</caption>
          <thead className="sticky top-0 z-10">
            <tr>
              <th scope="col" className={`${th} w-[70px] px-2 py-1.5`}>Year</th>
              {raw.cols.map((c, i) => (
                <th key={i} scope="col" className={`${th} min-w-[150px] border-l`}>
                  <span className="flex items-center justify-between px-2 pt-1">
                    <span className="font-mono text-[14px] text-primary dark:text-secondary-lighter">{letter(i)}</span>
                    {raw.cols.length > 1 && <button type="button" className="mh-focus min-h-6 rounded px-1.5 text-[12px] font-normal text-tertiary hover:text-[var(--mh-status-danger)] dark:text-[var(--mh-muted)]" aria-label={`Remove column ${letter(i)}`} onClick={() => removeCol(i)}>✕</button>}
                  </span>
                  <input className={head} value={c.label} onChange={(e) => setCol(i, { label: e.target.value })} onPaste={(e) => e.stopPropagation()} placeholder="What is it?" aria-label={`Name of column ${letter(i)}`} aria-invalid={!c.label.trim() && !colEmpty(raw, i) ? true : undefined} maxLength={200} />
                  <input className={head} value={c.unit} onChange={(e) => setCol(i, { unit: e.target.value })} onPaste={(e) => e.stopPropagation()} placeholder="Unit" aria-label={`Unit of column ${letter(i)}`} maxLength={60} />
                </th>
              ))}
              <th scope="col" className={`${th} min-w-[120px] border-l !bg-surface-teal px-2 py-1.5 dark:!bg-[var(--mh-card)]`}>
                Final value{unit ? <span className="block font-normal">{unit}</span> : null}
              </th>
            </tr>
          </thead>
          <tbody>
            {view.map((r, i) => {
              const y = Number(r.year.trim());
              const wrongYear = calc.bad.has(`${i}:y`);
              return (
                <tr key={i}>
                  <td className={`${td} border-l-0 ${wrongYear ? 'bg-[var(--mh-status-danger-bg)]' : ''}`}>
                    <input className={`${cell} !min-w-0`} inputMode="numeric" value={r.year} aria-label={`Year, row ${i + 1}`} aria-invalid={wrongYear || undefined} placeholder={empty && i === 0 ? '2015' : undefined}
                      onFocus={() => { focus.current = null; }} onChange={(e) => edit(i, 'y', e.target.value)} />
                  </td>
                  {raw.cols.map((_, c) => (
                    <td key={c} className={`${td} ${calc.bad.has(`${i}:${c}`) ? 'bg-[var(--mh-status-danger-bg)]' : ''}`}>
                      <input className={cell} inputMode="decimal" value={r.cells[c] ?? ''} aria-label={`${letter(c)}${r.year ? ` for ${r.year}` : `, row ${i + 1}`}`} aria-invalid={calc.bad.has(`${i}:${c}`) || undefined}
                        onFocus={() => { focus.current = { r: i, c }; }} onChange={(e) => edit(i, c, e.target.value)} onBlur={() => tidy(i, c)} />
                    </td>
                  ))}
                  <td className={`${td} bg-surface-teal px-2 font-mono text-[13px] font-semibold tabular-nums dark:bg-[var(--mh-bg)] ${ink}`}>
                    {r.year.trim() && (result.has(y) ? fmtNum(result.get(y)!) : why.has(y) ? <span className={`font-sans text-[11.5px] font-normal ${muted}`}>{why.get(y)}</span> : '')}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="rounded-lg border-2 border-primary/40 p-3 dark:border-[var(--mh-border)]" data-guide="formula">
        <label htmlFor="idb-formula" className={`block text-[13px] font-semibold ${ink}`}>How is the final value calculated?</label>
        <div className="mt-1.5 flex items-center gap-2">
          <span className={`font-mono text-[16px] font-bold ${ink}`} aria-hidden="true">=</span>
          <input id="idb-formula" ref={formula} value={raw.formula} onChange={(e) => setRaw({ ...raw, formula: e.target.value })} placeholder="e.g. A / B * 100" autoComplete="off" spellCheck={false} aria-invalid={!!error || undefined} aria-describedby="idb-formula-msg"
            className={`mh-focus w-full rounded-md border bg-white px-3 py-2 font-mono text-[14px] placeholder:text-grey-600 dark:bg-[var(--mh-bg)] dark:placeholder:text-[var(--mh-muted)] ${error ? 'border-[var(--mh-status-danger)]' : 'border-grey-300 dark:border-[var(--mh-border)]'} ${ink}`} />
        </div>
        {/* onMouseDown keeps the cursor in the formula while a button is pressed. */}
        <div className="mt-2 flex flex-wrap gap-1.5" onMouseDown={(e) => e.preventDefault()} role="group" aria-label="Insert into the formula">
          {Array.from({ length: n }, (_, i) => <button key={i} type="button" className={`${key} !border-primary text-primary dark:!border-secondary-lighter`} title={raw.cols[i]?.label || undefined} aria-label={`Insert column ${letter(i)}`} onClick={() => insert(letter(i))}>{letter(i)}</button>)}
          <span className="w-1" />
          {OPERATORS.map(([show, t, name]) => <button key={name} type="button" className={key} aria-label={`Insert ${name}`} onClick={() => insert(t)}>{show}</button>)}
          <select className={`${key} !font-sans`} value="" aria-label="Insert a function" onMouseDown={(e) => e.stopPropagation()} onChange={(e) => insert(e.target.value)}>
            <option value="">Function…</option>
            {FUNCTION_HELP.map(([show, t, help]) => <option key={show} value={t}>{show} — {help}</option>)}
          </select>
          <select className={`${key} !font-sans`} value="" aria-label="Use a ready-made formula" onMouseDown={(e) => e.stopPropagation()} onChange={(e) => { const r = RECIPES[Number(e.target.value)]; if (r) commit({ ...raw, formula: r.formula(firstYear) }); }}>
            <option value="">Ready-made…</option>
            {RECIPES.map((r, i) => <option key={r.label} value={i} disabled={r.needs > n}>{r.label}: {prettyFormula(r.formula(firstYear))}</option>)}
          </select>
        </div>
        <p id="idb-formula-msg" className={`mt-2 min-h-[19px] text-[12.5px] ${ink}`} aria-live="polite">
          {error ? <span className="font-medium text-[var(--mh-status-danger)]"><span aria-hidden="true">⚠</span> {error}</span>
            : calc.points.length ? <><b>{calc.points.length} final value{s(calc.points.length)}</b> ({yearList(calc.points.map((p) => p.year))}){calc.left.length ? `. No result for ${yearList(calc.left.map((x) => x.year))}: see the table` : ''}. They are in the tab “Final values”.</>
            : ''}
        </p>
      </div>
    </div>
  );
}

// ── for readers ──────────────────────────────────────────────────────────

/** "A ÷ B × 100, with A = Renewables (TWh), B = Total (TWh)" */
export function DerivationText({ d }: { d: Derivation }) {
  return (
    <>
      <span className="font-mono text-[13px] font-semibold">{prettyFormula(d.formula)}</span>
      <span className="block">{d.columns.map((c, i) => <span key={i} className="mr-3 inline-block"><b className="font-mono">{letter(i)}</b> = {c.label}{c.unit ? ` (${c.unit})` : ''}</span>)}</span>
    </>
  );
}

/** The raw data beside the final values, on the page of the indicator. */
export function DerivationTable({ ind }: { ind: DbIndicator }) {
  const d = ind.derivation!;
  const got = new Map(derive(d).points.map((p) => [p.year, p.value]));
  const maps = d.columns.map((c) => new Map(c.points.map((p) => [p.year, p.value])));
  const final = new Map(ind.series.map((p) => [p.year, p.value]));
  const years = [...new Set([...final.keys(), ...maps.flatMap((m) => [...m.keys()])])].sort((a, b) => a - b);
  const c = 'px-2 py-0.5 text-right font-mono tabular-nums';
  return (
    <div className="relative mt-2 max-h-80 overflow-auto rounded-md border border-grey-200 dark:border-[var(--mh-border)]">
      <table className={`w-full text-[12px] ${ink}`}>
        <caption className="sr-only">Raw data and final values</caption>
        <thead className="sticky top-0 bg-grey-100 dark:bg-[var(--mh-bg)]">
          <tr><th scope="col" className="px-2 py-1 text-left">Year</th>{d.columns.map((x, i) => <th key={i} scope="col" className="px-2 py-1 text-right" title={x.label}>{letter(i)}{x.unit ? ` (${x.unit})` : ''}</th>)}<th scope="col" className="px-2 py-1 text-right">Final value ({ind.unit})</th></tr>
        </thead>
        <tbody>
          {years.map((y) => (
            <tr key={y} className="border-t border-grey-200 dark:border-[var(--mh-border)]">
              <td className="px-2 py-0.5 font-mono tabular-nums">{y}</td>
              {maps.map((m, i) => <td key={i} className={c}>{m.has(y) ? fmtNum(m.get(y)!) : '–'}</td>)}
              <td className={`${c} font-semibold`}>{final.has(y) ? fmtNum(final.get(y)!) : '–'}{final.has(y) && got.get(y) !== final.get(y) && <span className={`block font-sans text-[11px] font-normal ${muted}`}>entered directly</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
