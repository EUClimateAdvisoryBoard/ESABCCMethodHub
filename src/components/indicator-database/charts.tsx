/**
 * M · 57 — Indicator Database: charts (plain SVG, no chart library).
 *
 * Colour palette (CVD note): the five score colours run green → yellow-green →
 * amber → orange → red and differ in lightness as well as hue. Because red and
 * green still collapse for some readers, every score chip also carries a mark
 * (✓ ≈ ! !! ✕) and the score in words. The two pathway sets use teal and green
 * of different lightness (as in the sector deck); the change so far, continued,
 * is orange and dashed; the projections (WEM/WAM) are grey with two dash
 * patterns. `PALETTE` holds the light theme and `PALETTE_DARK` the dark theme;
 * both keep the same roles, and each line or marker reaches 3:1 against its
 * background.
 *
 * AI-compiled — pending Secretariat verification.
 */
'use client';

import { useId } from 'react';
import { usePreferences } from '@/lib/preferences-context';
import type { Benchmark, BenchmarkCategory, DbIndicator, Projection, ScenarioPoint } from '@/lib/indicator-database/types';
import { CATEGORIES, METHOD_LABEL, extrapolate, fmt, type HistoricRate, type Required } from '@/lib/indicator-database/calc';

export const PALETTE = {
  ink: '#2c2d2d',
  muted: '#5f6b78',
  grid: '#e3e8ec',
  zero: '#9aa5ae',
  band: '#eef2f4',
  series: '#004B7F',
  seriesSoft: '#9fb3c4',
  estimated: '#b8c2cc',
  pace: '#c9700a',
  g1: '#2f8ca3',
  g2: '#5a9a3a',
  g1Dark: '#1b5f70',
  g2Dark: '#356b1e',
  wem: '#5a5a5a',
  wam: '#8a8a8a',
  period: '#dbe9f5',
  bench: '#3D5265',
  paper: '#ffffff',
} as const;

export type Palette = { [K in keyof typeof PALETTE]: string };

export const PALETTE_DARK: Palette = {
  ink: '#E6EAEE',
  muted: '#9FB0BF',
  grid: '#2A3744',
  zero: '#5d6b7a',
  band: '#18222E',
  series: '#7FB2DD',
  seriesSoft: '#4a6a85',
  estimated: '#5d6b7a',
  pace: '#f59e2d',
  g1: '#4fb3c9',
  g2: '#8cc46a',
  g1Dark: '#4fb3c9',
  g2Dark: '#8cc46a',
  wem: '#c0c8d0',
  wam: '#8f9aa5',
  period: '#1f3a52',
  bench: '#C5D0DA',
  paper: '#0F1620',
};

/** The chart colours of the current theme. */
/**
 * One colour per benchmark category. Checked for deuteranopia, protanopia and
 * tritanopia on the light and the dark card (every pair at least ΔE 10, every
 * colour at least 3:1); each category also has its own shape.
 */
export const CATEGORY_COLOUR: Record<'light' | 'dark', Record<BenchmarkCategory, string>> = {
  light: { point: '#C25A00', policy: '#8A3FA8', scenario: '#00866F' },
  dark: { point: '#D9731A', policy: '#B07BE0', scenario: '#199C82' },
};
export function useCategoryColour() {
  const { resolvedTheme } = usePreferences();
  return CATEGORY_COLOUR[resolvedTheme === 'dark' ? 'dark' : 'light'];
}

export function usePalette(): Palette {
  const { resolvedTheme } = usePreferences();
  return resolvedTheme === 'dark' ? PALETTE_DARK : PALETTE;
}

/**
 * Mark and text colour per score. The background colours stay those of
 * `CATEGORIES` (they are also written into the Excel workbook); the text
 * colours are set here so that small chip text reaches 4.5:1 on each of them.
 */
export const SCORE_MARK = ['✓', '≈', '!', '!!', '✕'] as const;
const CHIP_TEXT = ['#04130a', '#1d2a10', '#2c2000', '#2c1400', '#ffffff'] as const;

export type ChartMode = 'levels' | 'index' | 'change';

interface ChartProps {
  ind: DbIndicator;
  hist: HistoricRate | null;
  required: Required[];
  selected: Benchmark[];
  from: number;
  to: number;
  mode: ChartMode;
  showPace: boolean;
  showProjections: boolean;
  showScenarios: boolean;
  showRanges: boolean;
  height?: number;
  /** Id of an element that describes the chart in text (the table of values). */
  describedBy?: string;
}

/** What the chart draws with the given settings, so that toggles and legend list only that. */
export function chartLayers(p: Pick<ChartProps, 'ind' | 'hist' | 'selected' | 'mode' | 'showPace' | 'showProjections' | 'showScenarios' | 'showRanges'>) {
  const { ind } = p;
  const lastYear = ind.series[ind.series.length - 1]?.year ?? 0;
  const levels = p.mode !== 'change';
  const projections = levels && p.showProjections && ind.projections.length > 0;
  const scenarios = levels && p.showScenarios && ind.scenarioPoints.length > 0;
  // The chart runs to 2050 only when something lies in the future: a selected benchmark, projections or pathways.
  const future = levels && (p.selected.some((b) => b.year > lastYear) || projections || scenarios);
  return {
    future,
    projections,
    scenarios,
    /** A continued line needs a change so far and something in the future to lead to. */
    pace: Boolean(p.hist) && (levels ? p.showPace && future : true),
    paceAvailable: Boolean(p.hist) && levels && future,
    benchmarks: levels && p.selected.length > 0,
    ranges: levels && p.showRanges && p.selected.some((b) => b.low != null && b.high != null),
    period: levels && Boolean(p.hist),
    afterReport: ind.series.some((s) => s.flag === 'after-report'),
    estimated: ind.series.some((s) => s.flag === 'estimated'),
  };
}

const niceStep = (span: number, n = 5) => {
  const raw = span / n;
  const mag = Math.pow(10, Math.floor(Math.log10(Math.abs(raw) || 1)));
  const f = raw / mag;
  return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * mag;
};

function yTicks(lo: number, hi: number) {
  const step = niceStep(hi - lo || Math.abs(hi) || 1);
  const out: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(Math.abs(v) < step / 1e6 ? 0 : v);
  return out;
}

/** Axis labels of one axis share one number of decimals, taken from the distance between the ticks. */
function tickText(ticks: number[]) {
  const step = ticks.length > 1 ? Math.abs(ticks[1] - ticks[0]) : Math.abs(ticks[0] ?? 1) || 1;
  const d = step >= 1 ? 0 : step >= 0.1 ? 1 : step >= 0.01 ? 2 : 3;
  return (v: number) => (v === 0 ? '0' : v.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−'));
}

/**
 * Path through the points that stops where the line leaves the plot (between
 * `lo` and `hi`), instead of running flat along the edge. `exit` says where it
 * left, so that the caller can draw an arrow there.
 */
function pathInsidePlot(pts: { x: number; v: number }[], lo: number, hi: number, Y: (v: number) => number) {
  let d = '';
  let prev: { x: number; v: number } | null = null;
  for (const pt of pts) {
    const inside = pt.v >= lo && pt.v <= hi;
    if (!prev) {
      if (inside) {
        d = `M${pt.x.toFixed(1)},${Y(pt.v).toFixed(1)}`;
        prev = pt;
      }
      continue;
    }
    if (inside) {
      d += `L${pt.x.toFixed(1)},${Y(pt.v).toFixed(1)}`;
      prev = pt;
      continue;
    }
    const bound = pt.v > hi ? hi : lo;
    const t = (bound - prev.v) / (pt.v - prev.v);
    const x = prev.x + t * (pt.x - prev.x);
    d += `L${x.toFixed(1)},${Y(bound).toFixed(1)}`;
    return { d, exit: { x, y: Y(bound), up: pt.v > hi } };
  }
  return { d, exit: null };
}

/** Small arrow where a line leaves the plot, pointing the way it continues. */
function ExitArrow({ exit, colour, label, P, W }: { exit: { x: number; y: number; up: boolean }; colour: string; label?: string; P: Palette; W: number }) {
  const { x, y, up } = exit;
  const tip = up ? y - 1 : y + 1;
  const base = up ? y + 6 : y - 6;
  const left = x > W / 2;
  return (
    <g>
      <path d={`M${x - 4},${base}L${x + 4},${base}L${x},${tip}Z`} fill={colour}>
        <title>{`The line continues ${up ? 'above' : 'below'} the chart.`}</title>
      </path>
      {label && (
        <text x={left ? x - 8 : x + 8} y={up ? y + 12 : y - 6} textAnchor={left ? 'end' : 'start'} fontSize={10} fill={P.muted} stroke={P.paper} strokeWidth={3} paintOrder="stroke">
          {label}
        </text>
      )}
    </g>
  );
}

/** Main indicator chart: values, index (first year of the period = 100) or change per year as bars. */
export function IndicatorChart(p: ChartProps) {
  const titleId = useId();
  const P = usePalette();
  const { ind, hist, mode } = p;
  const W = 820;
  const H = p.height ?? 360;
  const M = { l: 62, r: 46, t: 18, b: 34 };
  const series = ind.series;
  if (!series.length) return null;
  const lastYear = series[series.length - 1].year;
  const reqById = new Map(p.required.map((r) => [r.benchmark.id, r]));

  // Index base: the first observation of the reference period.
  const base = mode === 'index' ? hist?.fromValue ?? series[0].value : null;
  const tx = (v: number) => (base != null && base !== 0 ? (v / base) * 100 : v);

  if (mode === 'change') return <ChangeChart {...p} W={W} H={H} M={M} titleId={titleId} P={P} />;

  const layers = chartLayers(p);
  const x0 = Math.min(series[0].year, p.from);
  const lastBenchmark = Math.max(lastYear, ...p.selected.map((b) => b.year));
  const x1 = layers.future ? Math.max(2050, lastBenchmark) : lastBenchmark + 1;
  const vals: number[] = series.map((s) => tx(s.value));
  for (const b of p.selected) vals.push(tx(b.value), ...(p.showRanges && b.low != null ? [tx(b.low), tx(b.high!)] : []));
  if (layers.projections) for (const pr of ind.projections) for (const q of pr.points) vals.push(tx(q.value));
  if (layers.scenarios) for (const s of ind.scenarioPoints) vals.push(tx(s.value));
  const paceYears = [2030, 2040, 2050].filter((y) => y > (hist?.toYear ?? 9999) && y <= x1);
  const paceVals = hist && layers.pace ? paceYears.map((y) => extrapolate(hist, y)).filter((v): v is number => v != null && Number.isFinite(v)) : [];
  // Keep a runaway line from flattening the chart: it widens the axis by at most half the span of the data.
  const dLo = Math.min(...vals), dHi = Math.max(...vals);
  const span = dHi - dLo || Math.abs(dHi) || 1;
  for (const v of paceVals) vals.push(Math.max(dLo - 0.5 * span, Math.min(dHi + 0.5 * span, tx(v))));
  let lo = Math.min(...vals), hi = Math.max(...vals);
  if (lo > 0 && lo < hi * 0.35) lo = 0;
  if (hi < 0 && hi > lo * 0.35) hi = 0;
  const pad = (hi - lo || 1) * 0.08;
  lo -= pad;
  hi += pad;
  const X = (y: number) => M.l + ((y - x0) / (x1 - x0)) * (W - M.l - M.r);
  const Y = (v: number) => M.t + (1 - (v - lo) / (hi - lo)) * (H - M.t - M.b);
  const clipY = (v: number) => Math.max(M.t, Math.min(H - M.b, Y(v)));
  const xt = Array.from(new Set([x0, ...[1990, 2000, 2005, 2010, 2015, 2020, 2024, 2030, 2040, 2050].filter((y) => y > x0 && (layers.future ? y <= x1 : y < x1)), lastYear])).sort((a, b) => a - b);
  const xticks = xt.filter((y, i) => i === 0 || X(y) - X(xt[i - 1]) > 26);
  const path = series.map((s, i) => `${i ? 'L' : 'M'}${X(s.year).toFixed(1)},${Y(tx(s.value)).toFixed(1)}`).join('');
  const unitLabel = mode === 'index' ? `Index, ${hist?.fromYear ?? series[0].year} = 100` : ind.unit;
  const bandYears = layers.future ? [2030, 2040, 2050].filter((y) => y >= x0 && y <= x1) : [];
  const ticks = yTicks(lo, hi);
  const tick = tickText(ticks);

  // Labels of the projection lines at their right end, moved apart when they would overlap.
  const projEnds = layers.projections
    ? ind.projections.map((pr) => ({ id: pr.id, x: X(pr.points[pr.points.length - 1].year) + 5, y: clipY(tx(pr.points[pr.points.length - 1].value)) + 3 })).sort((a, b) => a.y - b.y)
    : [];
  for (let i = 1; i < projEnds.length; i += 1) if (projEnds[i].y - projEnds[i - 1].y < 11) projEnds[i].y = projEnds[i - 1].y + 11;

  // Value labels beside the benchmark diamonds; a label is left out where it would sit on another one.
  const labelled: { x: number; y: number }[] = [];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-labelledby={titleId} aria-describedby={p.describedBy}>
      <title id={titleId}>{`${ind.name}: ${unitLabel}, ${series[0].year}–${lastYear}${p.selected.length ? `, with ${p.selected.length} ${p.selected.length === 1 ? 'benchmark' : 'benchmarks'}` : ''}`}</title>
      {bandYears.map((y) => (
        <rect key={y} x={X(y) - 9} y={M.t} width={18} height={H - M.t - M.b} fill={P.band} />
      ))}
      {hist && (
        <rect x={X(hist.fromYear)} y={M.t} width={Math.max(1, X(hist.toYear) - X(hist.fromYear))} height={H - M.t - M.b} fill={P.period} opacity={0.45}>
          <title>{`Years used for the change so far: ${hist.fromYear}–${hist.toYear}`}</title>
        </rect>
      )}
      {ticks.map((v) => (
        <g key={v}>
          <line x1={M.l} x2={W - M.r} y1={Y(v)} y2={Y(v)} stroke={v === 0 ? P.zero : P.grid} strokeWidth={v === 0 ? 1 : 0.8} />
          <text x={M.l - 6} y={Y(v) + 3.5} textAnchor="end" fontSize={10.5} fill={P.muted} className="tabular-nums">
            {tick(v)}
          </text>
        </g>
      ))}
      {xticks.map((y) => (
        <text key={y} x={X(y)} y={H - M.b + 15} textAnchor="middle" fontSize={10.5} fill={P.muted} className="tabular-nums">
          {y}
        </text>
      ))}
      <text x={12} y={M.t + (H - M.t - M.b) / 2} transform={`rotate(-90 12 ${M.t + (H - M.t - M.b) / 2})`} textAnchor="middle" fontSize={10.5} fill={P.muted}>
        {unitLabel}
      </text>

      {/* Projections (WEM / WAM) */}
      {layers.projections &&
        ind.projections.map((pr: Projection) => (
          <g key={pr.id}>
            <path
              d={pr.points.map((q, i) => `${i ? 'L' : 'M'}${X(q.year)},${clipY(tx(q.value))}`).join('')}
              fill="none"
              stroke={pr.id === 'WEM' ? P.wem : P.wam}
              strokeWidth={1.6}
              strokeDasharray={pr.id === 'WEM' ? '6 3' : '2 3'}
            />
            {pr.points.map((q) => (
              <circle key={q.year} cx={X(q.year)} cy={clipY(tx(q.value))} r={2.4} fill={pr.id === 'WEM' ? P.wem : P.wam}>
                <title>{`${pr.label} ${q.year}: ${fmt(q.value)} ${ind.unit}`}</title>
              </circle>
            ))}
          </g>
        ))}
      {projEnds.map((e) => (
        <text key={e.id} x={e.x} y={e.y} fontSize={10} fill={P.wem}>
          {e.id}
        </text>
      ))}

      {/* Change so far, continued */}
      {hist && layers.pace && (
        <PaceLine hist={hist} x0={hist.fromYear} x1={x1} X={X} Y={Y} tx={tx} lo={lo} hi={hi} P={P} W={W} />
      )}

      {/* Single pathways */}
      {layers.scenarios &&
        ind.scenarioPoints.map((s: ScenarioPoint, i) => {
          const jitter = s.set === 'g1' ? -5 : 5;
          const off = ((s.id * 37) % 7) - 3;
          return (
            <circle
              key={`${s.set}-${s.year}-${s.id}-${i}`}
              cx={X(s.year) + jitter + off * 0.6}
              cy={Y(tx(s.value))}
              r={2.6}
              fill={s.flag ? P.paper : s.set === 'g1' ? P.g1 : P.g2}
              stroke={s.set === 'g1' ? P.g1 : P.g2}
              strokeWidth={1.1}
              opacity={0.85}
            >
              <title>{`${s.name} (${s.set === 'g1' ? '85–90 %' : '90–95 %'} set${s.flag ? ', in the set only with the 10 % tolerance' : ''}) ${s.year}: ${fmt(s.value)} ${ind.unit}`}</title>
            </circle>
          );
        })}

      {/* Yearly values */}
      <path d={path} fill="none" stroke={P.series} strokeWidth={2} />
      {series.map((s) => (
        <circle
          key={s.year}
          cx={X(s.year)}
          cy={Y(tx(s.value))}
          r={s.flag ? 3 : 2.2}
          fill={s.flag === 'after-report' ? P.paper : s.flag === 'estimated' ? P.estimated : P.series}
          stroke={P.series}
          strokeWidth={s.flag === 'after-report' ? 1.4 : 0}
        >
          <title>{`${s.year}: ${fmt(s.value, 2)} ${ind.unit}${s.flag === 'after-report' ? ' (added after the 2024 report)' : s.flag === 'estimated' ? ' (interpolated)' : ''}`}</title>
        </circle>
      ))}

      {/* Benchmarks */}
      {p.selected.map((b, i) => {
        const r = reqById.get(b.id);
        const cat = r ? CATEGORIES[r.category] : null;
        const sameYear = p.selected.filter((q) => q.year === b.year);
        const k = sameYear.indexOf(b);
        const cx = X(b.year) + (k - (sameYear.length - 1) / 2) * 9;
        const cy = Y(tx(b.value));
        const s = 6;
        const text = fmt(tx(b.value));
        const room = cx + 10 + text.length * 5.8 < W - 2;
        const lx = room ? cx + 10 : cx - 10;
        const showLabel = !labelled.some((q) => Math.abs(q.y - cy) < 12 && Math.abs(q.x - lx) < 48);
        if (showLabel) labelled.push({ x: lx, y: cy });
        return (
          <g key={b.id + i}>
            {p.showRanges && b.low != null && b.high != null && (
              <line x1={cx} x2={cx} y1={Y(tx(b.low))} y2={Y(tx(b.high))} stroke={cat?.colour ?? P.bench} strokeWidth={3} strokeLinecap="round" opacity={0.45} />
            )}
            <path d={`M${cx},${cy - s}L${cx + s},${cy}L${cx},${cy + s}L${cx - s},${cy}Z`} fill={cat?.colour ?? P.paper} stroke={P.bench} strokeWidth={1.1}>
              <title>{`${b.label}: ${fmt(b.value, 2)} ${ind.unit}${b.low != null ? ` (range ${fmt(b.low)}–${fmt(b.high)}, ${b.n} pathways)` : ''}${cat ? ` — ${cat.label}` : ' — no score (the benchmark year is not after the latest value)'}`}</title>
            </path>
            {showLabel && (
              <text x={lx} y={cy + 3.5} textAnchor={room ? 'start' : 'end'} fontSize={10} fill={P.ink} stroke={P.paper} strokeWidth={3} paintOrder="stroke" className="tabular-nums">
                {text}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function PaceLine({ hist, x0, x1, X, Y, tx, lo, hi, P, W }: { hist: HistoricRate; x0: number; x1: number; X: (y: number) => number; Y: (v: number) => number; tx: (v: number) => number; lo: number; hi: number; P: Palette; W: number }) {
  const pts: { x: number; v: number }[] = [];
  const startYear = hist.method === 'regression' ? x0 : hist.toYear;
  for (let y = startYear; y <= x1; y += 1) {
    const v = hist.method === 'regression' ? hist.intercept + hist.slope * y : extrapolate(hist, y);
    if (v == null || !Number.isFinite(v)) return null;
    pts.push({ x: X(y), v: tx(v) });
  }
  const { d, exit } = pathInsidePlot(pts, lo, hi, Y);
  if (!d) return null;
  return (
    <g>
      <path d={d} fill="none" stroke={P.pace} strokeWidth={1.8} strokeDasharray="5 3">
        <title>{`Change so far, continued (${METHOD_LABEL[hist.method]})`}</title>
      </path>
      {exit && <ExitArrow exit={exit} colour={P.pace} label={`continues ${exit.up ? 'above' : 'below'} the chart`} P={P} W={W} />}
    </g>
  );
}

function ChangeChart(p: ChartProps & { W: number; H: number; M: { l: number; r: number; t: number; b: number }; titleId: string; P: Palette }) {
  const { ind, hist, W, H, M, P } = p;
  const s = ind.series;
  const bars = s.slice(1).map((q, i) => ({ year: q.year, v: (q.value - s[i].value) / (q.year - s[i].year) }));
  const firstReq = p.required[0];
  // Room at the right for the labels of the two reference lines.
  const gutter = 156;
  const refs = [
    hist ? { key: 'so-far', v: hist.abs, label: 'Change so far', value: fmt(hist.abs, 2), c: P.pace } : null,
    firstReq ? { key: 'needed', v: firstReq.abs, label: `Change needed to ${firstReq.benchmark.year}`, value: fmt(firstReq.abs, 2), c: CATEGORIES[firstReq.category].colour } : null,
  ].filter(Boolean) as { key: string; v: number; label: string; value: string; c: string }[];
  const vals = [...bars.map((b) => b.v), ...refs.map((r) => r.v), 0];
  let lo = Math.min(...vals), hi = Math.max(...vals);
  const pad = (hi - lo || 1) * 0.1;
  lo -= pad;
  hi += pad;
  const x0 = s[0].year, x1 = s[s.length - 1].year;
  const X = (y: number) => M.l + ((y - x0 + 0.5) / (x1 - x0 + 1)) * (W - M.l - gutter);
  const Y = (v: number) => M.t + (1 - (v - lo) / (hi - lo)) * (H - M.t - M.b);
  const bw = Math.max(3, ((W - M.l - gutter) / (x1 - x0 + 1)) * 0.7);
  const ticks = yTicks(lo, hi);
  const tick = tickText(ticks);
  // Each label takes two lines; keep the two labels apart when the lines are close.
  const labels = refs.map((r) => ({ ...r, y: Y(r.v) })).sort((a, b) => a.y - b.y);
  if (labels.length === 2 && labels[1].y - labels[0].y < 28) {
    labels[0].y = Math.max(M.t + 6, Math.min(labels[0].y, labels[1].y - 28));
    labels[1].y = Math.max(labels[1].y, labels[0].y + 28);
  }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-labelledby={p.titleId} aria-describedby={p.describedBy}>
      <title id={p.titleId}>{`${ind.name}: change from one year to the next (${ind.unit} per year)`}</title>
      {ticks.map((v) => (
        <g key={v}>
          <line x1={M.l} x2={W - gutter} y1={Y(v)} y2={Y(v)} stroke={v === 0 ? P.zero : P.grid} />
          <text x={M.l - 6} y={Y(v) + 3.5} textAnchor="end" fontSize={10.5} fill={P.muted} className="tabular-nums">{tick(v)}</text>
        </g>
      ))}
      {bars.map((b) => (
        <rect key={b.year} x={X(b.year) - bw / 2} width={bw} y={Math.min(Y(0), Y(b.v))} height={Math.abs(Y(b.v) - Y(0))} fill={hist && b.year > hist.fromYear && b.year <= hist.toYear ? P.series : P.seriesSoft}>
          <title>{`${b.year}: ${fmt(b.v, 2)} ${ind.unit} per year`}</title>
        </rect>
      ))}
      {bars.filter((_, i) => i % Math.ceil(bars.length / 10) === 0 || i === bars.length - 1).map((b) => (
        <text key={b.year} x={X(b.year)} y={H - M.b + 15} textAnchor="middle" fontSize={10.5} fill={P.muted} className="tabular-nums">{b.year}</text>
      ))}
      {refs.map((r) => (
        <line key={r.key} x1={M.l} x2={W - gutter} y1={Y(r.v)} y2={Y(r.v)} stroke={r.c} strokeWidth={2} strokeDasharray="6 3" />
      ))}
      {labels.map((r) => (
        <text key={r.key} x={W - gutter + 6} y={r.y - 1} fontSize={10.5} fill={P.ink}>
          <tspan x={W - gutter + 6}>{r.label}:</tspan>
          <tspan x={W - gutter + 6} dy={12} className="tabular-nums">{`${r.value} per year`}</tspan>
        </text>
      ))}
      <text x={12} y={M.t + (H - M.t - M.b) / 2} transform={`rotate(-90 12 ${M.t + (H - M.t - M.b) / 2})`} textAnchor="middle" fontSize={10.5} fill={P.muted}>
        {ind.unit} per year
      </text>
    </svg>
  );
}

/** Small-multiple tile for the progress overview: change so far against change needed. */
export function SystemTile({ ind, hist, required, set }: { ind: DbIndicator; hist: HistoricRate | null; required: Required[]; set: 'g1' | 'g2' }) {
  const titleId = useId();
  const P = usePalette();
  const W = 300, H = 170;
  const M = { l: 34, r: 16, t: 8, b: 20 };
  const s = ind.series;
  if (!s.length) return null;
  const meds = required.map((r) => r.benchmark);
  const vals = [...s.map((q) => q.value), ...meds.flatMap((b) => [b.value, b.low ?? b.value, b.high ?? b.value])];
  const pace = hist ? [2030, 2040, 2050].map((y) => extrapolate(hist, y) ?? hist.toValue) : [];
  let lo = Math.min(...vals, 0), hi = Math.max(...vals);
  const span = hi - lo || 1;
  lo -= span * 0.06;
  hi += span * 0.06;
  const X = (y: number) => M.l + ((y - 2005) / (2050 - 2005)) * (W - M.l - M.r);
  const Y = (v: number) => M.t + (1 - (v - lo) / (hi - lo)) * (H - M.t - M.b);
  const col = set === 'g1' ? P.g1Dark : P.g2Dark;
  const paceLine = hist ? pathInsidePlot([hist.toYear, 2030, 2040, 2050].map((y, i) => ({ x: X(y), v: i ? pace[i - 1] : hist.toValue })), lo, hi, Y) : null;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-labelledby={titleId}>
      <title id={titleId}>{`${ind.name} (${ind.unit}): yearly values 2005–${s[s.length - 1].year}, the change so far continued, and the median of the pathway set in 2030, 2040 and 2050`}</title>
      {[2030, 2040, 2050].map((y) => <rect key={y} x={X(y) - 7} y={M.t} width={14} height={H - M.t - M.b} fill={P.band} />)}
      {lo < 0 && hi > 0 && <line x1={M.l} x2={W - M.r} y1={Y(0)} y2={Y(0)} stroke={P.zero} strokeWidth={0.8} />}
      {yTicks(lo, hi).filter((_, i, a) => i === 0 || i === a.length - 1 || a.length <= 4).map((v) => (
        <text key={v} x={M.l - 4} y={Y(v) + 3} textAnchor="end" fontSize={8.5} fill={P.muted}>{fmt(v, 0)}</text>
      ))}
      {[2005, 2024, 2030, 2040, 2050].map((y) => <text key={y} x={X(y)} y={H - 6} textAnchor="middle" fontSize={8.5} fill={P.muted}>{y}</text>)}
      {paceLine?.d && <path d={paceLine.d} fill="none" stroke={P.pace} strokeWidth={1.5} strokeDasharray="4 3" />}
      {paceLine?.exit && <ExitArrow exit={paceLine.exit} colour={P.pace} P={P} W={W} />}
      <path d={s.map((q, i) => `${i ? 'L' : 'M'}${X(q.year)},${Y(q.value)}`).join('')} fill="none" stroke={P.series} strokeWidth={1.8} />
      {required.map((r) => {
        const b = r.benchmark;
        const c = CATEGORIES[r.category];
        return (
          <g key={b.id}>
            {b.low != null && <line x1={X(b.year)} x2={X(b.year)} y1={Y(b.low)} y2={Y(b.high!)} stroke={col} strokeWidth={2.4} strokeLinecap="round" opacity={0.45} />}
            <circle cx={X(b.year)} cy={Y(b.value)} r={5.2} fill={c.colour} stroke={P.bench} strokeWidth={1}>
              <title>{`${b.label}: ${fmt(b.value)} ${ind.unit}${b.low != null ? ` (range ${fmt(b.low)}–${fmt(b.high)}, ${b.n} pathways)` : ''} — ${c.label}`}</title>
            </circle>
          </g>
        );
      })}
    </svg>
  );
}

/** A tiny trend line for tables. It takes the text colour of its place, so it follows the theme. */
export function Sparkline({ ind, width = 90, height = 22 }: { ind: DbIndicator; width?: number; height?: number }) {
  const s = ind.series;
  if (s.length < 2) return <span className="text-[11px] text-tertiary dark:text-[var(--mh-muted)]">–<span className="sr-only"> (fewer than two values)</span></span>;
  const lo = Math.min(...s.map((q) => q.value)), hi = Math.max(...s.map((q) => q.value));
  const X = (y: number) => 1 + ((y - s[0].year) / (s[s.length - 1].year - s[0].year || 1)) * (width - 2);
  const Y = (v: number) => 1 + (1 - (v - lo) / (hi - lo || 1)) * (height - 2);
  return (
    <svg width={width} height={height} aria-hidden="true" className="text-primary dark:text-[#7FB2DD]">
      <path d={s.map((q, i) => `${i ? 'L' : 'M'}${X(q.year).toFixed(1)},${Y(q.value).toFixed(1)}`).join('')} fill="none" stroke="currentColor" strokeWidth={1.3} />
    </svg>
  );
}

/**
 * The score as a chip: colour, a mark (so that it does not rest on colour
 * alone) and text. `srLabel` adds words for screen readers where the visible
 * text is a number.
 */
export function ScoreChip({ category, title, children, compact = false, srLabel }: { category: number | null; title?: string; children?: React.ReactNode; compact?: boolean; srLabel?: string }) {
  if (category == null) return <span className="text-[11px] text-tertiary dark:text-[var(--mh-muted)]">–<span className="sr-only"> no score</span></span>;
  const c = CATEGORIES[category];
  return (
    <span
      title={title ?? c.label}
      className={`inline-flex items-center justify-center gap-1 rounded text-left font-semibold leading-tight tabular-nums ${compact ? 'min-w-[3.2rem] px-1.5 py-0.5 text-[11px]' : 'px-2 py-0.5 text-[11.5px]'}`}
      style={{ background: c.colour, color: CHIP_TEXT[category] }}
    >
      <span aria-hidden="true" className="font-bold">{SCORE_MARK[category]}</span>
      <span>{children ?? c.label}</span>
      {srLabel && <span className="sr-only"> {srLabel}</span>}
    </span>
  );
}
