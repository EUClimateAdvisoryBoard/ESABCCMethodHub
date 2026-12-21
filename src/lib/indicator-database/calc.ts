/**
 * M · 57 — Indicator Database: the calculations.
 * ----------------------------------------------
 * Pure functions shared by the page and the Excel build, so that the web tool
 * and the workbook give the same numbers. The workbook re-implements them as
 * cell formulas; `scripts/indicator-database/check_xlsx.py` recalculates the
 * workbook in LibreOffice and compares it with these functions.
 *
 * Method (Advisory Board 2024, "Towards EU climate neutrality", Table 1):
 *   historic rate   = change per year over the chosen reference period
 *   % per year      = rate / |value at the start of the reference period| × 100,
 *                   for the historic and the required rates alike (compound
 *                   growth replaces the historic % when that method is chosen)
 *   required rate   = change per year needed to reach the benchmark
 *   ratio           = required rate / historic rate (both signed towards progress)
 *   category        ≤ 1 on track · 1–1.5 almost on track · 1.5–2 somewhat off track ·
 *                   ≥ 2 considerably off track · history moving away = wrong direction ·
 *                   no progress needed (benchmark already met) = on track
 *   cap             a later benchmark cannot score better than the first one
 *                   (the 2030 leg), unless it is "wrong direction".
 * With the defaults (2005–2024, end points, chained, 85–90 % median) this
 * reproduces `score()` in scripts/pathway-screening/deck/rescope/fig_sectors_rescoped.py.
 *
 * AI-compiled — pending Secretariat verification.
 */
import type { Benchmark, SeriesPoint } from './types';

export type Method = 'endpoints' | 'regression' | 'cagr';
export type RequiredMode = 'chained' | 'from-latest';

export const METHOD_LABEL: Record<Method, string> = {
  endpoints: 'Straight line from the first to the last year',
  regression: 'Trend line through all years (linear regression)',
  cagr: 'Constant percentage change each year (compound growth)',
};

export const REQUIRED_LABEL: Record<RequiredMode, string> = {
  chained: 'Step by step: latest value → first benchmark → next benchmark',
  'from-latest': 'Always from the latest value',
};

export const CATEGORIES = [
  { id: 0, label: 'On track', colour: '#3a8f4b', text: '#ffffff' },
  { id: 1, label: 'Almost on track', colour: '#a6c64a', text: '#1d2a10' },
  { id: 2, label: 'Somewhat off track', colour: '#f2b632', text: '#2c2000' },
  { id: 3, label: 'Considerably off track', colour: '#e0702e', text: '#ffffff' },
  { id: 4, label: 'Wrong direction', colour: '#b0302a', text: '#ffffff' },
] as const;

export interface HistoricRate {
  /** First and last observation used. */
  fromYear: number;
  toYear: number;
  fromValue: number;
  toValue: number;
  n: number;
  /** Change per year in the indicator's unit. */
  abs: number;
  /** Change per year in % of the first value (linear), or the compound growth rate for 'cagr'. */
  pct: number | null;
  /** Percentage points per year (share indicators only). */
  pp: number | null;
  /**
   * Value that every % rate is measured against: the first value of the
   * reference period (the fitted value there for regression). Using one base
   * for the historic and the required rates keeps their ratio equal to the
   * score ratio, as on the sector deck's overview slide.
   */
  base: number;
  /** Fitted line (regression) — used for extrapolation. */
  slope: number;
  intercept: number;
  method: Method;
  /** Set when the compound rate cannot be formed (sign change or zero). */
  note?: string;
}

export function inWindow(series: SeriesPoint[], from: number, to: number): SeriesPoint[] {
  return series.filter((p) => p.year >= from && p.year <= to && Number.isFinite(p.value)).sort((a, b) => a.year - b.year);
}

export function historicRate(
  series: SeriesPoint[],
  from: number,
  to: number,
  method: Method,
  isShare: boolean,
): HistoricRate | null {
  const w = inWindow(series, from, to);
  if (w.length < 2) return null;
  const a = w[0];
  const b = w[w.length - 1];
  const span = b.year - a.year;
  let abs = (b.value - a.value) / span;
  let slope = abs;
  let intercept = a.value - abs * a.year;
  let pct: number | null = a.value !== 0 ? (abs / Math.abs(a.value)) * 100 : null;
  let note: string | undefined;
  let base = a.value;
  if (method === 'regression') {
    const n = w.length;
    const sx = w.reduce((s, p) => s + p.year, 0);
    const sy = w.reduce((s, p) => s + p.value, 0);
    const sxy = w.reduce((s, p) => s + p.year * p.value, 0);
    const sxx = w.reduce((s, p) => s + p.year * p.year, 0);
    slope = (n * sxy - sx * sy) / (n * sxx - sx * sx);
    intercept = (sy - slope * sx) / n;
    abs = slope;
    const fitA = intercept + slope * a.year;
    base = fitA;
    pct = fitA !== 0 ? (slope / Math.abs(fitA)) * 100 : null;
  } else if (method === 'cagr') {
    if (a.value > 0 && b.value > 0) {
      pct = (Math.pow(b.value / a.value, 1 / span) - 1) * 100;
    } else if (a.value < 0 && b.value < 0) {
      // Both negative (e.g. a sink): growth of the magnitude, signed so that
      // a larger sink reads as a negative change, like the absolute rate.
      pct = -(Math.pow(b.value / a.value, 1 / span) - 1) * 100;
    } else {
      pct = null;
      note = 'Compound growth cannot be calculated here, because the values change sign or start at zero. Choose another method.';
    }
  }
  return {
    fromYear: a.year,
    toYear: b.year,
    fromValue: a.value,
    toValue: b.value,
    n: w.length,
    abs,
    pct,
    pp: isShare ? abs : null,
    base,
    slope,
    intercept,
    method,
    note,
  };
}

/** Value the historic pace reaches in `year`, continued from the end of the reference period. */
export function extrapolate(h: HistoricRate, year: number): number | null {
  if (h.method === 'regression') return h.intercept + h.slope * year;
  if (h.method === 'cagr') {
    if (h.pct == null) return null;
    const g = h.toValue < 0 ? -h.pct / 100 : h.pct / 100;
    return h.toValue * Math.pow(1 + g, year - h.toYear);
  }
  return h.toValue + h.abs * (year - h.toYear);
}

export interface Required {
  benchmark: Benchmark;
  fromYear: number;
  fromValue: number;
  abs: number;
  pct: number | null;
  pp: number | null;
  ratio: number | null;
  category: number;
  /** True when the score was lowered by the cap rule (a later benchmark cannot score better than the first). */
  capped: boolean;
  /** Value the historic pace reaches in the benchmark year, and the gap to the benchmark. */
  projected: number | null;
  gap: number | null;
}

/** Category of one leg (before the cap). Signs are turned so that positive = progress. */
export function categorise(reqAbs: number, histAbs: number, direction: 'up' | 'down'): { category: number; ratio: number | null } {
  const s = direction === 'down' ? -1 : 1;
  const rr = reqAbs * s;
  const hr = histAbs * s;
  if (rr <= 0) return { category: 0, ratio: null };
  if (hr <= 0) return { category: 4, ratio: null };
  const ratio = rr / hr;
  return { category: ratio <= 1 ? 0 : ratio < 1.5 ? 1 : ratio < 2 ? 2 : 3, ratio };
}

/**
 * Required change towards each selected benchmark. In 'chained' mode the
 * benchmarks are taken one per year (the first selected one for that year, in
 * the order given) and each leg starts where the previous one ended; other
 * benchmarks of the same year are measured from the latest value.
 */
export function requiredChanges(
  series: SeriesPoint[],
  benchmarks: Benchmark[],
  hist: HistoricRate | null,
  direction: 'up' | 'down',
  isShare: boolean,
  mode: RequiredMode,
): Required[] {
  const obs = series.filter((p) => Number.isFinite(p.value)).sort((a, b) => a.year - b.year);
  if (!obs.length || !hist) return [];
  const latest = obs[obs.length - 1];
  const future = benchmarks.filter((b) => b.year > latest.year).sort((a, b) => a.year - b.year);
  const chainIds = new Set<string>();
  if (mode === 'chained') {
    const seen = new Set<number>();
    for (const b of benchmarks) {
      if (b.year > latest.year && !seen.has(b.year)) {
        seen.add(b.year);
        chainIds.add(b.id);
      }
    }
  }
  let prev = { year: latest.year, value: latest.value };
  let cap: number | null = null;
  const out: Required[] = [];
  for (const b of future) {
    const chained = chainIds.has(b.id);
    const start = chained ? prev : { year: latest.year, value: latest.value };
    const abs = (b.value - start.value) / (b.year - start.year);
    const { category: raw, ratio } = categorise(abs, hist.abs, direction);
    let category = raw;
    let capped = false;
    if (cap == null) cap = raw;
    else if (raw !== 4 && raw < cap) {
      category = cap;
      capped = true;
    }
    const projected = extrapolate(hist, b.year);
    out.push({
      benchmark: b,
      fromYear: start.year,
      fromValue: start.value,
      abs,
      pct: hist.base !== 0 ? (abs / Math.abs(hist.base)) * 100 : null,
      pp: isShare ? abs : null,
      ratio,
      category,
      capped,
      projected,
      gap: projected == null ? null : b.value - projected,
    });
    if (chained) prev = { year: b.year, value: b.value };
  }
  return out;
}

/** Worst category across a set of required changes (for one-cell summaries). */
export function worstCategory(req: Required[]): number | null {
  return req.length ? Math.max(...req.map((r) => r.category)) : null;
}

/**
 * A % rate is only meaningful when the base is not tiny compared with the
 * latest value (e.g. ZEV shares or heat-pump stocks starting near zero in
 * 2005 give rates of thousands of %). Below 5 % of the latest value the page
 * and the workbook show "n/m" instead.
 */
export function pctMeaningful(h: HistoricRate | null, latest: number | undefined): boolean {
  if (!h || latest == null) return false;
  return Math.abs(h.base) >= 0.05 * Math.abs(latest) && h.base !== 0;
}

export function fmt(v: number | null | undefined, digits = 1): string {
  if (v == null || !Number.isFinite(v)) return '–';
  if (v === 0) return '0';
  const a = Math.abs(v);
  const d = a >= 1000 ? 0 : a >= 100 ? Math.min(digits, 1) : a >= 1 ? digits : Math.max(digits, 2);
  return v.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
}

export function fmtSigned(v: number | null | undefined, digits = 1): string {
  if (v == null || !Number.isFinite(v)) return '–';
  return (v > 0 ? '+' : '') + fmt(v, digits);
}
