/**
 * M · 57 — Indicator Database: charts (plain SVG, no chart library).
 *
 * Colour palette (CVD note): the five score colours run green → yellow-green →
 * amber → orange → red and differ in lightness as well as hue, and every score
 * is also written as text next to the colour. The two pathway sets use teal
 * and green of different lightness (as in the sector deck); the historic pace
 * is orange and dashed, WEM/WAM are grey with two dash patterns.
 *
 * AI-compiled — pending Secretariat verification.
 */
'use client';

import { useId } from 'react';
import type { Benchmark, DbIndicator, Projection, ScenarioPoint } from '@/lib/indicator-database/types';
import { CATEGORIES, extrapolate, fmt, type HistoricRate, type Required } from '@/lib/indicator-database/calc';

export const PALETTE = {
  ink: '#2c2d2d',
  muted: '#6b7785',
  grid: '#e3e8ec',
  band: '#eef2f4',
  series: '#004B7F',
  pace: '#f59e2d',
  g1: '#2f8ca3',
  g2: '#5a9a3a',
  g1Dark: '#1b5f70',
  g2Dark: '#356b1e',
  wem: '#5a5a5a',
  wam: '#8a8a8a',
  period: '#dbe9f5',
  bench: '#3D5265',
} as const;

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

/** Main indicator chart: levels, index (first year of the period = 100) or annual change bars. */
export function IndicatorChart(p: ChartProps) {
  const titleId = useId();
  const { ind, hist, mode } = p;
  const W = 820;
  const H = p.height ?? 360;
  const M = { l: 62, r: 18, t: 18, b: 34 };
  const series = ind.series;
  if (!series.length) return null;
  const lastYear = series[series.length - 1].year;
  const reqById = new Map(p.required.map((r) => [r.benchmark.id, r]));

  // Index base: the first observation of the reference period.
  const base = mode === 'index' ? hist?.fromValue ?? series[0].value : null;
  const tx = (v: number) => (base != null && base !== 0 ? (v / base) * 100 : v);

  if (mode === 'change') return <ChangeChart {...p} W={W} H={H} M={M} titleId={titleId} />;

  const future = p.selected.length || (p.showProjections && ind.projections.length) || p.showPace || (p.showScenarios && ind.scenarioPoints.length);
  const x0 = Math.min(series[0].year, p.from);
  const x1 = future ? 2050 : lastYear + 1;
  const vals: number[] = series.map((s) => tx(s.value));
  for (const b of p.selected) vals.push(tx(b.value), ...(p.showRanges && b.low != null ? [tx(b.low), tx(b.high!)] : []));
  if (p.showProjections) for (const pr of ind.projections) for (const q of pr.points) vals.push(tx(q.value));
  if (p.showScenarios) for (const s of ind.scenarioPoints) vals.push(tx(s.value));
  const paceYears = [2030, 2040, 2050].filter((y) => y > (hist?.toYear ?? 9999) && y <= x1);
  const paceVals = hist && p.showPace ? paceYears.map((y) => extrapolate(hist, y)).filter((v): v is number => v != null && Number.isFinite(v)) : [];
  // Keep a runaway extrapolation from flattening the chart: clip it to 1.5× the data span.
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
  const xt = Array.from(new Set([x0, ...[1990, 2000, 2005, 2010, 2015, 2020, 2024, 2030, 2040, 2050].filter((y) => y > x0 && y < x1), lastYear])).sort((a, b) => a - b);
  const xticks = xt.filter((y, i) => i === 0 || X(y) - X(xt[i - 1]) > 26);
  const path = series.map((s, i) => `${i ? 'L' : 'M'}${X(s.year).toFixed(1)},${Y(tx(s.value)).toFixed(1)}`).join('');
  const unitLabel = mode === 'index' ? `Index, ${hist?.fromYear ?? series[0].year} = 100` : ind.unit;
  const bandYears = future ? [2030, 2040, 2050].filter((y) => y >= x0 && y <= x1) : [];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-labelledby={titleId}>
      <title id={titleId}>{`${ind.name}: ${unitLabel}, ${series[0].year}–${lastYear}${p.selected.length ? `, with ${p.selected.length} benchmark(s)` : ''}`}</title>
      {bandYears.map((y) => (
        <rect key={y} x={X(y) - 9} y={M.t} width={18} height={H - M.t - M.b} fill={PALETTE.band} />
      ))}
      {hist && (
        <rect x={X(hist.fromYear)} y={M.t} width={Math.max(1, X(hist.toYear) - X(hist.fromYear))} height={H - M.t - M.b} fill={PALETTE.period} opacity={0.45}>
          <title>{`Reference period ${hist.fromYear}–${hist.toYear}`}</title>
        </rect>
      )}
      {yTicks(lo, hi).map((v) => (
        <g key={v}>
          <line x1={M.l} x2={W - M.r} y1={Y(v)} y2={Y(v)} stroke={v === 0 ? '#9aa5ae' : PALETTE.grid} strokeWidth={v === 0 ? 1 : 0.8} />
          <text x={M.l - 6} y={Y(v) + 3.5} textAnchor="end" fontSize={10.5} fill={PALETTE.muted} className="tabular-nums">
            {fmt(v, Math.abs(hi - lo) < 5 ? 2 : 0)}
          </text>
        </g>
      ))}
      {xticks.map((y) => (
        <text key={y} x={X(y)} y={H - M.b + 15} textAnchor="middle" fontSize={10.5} fill={PALETTE.muted} className="tabular-nums">
          {y}
        </text>
      ))}
      <text x={12} y={M.t + (H - M.t - M.b) / 2} transform={`rotate(-90 12 ${M.t + (H - M.t - M.b) / 2})`} textAnchor="middle" fontSize={10.5} fill={PALETTE.muted}>
        {unitLabel}
      </text>

      {/* WEM / WAM */}
      {p.showProjections &&
        ind.projections.map((pr: Projection) => (
          <g key={pr.id}>
            <path
              d={pr.points.map((q, i) => `${i ? 'L' : 'M'}${X(q.year)},${clipY(tx(q.value))}`).join('')}
              fill="none"
              stroke={pr.id === 'WEM' ? PALETTE.wem : PALETTE.wam}
              strokeWidth={1.6}
              strokeDasharray={pr.id === 'WEM' ? '6 3' : '2 3'}
            />
            {pr.points.map((q) => (
              <circle key={q.year} cx={X(q.year)} cy={clipY(tx(q.value))} r={2.4} fill={pr.id === 'WEM' ? PALETTE.wem : PALETTE.wam}>
                <title>{`${pr.id} ${q.year}: ${fmt(q.value)} ${ind.unit}`}</title>
              </circle>
            ))}
            <text x={X(pr.points[pr.points.length - 1].year) + 4} y={clipY(tx(pr.points[pr.points.length - 1].value)) + 3} fontSize={10} fill={PALETTE.wem}>
              {pr.id}
            </text>
          </g>
        ))}

      {/* Historic pace continued */}
      {hist && p.showPace && (
        <PaceLine hist={hist} x0={hist.fromYear} x1={x1} X={X} clipY={clipY} tx={tx} />
      )}

      {/* Scenario points */}
      {p.showScenarios &&
        ind.scenarioPoints.map((s: ScenarioPoint, i) => {
          const jitter = s.set === 'g1' ? -5 : 5;
          const off = ((s.id * 37) % 7) - 3;
          return (
            <circle
              key={`${s.set}-${s.year}-${s.id}-${i}`}
              cx={X(s.year) + jitter + off * 0.6}
              cy={Y(tx(s.value))}
              r={2.6}
              fill={s.flag ? '#ffffff' : s.set === 'g1' ? PALETTE.g1 : PALETTE.g2}
              stroke={s.set === 'g1' ? PALETTE.g1 : PALETTE.g2}
              strokeWidth={1.1}
              opacity={0.85}
            >
              <title>{`${s.name} (${s.set === 'g1' ? '85–90 %' : '90–95 %'} set${s.flag ? ', with tolerance' : ''}) ${s.year}: ${fmt(s.value)} ${ind.unit}`}</title>
            </circle>
          );
        })}

      {/* Series */}
      <path d={path} fill="none" stroke={PALETTE.series} strokeWidth={2} />
      {series.map((s) => (
        <circle
          key={s.year}
          cx={X(s.year)}
          cy={Y(tx(s.value))}
          r={s.flag ? 3 : 2.2}
          fill={s.flag === 'after-report' ? '#ffffff' : s.flag === 'estimated' ? '#b8c2cc' : PALETTE.series}
          stroke={PALETTE.series}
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
        return (
          <g key={b.id + i}>
            {p.showRanges && b.low != null && b.high != null && (
              <line x1={cx} x2={cx} y1={Y(tx(b.low))} y2={Y(tx(b.high))} stroke={cat?.colour ?? PALETTE.bench} strokeWidth={3} strokeLinecap="round" opacity={0.45} />
            )}
            <path d={`M${cx},${cy - s}L${cx + s},${cy}L${cx},${cy + s}L${cx - s},${cy}Z`} fill={cat?.colour ?? '#ffffff'} stroke={cat ? '#ffffff' : PALETTE.bench} strokeWidth={1.3}>
              <title>{`${b.label}: ${fmt(b.value, 2)} ${ind.unit}${b.low != null ? ` (range ${fmt(b.low)}–${fmt(b.high)}, n = ${b.n})` : ''}${cat ? ` — ${cat.label}` : ' — not scored (before the latest value)'}`}</title>
            </path>
          </g>
        );
      })}
    </svg>
  );
}

function PaceLine({ hist, x0, x1, X, clipY, tx }: { hist: HistoricRate; x0: number; x1: number; X: (y: number) => number; clipY: (v: number) => number; tx: (v: number) => number }) {
  const pts: string[] = [];
  const startYear = hist.method === 'regression' ? x0 : hist.toYear;
  for (let y = startYear; y <= x1; y += 1) {
    const v = hist.method === 'regression' ? hist.intercept + hist.slope * y : extrapolate(hist, y);
    if (v == null || !Number.isFinite(v)) return null;
    pts.push(`${pts.length ? 'L' : 'M'}${X(y).toFixed(1)},${clipY(tx(v)).toFixed(1)}`);
  }
  return (
    <path d={pts.join('')} fill="none" stroke={PALETTE.pace} strokeWidth={1.8} strokeDasharray="5 3">
      <title>Historic pace continued ({hist.method})</title>
    </path>
  );
}

function ChangeChart(p: ChartProps & { W: number; H: number; M: { l: number; r: number; t: number; b: number }; titleId: string }) {
  const { ind, hist, W, H, M } = p;
  const s = ind.series;
  const bars = s.slice(1).map((q, i) => ({ year: q.year, v: (q.value - s[i].value) / (q.year - s[i].year) }));
  const firstReq = p.required[0];
  const refs = [hist ? { v: hist.abs, label: `Historic pace ${fmt(hist.abs, 2)}`, c: PALETTE.pace } : null, firstReq ? { v: firstReq.abs, label: `Required to ${firstReq.benchmark.year}: ${fmt(firstReq.abs, 2)}`, c: CATEGORIES[firstReq.category].colour } : null].filter(Boolean) as { v: number; label: string; c: string }[];
  const vals = [...bars.map((b) => b.v), ...refs.map((r) => r.v), 0];
  let lo = Math.min(...vals), hi = Math.max(...vals);
  const pad = (hi - lo || 1) * 0.1;
  lo -= pad;
  hi += pad;
  const x0 = s[0].year, x1 = s[s.length - 1].year;
  const X = (y: number) => M.l + ((y - x0 + 0.5) / (x1 - x0 + 1)) * (W - M.l - M.r - 140);
  const Y = (v: number) => M.t + (1 - (v - lo) / (hi - lo)) * (H - M.t - M.b);
  const bw = Math.max(3, ((W - M.l - M.r - 140) / (x1 - x0 + 1)) * 0.7);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-labelledby={p.titleId}>
      <title id={p.titleId}>{`${ind.name}: change per year (${ind.unit} per year)`}</title>
      {yTicks(lo, hi).map((v) => (
        <g key={v}>
          <line x1={M.l} x2={W - M.r - 140} y1={Y(v)} y2={Y(v)} stroke={v === 0 ? '#9aa5ae' : PALETTE.grid} />
          <text x={M.l - 6} y={Y(v) + 3.5} textAnchor="end" fontSize={10.5} fill={PALETTE.muted}>{fmt(v, 2)}</text>
        </g>
      ))}
      {bars.map((b) => (
        <rect key={b.year} x={X(b.year) - bw / 2} width={bw} y={Math.min(Y(0), Y(b.v))} height={Math.abs(Y(b.v) - Y(0))} fill={hist && b.year > hist.fromYear && b.year <= hist.toYear ? PALETTE.series : '#9fb3c4'}>
          <title>{`${b.year}: ${fmt(b.v, 2)} ${ind.unit} per year`}</title>
        </rect>
      ))}
      {bars.filter((_, i) => i % Math.ceil(bars.length / 10) === 0 || i === bars.length - 1).map((b) => (
        <text key={b.year} x={X(b.year)} y={H - M.b + 15} textAnchor="middle" fontSize={10.5} fill={PALETTE.muted}>{b.year}</text>
      ))}
      {refs.map((r) => (
        <g key={r.label}>
          <line x1={M.l} x2={W - M.r - 140} y1={Y(r.v)} y2={Y(r.v)} stroke={r.c} strokeWidth={2} strokeDasharray="6 3" />
          <text x={W - M.r - 134} y={Y(r.v) + 3.5} fontSize={10.5} fill={PALETTE.ink}>{r.label}</text>
        </g>
      ))}
      <text x={12} y={M.t + (H - M.t - M.b) / 2} transform={`rotate(-90 12 ${M.t + (H - M.t - M.b) / 2})`} textAnchor="middle" fontSize={10.5} fill={PALETTE.muted}>
        {ind.unit} per year
      </text>
    </svg>
  );
}

/** Small-multiple tile for the progress overview: pace achieved against pace needed. */
export function SystemTile({ ind, hist, required, set }: { ind: DbIndicator; hist: HistoricRate | null; required: Required[]; set: 'g1' | 'g2' }) {
  const titleId = useId();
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
  const clipY = (v: number) => Math.max(M.t, Math.min(H - M.b, Y(v)));
  const col = set === 'g1' ? PALETTE.g1Dark : PALETTE.g2Dark;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-labelledby={titleId}>
      <title id={titleId}>{`${ind.name}: inventory 2005–${s[s.length - 1].year}, historic pace continued and the set median in 2030, 2040 and 2050`}</title>
      {[2030, 2040, 2050].map((y) => <rect key={y} x={X(y) - 7} y={M.t} width={14} height={H - M.t - M.b} fill={PALETTE.band} />)}
      {lo < 0 && hi > 0 && <line x1={M.l} x2={W - M.r} y1={Y(0)} y2={Y(0)} stroke="#9aa5ae" strokeWidth={0.8} />}
      {yTicks(lo, hi).filter((_, i, a) => i === 0 || i === a.length - 1 || a.length <= 4).map((v) => (
        <text key={v} x={M.l - 4} y={Y(v) + 3} textAnchor="end" fontSize={8.5} fill={PALETTE.muted}>{fmt(v, 0)}</text>
      ))}
      {[2005, 2024, 2030, 2040, 2050].map((y) => <text key={y} x={X(y)} y={H - 6} textAnchor="middle" fontSize={8.5} fill={PALETTE.muted}>{y}</text>)}
      {hist && (
        <path
          d={[hist.toYear, 2030, 2040, 2050].map((y, i) => `${i ? 'L' : 'M'}${X(y)},${clipY(i ? pace[i - 1] : hist.toValue)}`).join('')}
          fill="none" stroke={PALETTE.pace} strokeWidth={1.5} strokeDasharray="4 3"
        />
      )}
      <path d={s.map((q, i) => `${i ? 'L' : 'M'}${X(q.year)},${Y(q.value)}`).join('')} fill="none" stroke={PALETTE.series} strokeWidth={1.8} />
      {required.map((r) => {
        const b = r.benchmark;
        const c = CATEGORIES[r.category];
        return (
          <g key={b.id}>
            {b.low != null && <line x1={X(b.year)} x2={X(b.year)} y1={Y(b.low)} y2={Y(b.high!)} stroke={col} strokeWidth={2.4} strokeLinecap="round" opacity={0.45} />}
            <circle cx={X(b.year)} cy={Y(b.value)} r={5.2} fill={c.colour} stroke="#ffffff" strokeWidth={1.2}>
              <title>{`${b.label}: ${fmt(b.value)} (range ${fmt(b.low)}–${fmt(b.high)}) — ${c.label}`}</title>
            </circle>
          </g>
        );
      })}
    </svg>
  );
}

/** A tiny sparkline for tables. */
export function Sparkline({ ind, width = 90, height = 22 }: { ind: DbIndicator; width?: number; height?: number }) {
  const s = ind.series;
  if (s.length < 2) return <span className="text-[11px] text-tertiary">–</span>;
  const lo = Math.min(...s.map((q) => q.value)), hi = Math.max(...s.map((q) => q.value));
  const X = (y: number) => 1 + ((y - s[0].year) / (s[s.length - 1].year - s[0].year || 1)) * (width - 2);
  const Y = (v: number) => 1 + (1 - (v - lo) / (hi - lo || 1)) * (height - 2);
  return (
    <svg width={width} height={height} aria-hidden="true">
      <path d={s.map((q, i) => `${i ? 'L' : 'M'}${X(q.year).toFixed(1)},${Y(q.value).toFixed(1)}`).join('')} fill="none" stroke={PALETTE.series} strokeWidth={1.3} />
    </svg>
  );
}

export function ScoreChip({ category, title, children, compact = false }: { category: number | null; title?: string; children?: React.ReactNode; compact?: boolean }) {
  if (category == null) return <span className="text-[11px] text-tertiary dark:text-[var(--mh-muted)]">–</span>;
  const c = CATEGORIES[category];
  return (
    <span
      title={title ?? c.label}
      className={`inline-flex items-center justify-center rounded font-semibold tabular-nums ${compact ? 'min-w-[3.2rem] px-1.5 py-0.5 text-[10.5px]' : 'px-2 py-0.5 text-[11.5px]'}`}
      style={{ background: c.colour, color: c.text }}
    >
      {children ?? c.label}
    </span>
  );
}
