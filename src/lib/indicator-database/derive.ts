/**
 * M · 57 — final values calculated from raw data.
 *
 * The author pastes one or more raw columns (A, B, C …) and writes a formula,
 * for example `A / B * 100`. The result, one value per year, is what the page
 * shows and plots. The raw columns and the formula are stored with the
 * indicator, so that everyone can see how the values came about, and the
 * server calculates them again before it accepts them.
 *
 * The expression itself is parsed and evaluated by the engine of the project
 * workspace (src/lib/project-workspace/formula.ts); nothing is ever run as
 * code. This file adds what yearly data need:
 *   PREV(A)      the value of A one year earlier
 *   AT(A, 2005)  the value of A in a fixed year (for an index)
 * and it is stricter than the engine: a year in which any column of the
 * formula has no value gets no result, and is named, instead of being
 * calculated from what is left.
 *
 * SUM and AVG of the engine run down a whole column, not across a row. An
 * author who writes SUM(A, B) means A + B, so they are refused with that hint.
 * AI-compiled — pending Secretariat verification.
 */
import { evaluate, parseFormula, type Node } from '@/lib/project-workspace/formula';

export interface RawColumn {
  /** What the column holds, e.g. "Gross final consumption of renewables". */
  label: string;
  unit: string;
  points: { year: number; value: number }[];
}
export interface Derivation {
  formula: string;
  /** Column A first, then B, C … */
  columns: RawColumn[];
}

export const MAX_COLUMNS = 8;
export const MAX_FORMULA = 300;
export const letter = (i: number) => String.fromCharCode(65 + i);

/** Ready-made formulas. `needs` = number of raw columns they use. */
export const RECIPES: { label: string; needs: number; formula: (firstYear: number) => string }[] = [
  { label: 'Share in %', needs: 2, formula: () => 'A / B * 100' },
  { label: 'Sum', needs: 2, formula: () => 'A + B' },
  { label: 'Difference', needs: 2, formula: () => 'A - B' },
  { label: 'Ratio', needs: 2, formula: () => 'A / B' },
  { label: 'Convert the unit', needs: 1, formula: () => 'A / 1000' },
  { label: 'Index (first year = 100)', needs: 1, formula: (y) => `A / AT(A, ${y}) * 100` },
  { label: 'Change from the year before', needs: 1, formula: () => 'A - PREV(A)' },
];

const FUNCTIONS: Record<string, [min: number, max: number]> = { ABS: [1, 1], ROUND: [1, 2], SQRT: [1, 1], MIN: [2, 8], MAX: [2, 8], PREV: [1, 1], AT: [2, 2] };

/** The signs people type or copy: × ÷ − and a decimal comma between digits outside a function. */
export const normaliseFormula = (f: string) => f.replace(/^\s*=/, '').replace(/[×·]/g, '*').replace(/[÷:]/g, '/').replace(/[−–]/g, '-').trim();
/** The formula as it is shown to readers. */
export const prettyFormula = (f: string) => normaliseFormula(f).replace(/\s*\*\s*/g, ' × ').replace(/\s*\/\s*/g, ' ÷ ').replace(/\s+-\s+/g, ' − ');

type Checked = { ast: Node; used: number[] } | { error: string };

/** Parse a formula for `n` raw columns. PREV and AT become references that the evaluation below resolves. */
export function checkFormula(formula: string, n: number): Checked {
  const text = normaliseFormula(formula);
  if (!text) return { error: 'Write a formula, for example A / B * 100.' };
  if (text.length > MAX_FORMULA) return { error: `The formula is longer than ${MAX_FORMULA} characters.` };
  if (/\d,\d/.test(text) && !/[a-z]\s*\(/i.test(text)) return { error: 'Write decimals with a point: 0.5, not 0,5.' };
  const p = parseFormula(text);
  if (!p.ast) return { error: `The formula cannot be read. ${p.error ?? ''}`.trim() };
  const used = new Set<number>();
  let error = '';
  const col = (name: string): number | null => {
    const i = /^[a-z]$/i.test(name) ? name.toUpperCase().charCodeAt(0) - 65 : -1;
    if (i < 0) { error ||= `“${name}” is not a column. Use the letters of the columns${n ? `: ${Array.from({ length: n }, (_, k) => letter(k)).join(', ')}` : ''}.`; return null; }
    if (i >= n) { error ||= `There is no column ${letter(i)}.`; return null; }
    used.add(i);
    return i;
  };
  const walk = (x: Node): Node => {
    if (x.k === 'num') { if (!Number.isFinite(x.v)) error ||= 'One of the numbers in the formula cannot be read.'; return x; }
    if (x.k === 'ref') { const i = col(x.name); return { k: 'ref', name: `${i}` }; }
    if (x.k === 'unary') return { ...x, e: walk(x.e) };
    if (x.k === 'bin') return { ...x, a: walk(x.a), b: walk(x.b) };
    const arity = FUNCTIONS[x.name];
    if (!arity) {
      error ||= /^(SUM|AVG|AVERAGE)$/.test(x.name) ? `Write ${x.name === 'SUM' ? 'A + B' : '(A + B) / 2'} instead of ${x.name}.` : `The function ${x.name} is not available. Use ${Object.keys(FUNCTIONS).join(', ')}.`;
      return x;
    }
    if (x.args.length < arity[0] || x.args.length > arity[1]) { error ||= `${x.name} needs ${arity[0] === arity[1] ? arity[0] : `${arity[0]} to ${arity[1]}`} value${arity[1] === 1 ? '' : 's'} in its brackets.`; return x; }
    if (x.name === 'PREV' || x.name === 'AT') {
      const [a, y] = x.args;
      const i = a.k === 'ref' ? col(a.name) : null;
      if (a.k !== 'ref') error ||= `${x.name} takes a column letter first, for example ${x.name === 'AT' ? 'AT(A, 2005)' : 'PREV(A)'}.`;
      if (x.name === 'PREV') return { k: 'ref', name: `${i}@prev` };
      if (y.k !== 'num' || !Number.isInteger(y.v)) { error ||= 'AT needs a year, for example AT(A, 2005).'; return x; }
      return { k: 'ref', name: `${i}@${y.v}` };
    }
    return { ...x, args: x.args.map(walk) };
  };
  const ast = walk(p.ast);
  if (error) return { error };
  if (!used.size) return { error: 'The formula uses none of the columns. Use their letters, for example A * 2.' };
  return { ast, used: [...used].sort() };
}

export interface Derived {
  points: { year: number; value: number }[];
  /** Years that have raw data but no result, with the reason. */
  left: { year: number; why: string }[];
  error?: string;
}

/** Ten significant digits: enough for any indicator, and free of artefacts such as 0.30000000000000004. */
const round = (v: number) => Number(v.toPrecision(10));

/** Calculate the final values. The browser and the server both use this, so their results are identical. */
export function derive(d: Derivation): Derived {
  const c = checkFormula(d.formula, d.columns.length);
  if ('error' in c) return { points: [], left: [], error: c.error };
  const maps = d.columns.map((x) => new Map(x.points.map((p) => [p.year, p.value])));
  const years = [...new Set(d.columns.flatMap((x) => x.points.map((p) => p.year)))].sort((a, b) => a - b);
  const points: Derived['points'] = [], left: Derived['left'] = [];
  for (const year of years) {
    const missing = new Set<string>();
    const cell = (ref: string): number | null => {
      const [i, at] = ref.split('@');
      const y = at === 'prev' ? year - 1 : at ? Number(at) : year;
      const v = maps[Number(i)]?.get(y) ?? null;
      if (v == null) missing.add(at ? `${letter(Number(i))} has no value for ${y}` : `${letter(Number(i))} has no value`);
      return v;
    };
    // Every reference is looked up first: MIN and MAX of the engine would pass over a missing value in silence.
    const look = (x: Node): void => {
      if (x.k === 'ref') cell(x.name);
      else if (x.k === 'unary') look(x.e);
      else if (x.k === 'bin') { look(x.a); look(x.b); }
      else if (x.k === 'call') x.args.forEach(look);
    };
    look(c.ast);
    if (missing.size) { left.push({ year, why: [...missing].join(', ') }); continue; }
    const v = evaluate(c.ast, { cell, column: () => [] });
    if (v == null || !Number.isFinite(v)) left.push({ year, why: 'the result is not a number (for example a division by zero)' });
    else points.push({ year, value: round(v) });
  }
  return { points, left };
}
