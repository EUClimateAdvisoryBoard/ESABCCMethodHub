/**
 * Build the Indicator Database (M · 57).
 * ======================================
 * Run from the repository root:  npx tsx scripts/indicator-database/build.ts
 *
 * Inputs (nothing is typed in by hand here):
 *   1. The indicator catalogues the Policy Gap 2.0 workspace is seeded with
 *      (`POLICY_GAP_SEED_INDICATORS`, src/data/workspace-indicator-seed.ts):
 *      descriptions, sources, time series and stored targets.
 *   2. The sector assessment frameworks (src/data/sector-frameworks.ts): the
 *      report-faithful board, the beta board and Advanced v1. Every chip an
 *      indicator sits on becomes one framework location.
 *   3. The sector deck on the new system boundaries
 *      (scripts/pathway-screening/deck/rescope/systems_export.json, written by
 *      fig_sectors_rescoped.py): the new-boundary inventory 2005–2024, every
 *      pathway value of the 85–90 % and 90–95 % sets, and the harmonised
 *      WEM/WAM projections. These become the seven system indicators.
 *   4. EU_pathway_screening_three_sets.xlsx (sheet Raw, embargoed): which
 *      screening variables the set members report — the "level of
 *      disaggregation" question.
 *
 * Outputs (both behind the site-auth middleware):
 *   public/data/indicator-database/indicators.json
 *   public/data/indicator-database/Indicator_database_v1.xlsx
 *   scripts/indicator-database/parity_cases.json, dashboard_cases.json (for check_xlsx.py)
 *
 * The workbook is then finished by finish_xlsx.py (run from here): it copies
 * sheets Derivations and Sources from the combined background workbook
 * (scripts/indicator-database/inputs/ESABCC_IndicatorCombined_202607.xlsx),
 * links every time-series value that agrees with its derivation, lists the
 * ones that do not on sheet "Derivation check", and adds the charts.
 *
 * AI-compiled — pending Secretariat verification.
 */
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import ExcelJS from 'exceljs';
import { POLICY_GAP_SEED_INDICATORS } from '../../src/data/workspace-indicator-seed';
import {
  defaultFrameworkBoard,
  defaultFrameworkBoardBeta,
  defaultFrameworkBoardAdvancedV1,
  type FrameworkBoard,
  type IndicatorRef,
} from '../../src/data/sector-frameworks';
import type { Indicator } from '../../src/data/ecno-indicators';
import type {
  Benchmark,
  DbIndicator,
  FrameworkLocation,
  IndicatorDatabaseFile,
  Projection,
  ScenarioPoint,
  SystemId,
} from '../../src/lib/indicator-database/types';
import { historicRate, requiredChanges } from '../../src/lib/indicator-database/calc';
import { calculatorCases, writeWorkbook } from './xlsx';
import { dashboardCases } from './dashboard';

const ROOT = path.resolve(__dirname, '../..');
const OUT_DIR = path.join(ROOT, 'public/data/indicator-database');
const VERSION = 'v1';
const CAVEAT = 'AI-compiled — pending Secretariat verification.';

// ── 1. Framework locations ──────────────────────────────────────────────────
const SECTOR_TO_SYSTEM: Record<string, SystemId> = {
  energy: 'supply',
  industry: 'industry',
  transport: 'mobility',
  buildings: 'buildings',
  agriculture: 'agrifood',
  lulucf: 'ecosystems',
  'adaptation-system': 'adaptation',
};
const CATEGORY_TO_SYSTEM: Record<string, SystemId> = {
  'energy-supply': 'supply',
  industry: 'industry',
  transport: 'mobility',
  buildings: 'buildings',
  agriculture: 'agrifood',
  lulucf: 'ecosystems',
  adaptation: 'adaptation',
  emissions: 'cross-cutting',
  'energy-demand': 'cross-cutting',
  finance: 'cross-cutting',
  fairness: 'cross-cutting',
};

const BOARDS: [string, FrameworkBoard][] = [
  ['ESABCC 2024 report frameworks', defaultFrameworkBoard()],
  ['Beta board (with adaptation layer)', defaultFrameworkBoardBeta()],
  ['Advanced version 1', defaultFrameworkBoardAdvancedV1()],
];

const locations = new Map<string, FrameworkLocation[]>();
function addLoc(id: string, loc: FrameworkLocation) {
  const list = locations.get(id) ?? [];
  const key = (l: FrameworkLocation) => [l.board, l.system, l.layer, l.node, l.chip].join('|');
  if (!list.some((l) => key(l) === key(loc))) list.push(loc);
  locations.set(id, list);
}
const chipText = (r: IndicatorRef) => `${r.code} · ${r.label}`;
for (const [board, b] of BOARDS) {
  for (const s of b.sectors) {
    const system = SECTOR_TO_SYSTEM[s.id];
    if (!system) continue;
    const base = { board, figure: s.figure, system };
    for (const r of s.goalIndicators) for (const id of r.indicatorIds) addLoc(id, { ...base, layer: 'goal', node: s.goal, chip: chipText(r) });
    for (const n of [...s.outcomes, ...s.levers]) {
      if (n.layer === 'risk') continue;
      for (const r of n.indicators) for (const id of r.indicatorIds) addLoc(id, { ...base, layer: n.layer, node: n.label, chip: chipText(r) });
    }
    for (const e of s.enabling) for (const id of e.indicatorIds ?? []) addLoc(id, { ...base, layer: 'enabling', node: e.label });
  }
}

// ── 2. Catalogue indicators ─────────────────────────────────────────────────
function policyTarget(i: Indicator): Benchmark[] {
  if (i.targetValue == null || i.targetYear == null) return [];
  return [
    {
      id: 'target',
      year: i.targetYear,
      value: i.targetValue,
      kind: 'policy-target',
      label: `Target ${i.targetYear}`,
      description:
        'Target value and year stored with this indicator in the Policy Gap 2.0 indicator database. The legal or strategic basis is named in the indicator description; it has not been re-checked for this module.',
      source: 'Policy Gap 2.0 indicator database (stored target)',
      defaultOn: true,
    },
  ];
}

function withReport(i: Indicator): { benchmarks: Benchmark[]; projections: Projection[] } {
  const rep = reportBenchmarks(i);
  // A stored target that the report data already carries (same year, within 1 %) is not listed twice.
  const stored = policyTarget(i).filter((t) => !rep.benchmarks.some((b) => b.year === t.year && Math.abs(b.value - t.value) <= Math.abs(t.value) * 0.01 + 1e-9));
  return { benchmarks: [...stored, ...rep.benchmarks], projections: rep.projections };
}

function fromCatalogue(i: Indicator): DbIndicator {
  const locs = locations.get(i.id) ?? [];
  const sys = locs.find((l) => l.board === BOARDS[0][0])?.system ?? locs[0]?.system;
  return {
    id: i.id,
    code: i.code,
    name: i.name,
    unit: i.unit,
    direction: i.direction,
    description: i.description,
    storyline: i.storyline,
    source: i.source,
    sourceUrl: i.sourceUrl,
    group: i.group ?? 'additional',
    provisional: Boolean(i.beta) || (i.group ?? '').startsWith('beta'),
    isShare: i.unit.includes('%'),
    system: sys ?? CATEGORY_TO_SYSTEM[i.category] ?? 'cross-cutting',
    systemBasis: sys ? 'framework' : 'category',
    locations: locs,
    series: i.data
      .filter((p) => Number.isFinite(p.value))
      .map((p) => ({ year: p.year, value: p.value, ...(p.afterReport ? { flag: 'after-report' as const } : p.estimated ? { flag: 'estimated' as const } : {}) }))
      .sort((a, b) => a.year - b.year),
    ...withReport(i),
    scenarioPoints: [],
    duplicateOf: i.duplicateOf,
  };
}

// ── 2b. Benchmarks and projections from the 2024 report's underlying data ───
interface XSeries { label: string; unit?: string; source?: string; data: { year: number; value: number }[] | null }
const EXTRACT: Record<string, { title: string; series: XSeries[] }> = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'scripts/esabcc-indicators/extract.json'), 'utf8'),
);
const RB = JSON.parse(fs.readFileSync(path.join(__dirname, 'report-benchmarks.json'), 'utf8')) as {
  report: string;
  reportUrl: string;
  benchmarks: { id: string; sheet: string; label: string; occ?: number; years: number[]; kind: Benchmark['kind']; name: string }[];
  derived: { id: string; sheet: string; from: string; fromYear: number; fromCut: number; year: number; cuts: number[]; kind: Benchmark['kind']; name: string; how: string }[];
  projections: { id: string; sheet: string; label: string; scenario: 'WEM' | 'WAM'; years: number[] }[];
};
// Which extracted series each report indicator was generated from (the recipes of build.py).
const RECIPES = new Map<string, { sheet: string; series: string }>();
for (const m of fs.readFileSync(path.join(ROOT, 'scripts/esabcc-indicators/build.py'), 'utf8').matchAll(/'sheet': '([^']+)', 'series': '([^']+)',\s*\n\s*'id': '([^']+)'/g)) {
  RECIPES.set(m[3], { sheet: m[1], series: m[2] });
}
function xseries(sheet: string, label: string, occ = 0): XSeries {
  const sh = EXTRACT[sheet];
  if (!sh) throw new Error(`report-benchmarks.json: no sheet "${sheet}" in extract.json`);
  const exact = sh.series.filter((x) => x.label.trim().toLowerCase() === label.trim().toLowerCase());
  const hit = exact.length ? exact : sh.series.filter((x) => x.label.toLowerCase().includes(label.toLowerCase()));
  if (!hit[occ]) throw new Error(`report-benchmarks.json: no series "${label}" (occurrence ${occ}) on ${sheet}`);
  return hit[occ];
}
/** Factor from the extracted scale to the stored one, or null when it is not consistent. */
const factors = new Map<string, number | null>();
function scaleFactor(i: Indicator): number | null {
  if (factors.has(i.id)) return factors.get(i.id)!;
  const r = RECIPES.get(i.id);
  let f: number | null = null;
  if (r) {
    const x = xseries(r.sheet, r.series);
    const ratios = i.data
      .filter((p) => !p.afterReport && !p.estimated)
      .map((p) => ({ p, q: (x.data ?? []).find((q) => q.year === p.year) }))
      .filter(({ p, q }) => q && q.value !== 0 && p.value !== 0)
      .map(({ p, q }) => p.value / q!.value);
    if (ratios.length >= 3) {
      const lo = Math.min(...ratios), hi = Math.max(...ratios);
      if (Math.sign(lo) === Math.sign(hi) && Math.abs(hi / lo - 1) <= 0.005) {
        const m = median(ratios);
        // Snap to the conversions in use (1, 100, −1, …) when within rounding.
        const snap = [1, 100, -1, -100, 0.001, 1000].find((c) => Math.abs(m / c - 1) < 0.005);
        f = snap ?? m;
      }
    }
  }
  factors.set(i.id, f);
  return f;
}
const reportSkipped: string[] = [];
function reportBenchmarks(i: Indicator): { benchmarks: Benchmark[]; projections: Projection[] } {
  const entries = RB.benchmarks.filter((b) => b.id === i.id);
  const derived = RB.derived.filter((b) => b.id === i.id);
  const projs = RB.projections.filter((b) => b.id === i.id);
  if (!entries.length && !derived.length && !projs.length) return { benchmarks: [], projections: [] };
  const f = scaleFactor(i);
  if (f == null) {
    reportSkipped.push(i.id);
    return { benchmarks: [], projections: [] };
  }
  const r3 = (v: number) => Math.round(v * 1000) / 1000;
  const out: Benchmark[] = [];
  for (const e of entries) {
    const x = xseries(e.sheet, e.label, e.occ ?? 0);
    for (const y of e.years) {
      const q = (x.data ?? []).find((p) => p.year === y);
      if (!q) throw new Error(`report-benchmarks.json: ${e.sheet} "${e.label}" has no ${y} value`);
      out.push({
        id: `report-${e.kind}-${e.label.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-${y}`,
        year: y,
        value: r3(q.value * f),
        kind: e.kind,
        label: `${e.name} ${y}`,
        description: `Series "${x.label}" on sheet ${e.sheet} of the 2024 report's underlying data${f !== 1 ? ` (× ${f} to the unit stored here)` : ''}. Source stated there: ${x.source || 'not stated in the data file'}.`,
        source: `ESABCC (2024), Towards EU climate neutrality — underlying data, ${e.sheet}`,
        sourceUrl: RB.reportUrl,
        // Defaults: the report's own benchmarks and targets. The 2040 advice values are opt-in, so the default
        // chain does not mix two sources (a 2040 advice value between two report benchmarks gave incoherent legs).
        defaultOn: e.kind === 'report-benchmark' || e.kind === 'policy-target',
      });
    }
  }
  for (const d of derived) {
    const q = (xseries(d.sheet, d.from).data ?? []).find((p) => p.year === d.fromYear);
    if (!q) throw new Error(`report-benchmarks.json derived: ${d.sheet} "${d.from}" has no ${d.fromYear} value`);
    const base1990 = (q.value * f) / (1 - d.fromCut / 100);
    d.cuts.forEach((c, k) =>
      out.push({
        id: `derived-${d.year}-${c}`,
        year: d.year,
        value: r3(base1990 * (1 - c / 100)),
        kind: d.kind,
        label: `${d.name} ${d.year} (−${c} %)`,
        description: `${d.how} 1990 level used: ${r3(base1990)}.`,
        source: `ESABCC (2024), underlying data, ${d.sheet} (derived)`,
        sourceUrl: RB.reportUrl,
        defaultOn: k === 0,
      }),
    );
  }
  const projections: Projection[] = projs.map((p) => {
    const x = xseries(p.sheet, p.label);
    return {
      id: p.scenario,
      label: p.scenario === 'WEM' ? 'WEM — with existing measures' : 'WAM — with additional measures',
      points: p.years.map((y) => {
        const q = (x.data ?? []).find((z) => z.year === y);
        if (!q) throw new Error(`report-benchmarks.json projection: ${p.sheet} "${p.label}" has no ${y} value`);
        return { year: y, value: r3(q.value * f) };
      }),
      source: `${x.source ?? 'Member States’ projections'} — as drawn in ${p.sheet} of the 2024 report (underlying data)`,
      note: 'As used in the 2024 report: projections submitted before that report, not the 2025 submission. Not harmonised to the latest inventory.',
    };
  });
  return { benchmarks: out, projections };
}

// ── 3. System indicators from the sector deck ───────────────────────────────
interface SysPoint { id: number; value: number; flag: boolean; name: string }
interface SysExport {
  names: Record<string, string>;
  inventory: Record<string, Record<string, number>>;
  wemwam: Record<'WEM' | 'WAM', Record<string, Record<string, number>>>;
  points: Record<string, Record<'g1' | 'g2', Record<string, SysPoint[]>>>;
  score: Record<string, Record<string, { cat: number; ratio: number | null; req_rate: number; benchmark: number } | number | string>>;
}
const SYS: SysExport = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'scripts/pathway-screening/deck/rescope/systems_export.json'), 'utf8'),
);
const DECK_KEY: Record<string, SystemId> = {
  supply: 'supply', industry: 'industry', buildings: 'buildings', mobility: 'mobility', agri: 'agrifood', eco: 'ecosystems', removals: 'removals',
};
const BOUNDARY: Record<string, string> = {
  supply: 'Energy supply on the new boundary: gross of BECCS (removals are a separate category). Same boundary as the 2024 report sector.',
  industry: 'Industry on the new boundary: gross of the carbon stored in industry, plus waste (CRF 5).',
  buildings: 'Built environment: same boundary as the 2024 report buildings sector.',
  mobility: 'Mobility: same boundary as the 2024 report transport sector.',
  agri: 'Agri-food on the new boundary: agriculture plus the net CO₂ of cropland and grassland (CRF 4.B, 4.C) plus agriculture, forestry and fisheries energy (CRF 1.A.4.c).',
  eco: 'Ecosystems on the new boundary: LULUCF minus the CO₂ of cropland and grassland (CRF 4.B, 4.C). Negative = net removal.',
  removals: 'Permanent removals as reported by the pathways (BECCS, DACCS, CCS on synthetic fuels), not harmonised. No inventory series: the inventory does not report this category.',
};
const median = (v: number[]) => {
  const s = [...v].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const SET_LABEL = { g1: '85–90 % set', g2: '90–95 % set' } as const;
const SET_DESC = {
  g1: 'Pathways that cut EU net GHG by 85–90 % in 2040 against 1990, reach net zero by 2050 and pass the ESABCC feasibility filters and risk levels; members marked † pass only with the 10 % tolerance on capture and bioenergy.',
  g2: 'Pathways that cut EU net GHG by 90–95 % in 2040 against 1990 (the ESABCC 2040 advice range), with net zero by 2050 and the same filters.',
};
const DECK_SOURCE = 'Pathway screening of 24 Nov 2026 and sector deck "Sectors_new_boundaries" (8 Dec 2026), scripts/pathway-screening/deck/rescope/';

function systemIndicator(k: string): DbIndicator {
  const inv = SYS.inventory[k];
  const series = inv ? Object.entries(inv).map(([y, v]) => ({ year: +y, value: v })).sort((a, b) => a.year - b.year) : [];
  const benchmarks: Benchmark[] = [];
  const scenarioPoints: ScenarioPoint[] = [];
  for (const y of [2030, 2040, 2050]) {
    for (const g of ['g1', 'g2'] as const) {
      const pts = SYS.points[k][g][String(y)];
      for (const p of pts) scenarioPoints.push({ set: g, year: y, id: p.id, name: p.name, value: p.value, flag: p.flag });
      if (!pts.length) continue;
      const vals = pts.map((p) => p.value);
      benchmarks.push({
        id: `${g}-median-${y}`,
        year: y,
        value: Math.round(median(vals) * 10) / 10,
        low: Math.round(Math.min(...vals) * 10) / 10,
        high: Math.round(Math.max(...vals) * 10) / 10,
        n: vals.length,
        kind: 'scenario-median',
        label: `${SET_LABEL[g]} median ${y}`,
        description: `Median of the ${vals.length} pathways of the ${SET_LABEL[g]} that report this system, harmonised to the inventory in each pathway's base year. ${SET_DESC[g]}`,
        source: DECK_SOURCE,
        defaultOn: g === 'g1',
      });
    }
    // The EC 2040 impact assessment scenarios as individual benchmarks.
    for (const [id, nm] of [[2421, 'S2'], [2422, 'S3'], [2423, 'LIFE']] as const) {
      const p = [...SYS.points[k].g1[String(y)], ...SYS.points[k].g2[String(y)]].find((q) => q.id === id);
      if (!p) continue;
      benchmarks.push({
        id: `ec-${nm.toLowerCase()}-${y}`,
        year: y,
        value: Math.round(p.value * 10) / 10,
        kind: 'scenario-pathway',
        label: `EC 2040 IA ${nm} ${y}`,
        description: `Scenario ${nm} of the Commission's 2040 impact assessment (SWD(2024) 63), on the new system boundary as in the sector deck.`,
        source: `${DECK_SOURCE}; values and cell locators in raw/sectors_nonremind.csv`,
        sourceUrl: 'https://climate.ec.europa.eu/eu-action/climate-strategies-targets/2040-climate-target_en',
        defaultOn: false,
      });
    }
  }
  const projections: Projection[] = [];
  for (const sc of ['WEM', 'WAM'] as const) {
    const d = SYS.wemwam[sc]?.[k];
    if (!d) continue;
    projections.push({
      id: sc,
      label: sc === 'WEM' ? 'WEM — with existing measures' : 'WAM — with additional measures',
      points: Object.entries(d).map(([y, v]) => ({ year: +y, value: v })).sort((a, b) => a.year - b.year),
      source: "Member States' GHG projections submitted in March 2025 (EU27 sum), as held in scripts/pathway-screening/deck/sector_dump.json (key WW); see fig_industry_v2.py",
      note: 'Harmonised by ratio to the 2024 inventory on the new boundary. Points at 2024, 2030, 2040 and 2050 only.',
    });
  }
  const name = SYS.names[k];
  return {
    id: `system-${k}`,
    code: `SYS-${name.split(' ')[0].toUpperCase().replace(/[^A-Z]/g, '')}`,
    name: `${name} — net GHG emissions on the new system boundary`,
    unit: 'Mt CO₂e',
    direction: 'down',
    description: `${BOUNDARY[k]} Inventory 2005–2024 from the EEA GHG inventory (sector_dump.json) with the CRF 5, 1.A.4.c and 4.B/4.C series from Eurostat env_air_gge (inventory_extra.json). Benchmarks are the medians and ranges of the two pathway sets in 2030, 2040 and 2050.${
      ['supply', 'buildings', 'mobility'].includes(k) ? '' : k === 'removals' ? '' : ' WEM/WAM are not shown: the projections held have no CRF 5, 1.A.4.c or 4.B/4.C detail, so they cannot be put on this boundary.'
    }`,
    source: 'EEA GHG inventory and Eurostat env_air_gge (history); pathway screening of 24 Nov 2026 (benchmarks)',
    sourceUrl: 'https://doi.org/10.2908/ENV_AIR_GGE',
    group: 'system',
    provisional: false,
    isShare: false,
    system: DECK_KEY[k],
    systemBasis: 'deck',
    locations: [
      {
        board: 'Industry report 2026, chapter 1 (sector deck)',
        figure: 'Sectors_new_boundaries',
        system: DECK_KEY[k],
        layer: 'goal',
        node: `${name}: system emissions`,
      },
    ],
    series,
    benchmarks,
    projections,
    scenarioPoints,
  };
}

// Benchmarks are kept in year order, defaults first within a year: the
// workbook's chain (first selected per year) reads them in this order.
const KIND_ORDER: Record<Benchmark['kind'], number> = { 'policy-target': 0, 'report-benchmark': 1, 'scenario-median': 2, 'advice-scenario': 3, 'scenario-pathway': 4, 'industry-estimate': 5, point: 6 };
function sortBenchmarks(d: DbIndicator) {
  d.benchmarks.sort((a, b) => a.year - b.year || Number(b.defaultOn) - Number(a.defaultOn) || KIND_ORDER[a.kind] - KIND_ORDER[b.kind]);
}

// ── 4. Scenario coverage (level of disaggregation) ──────────────────────────
const ROLE_MEANING: Record<string, string> = {
  NET: 'EU net GHG incl. LULUCF (Emissions|Kyoto Gases)',
  IND_E: 'Industry energy CO₂',
  IND_P: 'Industrial process CO₂',
  FE: 'EU final energy',
  LAND_CO2: 'EU land-use CO₂ (land sink)',
  BIO: 'EU primary bioenergy',
  H2: 'EU hydrogen production',
  CAP: 'EU CO₂ captured',
  WBIO: 'World primary bioenergy',
  WCCS: 'World CO₂ storage',
};

async function scenarioCoverage(g1: Set<number>, g2: Set<number>) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(path.join(ROOT, 'EU_pathway_screening_three_sets.xlsx'));
  const ws = wb.getWorksheet('Raw');
  if (!ws) throw new Error('EU_pathway_screening_three_sets.xlsx has no sheet Raw — refusing to report an empty coverage table.');
  const byRole = new Map<string, Set<number>>();
  ws.eachRow((row, r) => {
    if (r === 1) return;
    const id = Number(row.getCell(2).value);
    const role = String(row.getCell(3).value);
    const year = Number(row.getCell(4).value);
    if (!Number.isFinite(id) || year < 2030) return;
    if (!byRole.has(role)) byRole.set(role, new Set());
    byRole.get(role)!.add(id);
  });
  if (!byRole.size) throw new Error('Sheet Raw read but no rows found — check the workbook layout.');
  const rows = Object.keys(ROLE_MEANING).map((role) => {
    const ids = byRole.get(role) ?? new Set<number>();
    return { role, meaning: ROLE_MEANING[role], g1: [...g1].filter((i) => ids.has(i)).length, g2: [...g2].filter((i) => ids.has(i)).length };
  });
  return {
    nG1: g1.size,
    nG2: g2.size,
    rows,
    note:
      'Count of set members with at least one value for 2030 or later on sheet Raw of EU_pathway_screening_three_sets.xlsx (the variables the screening pulled). The seven system series come from the full model output of each pathway (components.json, nonremind.json) and are reported by every member except where the deck says otherwise. Pathways added outside the screening database (EC 2040 IA, CETO 2024, POTEnCIA CETO 2025, POLIZERO, Agora) are not on sheet Raw and count as not reporting here.',
  };
}

// ── 5. Assemble, check, write ───────────────────────────────────────────────
async function main() {
  const sysOrder = ['supply', 'industry', 'buildings', 'mobility', 'agrifood', 'ecosystems', 'removals', 'cross-cutting', 'adaptation'];
  const catalogue = POLICY_GAP_SEED_INDICATORS.map(fromCatalogue)
    .map((d, i) => ({ d, i }))
    .sort((x, y) => sysOrder.indexOf(x.d.system) - sysOrder.indexOf(y.d.system) || x.i - y.i)
    .map((x) => x.d);
  const systems = Object.keys(SYS.names).map(systemIndicator);
  const indicators = [...systems, ...catalogue];
  indicators.forEach(sortBenchmarks);

  const ids = new Set<string>();
  for (const d of indicators) {
    if (ids.has(d.id)) throw new Error(`Duplicate indicator id ${d.id}`);
    ids.add(d.id);
    for (const l of d.locations) if (!l.system) throw new Error(`Location without system on ${d.id}`);
  }
  for (const d of indicators) if (d.duplicateOf && !ids.has(d.duplicateOf)) d.duplicateOf = undefined;
  if (reportSkipped.length) console.warn(`Report benchmarks NOT attached (stored and extracted series do not match on a single scale factor): ${reportSkipped.join(', ')}`);
  const unmapped = [...new Set(RB.benchmarks.map((b) => b.id))].filter((id) => !ids.has(id));
  if (unmapped.length) throw new Error(`report-benchmarks.json names unknown indicators: ${unmapped.join(', ')}`);
  console.log('Scale factors:', JSON.stringify(Object.fromEntries(factors)));
  const empty = indicators.filter((d) => !d.series.length && d.id !== 'system-removals');
  if (empty.length) console.warn(`Indicators without a series (kept, flagged in the UI): ${empty.map((d) => d.id).join(', ')}`);

  // Parity with the deck: the default settings must reproduce stats.json _score.
  for (const k of ['supply', 'industry', 'buildings', 'mobility', 'agri', 'eco']) {
    const d = indicators.find((x) => x.id === `system-${k}`)!;
    const h = historicRate(d.series, 2005, 2024, 'endpoints', false)!;
    const req = requiredChanges(d.series, d.benchmarks.filter((b) => b.defaultOn), h, 'down', false, 'chained');
    const sc = SYS.score[k] as Record<string, { cat: number }>;
    for (const r of req) {
      const want = sc[String(r.benchmark.year)].cat;
      if (r.category !== want) throw new Error(`Parity failure ${k} ${r.benchmark.year}: module ${r.category}, deck ${want}`);
    }
  }

  const g1 = new Set<number>(), g2 = new Set<number>();
  for (const k of Object.keys(SYS.points)) for (const y of ['2030', '2040', '2050']) {
    SYS.points[k].g1[y].forEach((p) => g1.add(p.id));
    SYS.points[k].g2[y].forEach((p) => g2.add(p.id));
  }
  const file: IndicatorDatabaseFile = {
    version: VERSION,
    built: new Date().toISOString().slice(0, 10),
    caveat: CAVEAT,
    sets: { g1: `${SET_LABEL.g1} (${g1.size} pathways)`, g2: `${SET_LABEL.g2} (${g2.size} pathways)` },
    indicators,
    scenarioCoverage: await scenarioCoverage(g1, g2),
  };
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, 'indicators.json'), JSON.stringify(file));
  const xlsxPath = path.join(OUT_DIR, `Indicator_database_${VERSION}.xlsx`);
  await writeWorkbook(file, xlsxPath);
  // Finish the workbook in Python (openpyxl): derivations, links, charts. Fails loudly.
  execFileSync('python3', [path.join(__dirname, 'finish_xlsx.py'), xlsxPath, path.join(__dirname, 'inputs/ESABCC_IndicatorCombined_202607.xlsx')], { stdio: 'inherit' });
  // The workbook computes from the linked derivation values (full precision,
  // within 0.5 % of the stored series), so its parity cases use them too.
  const linkedPath = `${xlsxPath}.linked.json`;
  const linked = JSON.parse(fs.readFileSync(linkedPath, 'utf8')) as Record<string, Record<string, number>>;
  fs.unlinkSync(linkedPath);
  const xfile: IndicatorDatabaseFile = {
    ...file,
    indicators: file.indicators.map((d) => (linked[d.id]
      ? { ...d, series: d.series.map((p) => (linked[d.id][String(p.year)] !== undefined ? { ...p, value: linked[d.id][String(p.year)] } : p)) }
      : d)),
  };
  fs.writeFileSync(path.join(__dirname, 'parity_cases.json'), JSON.stringify(calculatorCases(xfile), null, 1));
  const xd = dashboardCases(xfile, Math.max(2030, Math.max(...indicators.flatMap((d) => d.series.map((p) => p.year))) + 3));
  fs.writeFileSync(path.join(__dirname, 'dashboard_cases.json'), JSON.stringify(xd));
  // How often does the workbook's score differ from the module's (default settings)?
  const md = dashboardCases(file, Math.max(2030, Math.max(...indicators.flatMap((d) => d.series.map((p) => p.year))) + 3))[0].rows;
  const flips: string[] = [];
  xd[0].rows.forEach((r, i) => r.years.forEach((y, j) => {
    if (y.category !== md[i].years[j].category) flips.push(`${r.id} ${y.year}: module ${md[i].years[j].category}, workbook ${y.category}`);
  }));
  console.log(`Scores that differ between module and workbook at default settings (linked derivation values): ${flips.length ? flips.join('; ') : 'none'}`);
  const nb = indicators.filter((d) => d.benchmarks.length).length;
  console.log(`Wrote ${indicators.length} indicators (${nb} with benchmarks, ${indicators.filter((d) => d.projections.length).length} with WEM/WAM, ${indicators.filter((d) => d.locations.length).length} placed in a framework) to ${path.relative(ROOT, OUT_DIR)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
