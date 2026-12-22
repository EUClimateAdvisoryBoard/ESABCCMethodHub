/**
 * M · 57 — Indicator Database: benchmarks taken from the Scenarios data.
 * ---------------------------------------------------------------------
 * The variables of the M·55 scenario database
 * (public/data/scenario-pathways/pathways.json, built by
 * scripts/build-scenario-pathways.py) that a benchmark can be taken from, the
 * scenario sets, and the texts written into such a benchmark. Labels, units,
 * the way each value is read and the screening come from M·55
 * (src/lib/scenario-pathways/model.ts), so the two modules show the same
 * pathways and the same medians. Nothing here edits a value.
 *
 * The file is fetched at runtime behind the site login, never bundled: it
 * holds Scenario Compass v2.0 results under embargo.
 *
 * AI-compiled — pending Secretariat verification.
 */
import {
  ADVICE_SETTINGS, PRESETS, SECTORS, SRC_LABEL, YEARS, netGhgValue, percentile, presetSettings, screen,
  type Dataset, type Pathway,
} from '@/lib/scenario-pathways/model';

export const PATHWAYS_URL = '/data/scenario-pathways/pathways.json';

/** One scenario, whatever it was read from: a pathway of M·55 or a row of a pasted table. */
export interface ScenarioSeries {
  id: string;
  name: string;
  /** Where the scenario comes from, shown beside its name. */
  origin: string;
  values: Record<number, number>;
  /** Scenario Compass results are under embargo; benchmarks made from them say so. */
  embargo: boolean;
}

export interface PathwayVariable {
  id: string;
  /** Sector, as named in M·55. */
  sector: string;
  label: string;
  /** What exactly is counted, in the terms of the source. */
  detail?: string;
  unit: string;
  years: readonly number[];
  value: (p: Pathway, y: number) => number | null;
}

const variables: PathwayVariable[] = [
  { id: 'net_ghg', sector: 'Whole economy', label: 'Net greenhouse gas emissions', unit: 'Mt CO₂e', years: YEARS, value: netGhgValue },
];
for (const s of SECTORS) {
  variables.push({ id: `${s.key}:emissions`, sector: s.name, label: 'Emissions', detail: s.variable, unit: s.unit.replace(/ \(.*\)$/, ''), years: YEARS, value: s.value });
  for (const l of s.levers) {
    if (l.stem === 'eco_e') continue; // the LULUCF lever is the sector's emissions
    const { stem, col, colYear } = l;
    if (stem) variables.push({ id: `${s.key}:${stem}`, sector: s.name, label: l.label, unit: l.unit, years: YEARS, value: (p, y) => p.v[`${stem}_${y}`] ?? null });
    else if (col && colYear) variables.push({ id: `${s.key}:${col}`, sector: s.name, label: `${l.label} (${colYear} only)`, unit: l.unit, years: [colYear], value: (p, y) => (y === colYear ? p.v[col] ?? null : null) });
  }
}
export const PATHWAY_VARIABLES: readonly PathwayVariable[] = variables;
export const PATHWAY_SECTORS: readonly string[] = [...new Set(variables.map((v) => v.sector))];

/** The scenario sets of M·55: its six standard settings, with the filter and the risk levels at their default. */
export const SCENARIO_SETS: readonly { id: string; label: string }[] = [
  ...PRESETS.map((p) => ({
    id: p.key,
    label: `2040 cut ${p.winHi >= 100 ? 'of at least 85 %' : `${p.winLo}–${p.winHi} %`}, net emissions in 2050 ${p.netTol === 0 ? 'at or below zero' : `at most ${p.netTol} Mt`}`,
  })),
  { id: 'all', label: 'All pathways, not screened' },
];
export const DEFAULT_SET = PRESETS.find((p) => p.advice)!.key;

/**
 * The pathways of a set that report the variable for every one of its years
 * (the rule of M·55, so that the median of each year is taken over the same
 * pathways).
 */
export function pathwaySeries(ds: Dataset, setId: string, v: PathwayVariable): ScenarioSeries[] {
  const preset = PRESETS.find((p) => p.key === setId);
  const settings = preset ? presetSettings(ADVICE_SETTINGS, preset) : null;
  const out: ScenarioSeries[] = [];
  for (const p of ds.pathways) {
    if (settings && screen(p, settings).stage !== 4) continue;
    const values: Record<number, number> = {};
    for (const y of v.years) {
      const x = v.value(p, y);
      if (x != null) values[y] = x;
    }
    if (Object.keys(values).length !== v.years.length) continue;
    out.push({ id: String(p.id), name: `${p.model} · ${p.scenario}`, origin: SRC_LABEL[p.src] ?? p.src, values, embargo: p.src === 'SC' });
  }
  return out;
}

export interface YearStats { n: number; median: number; p5: number; p95: number }

/** Median and 5–95 % range of one year, over the scenarios that have a value for it. */
export function statsFor(series: ScenarioSeries[], year: number): YearStats | null {
  const xs = series.map((s) => s.values[year]).filter((x): x is number => Number.isFinite(x)).sort((a, b) => a - b);
  return xs.length ? { n: xs.length, median: percentile(xs, 50), p5: percentile(xs, 5), p95: percentile(xs, 95) } : null;
}

export const EMBARGO_NOTE = 'Contains embargoed Scenario Compass data: internal use only.';
