/**
 * M · 57 — Indicator Database: record types.
 * ------------------------------------------
 * One `DbIndicator` per indicator, written by `scripts/indicator-database/build.ts`
 * to `public/data/indicator-database/indicators.json` and read at runtime by
 * the page (the file sits behind the site-auth middleware because the system
 * indicators carry pathway values from the embargoed Scenario Compass data).
 *
 * AI-compiled — pending Secretariat verification.
 */

/** The six mitigation systems of the industry report, plus the groups that sit outside them. */
export type SystemId =
  | 'supply'
  | 'industry'
  | 'buildings'
  | 'mobility'
  | 'agrifood'
  | 'ecosystems'
  | 'removals'
  | 'cross-cutting'
  | 'adaptation';

export interface SystemMeta {
  id: SystemId;
  name: string;
  /** True for the six mitigation systems the progress overview draws. */
  core: boolean;
  /** Chart colour. Taken from the sector-framework accents where one exists. */
  colour: string;
}

/**
 * Order and names follow the sector deck "Sectors_new_boundaries" (industry
 * report, chapter 1). The 2024 report's frameworks use CRF sectors with
 * slightly different boundaries (e.g. "Buildings" there, "Built environment"
 * here); the framework location of each indicator states which figure it
 * comes from.
 */
export const SYSTEMS: SystemMeta[] = [
  { id: 'supply', name: 'Energy supply', core: true, colour: '#2F6E5B' },
  { id: 'industry', name: 'Industry', core: true, colour: '#B83230' },
  { id: 'buildings', name: 'Built environment', core: true, colour: '#00928F' },
  { id: 'mobility', name: 'Mobility', core: true, colour: '#6667AB' },
  { id: 'agrifood', name: 'Agri-food', core: true, colour: '#6E8B1F' },
  { id: 'ecosystems', name: 'Ecosystems', core: true, colour: '#007B6C' },
  { id: 'removals', name: 'Removals', core: false, colour: '#3D5265' },
  { id: 'cross-cutting', name: 'Cross-cutting', core: false, colour: '#004B7F' },
  { id: 'adaptation', name: 'Adaptation', core: false, colour: '#478EA5' },
];

export const SYSTEM_BY_ID: Record<SystemId, SystemMeta> = Object.fromEntries(
  SYSTEMS.map((s) => [s.id, s]),
) as Record<SystemId, SystemMeta>;

export type FrameworkLayer = 'goal' | 'outcome' | 'lever' | 'enabling';

/** Where an indicator sits in an assessment framework (one per chip it appears on). */
export interface FrameworkLocation {
  /** Which board: the report-faithful one, the beta board or Advanced v1. */
  board: string;
  /** Report figure of the sector framework, e.g. "Figure 12". */
  figure: string;
  system: SystemId;
  layer: FrameworkLayer;
  /** Text of the goal / outcome / lever / enabling-condition card. */
  node: string;
  /** Chip code and label on the card, e.g. "E3 · Electricity grid GHG emission intensity". */
  chip?: string;
}

export type BenchmarkKind =
  | 'policy-target'
  | 'report-benchmark'
  | 'advice-scenario'
  | 'industry-estimate'
  | 'scenario-median'
  | 'scenario-pathway';

export const KIND_LABEL: Record<BenchmarkKind, string> = {
  'policy-target': 'Policy target',
  'report-benchmark': '2024 report benchmark',
  'advice-scenario': 'ESABCC 2040 advice scenarios',
  'industry-estimate': 'Industry estimate',
  'scenario-median': 'Pathway-set median',
  'scenario-pathway': 'Single pathway',
};

export interface Benchmark {
  /** Stable id, unique within the indicator. */
  id: string;
  year: number;
  value: number;
  /** Range across the set (scenario medians only). */
  low?: number;
  high?: number;
  /** Number of pathways behind a median. */
  n?: number;
  kind: BenchmarkKind;
  /** Short label for chips and table headers. */
  label: string;
  /** One or two sentences: what the benchmark is and how it was derived. */
  description: string;
  source: string;
  sourceUrl?: string;
  /** Selected when the indicator is first opened. */
  defaultOn: boolean;
  /** Set on benchmarks that come from the team workbook (second source). */
  origin?: 'team' | 'team-upload';
  /** Initials of the team member who added it. */
  addedBy?: string;
}

export interface Projection {
  id: 'WEM' | 'WAM';
  label: string;
  points: { year: number; value: number }[];
  source: string;
  note: string;
  /** Set on projections from the team workbook (second source). */
  origin?: 'team' | 'team-upload';
}

export interface ScenarioPoint {
  set: 'g1' | 'g2';
  year: number;
  id: number;
  name: string;
  value: number;
  /** Passes the 85–90 % set only with the 10 % tolerance. */
  flag: boolean;
}

export interface SeriesPoint {
  year: number;
  value: number;
  /** 'after-report' = added after the 2024 report; 'estimated' = interpolated. */
  flag?: 'after-report' | 'estimated';
}

export interface DbIndicator {
  id: string;
  code?: string;
  name: string;
  unit: string;
  /** 'down' = lower is better. */
  direction: 'up' | 'down';
  description: string;
  storyline?: string;
  source: string;
  sourceUrl: string;
  /** Catalogue the record comes from (see GROUP_LABEL). */
  group: string;
  /** Provisional series (beta indicators). */
  provisional: boolean;
  /** Unit is a percentage, so changes are also shown in percentage points. */
  isShare: boolean;
  system: SystemId;
  /** 'framework' = placed on a framework chip; 'category' = assigned from its data category; 'team' = chosen in the team workbook. */
  systemBasis: 'framework' | 'category' | 'deck' | 'team';
  locations: FrameworkLocation[];
  series: SeriesPoint[];
  benchmarks: Benchmark[];
  projections: Projection[];
  scenarioPoints: ScenarioPoint[];
  duplicateOf?: string;
  /**
   * Second source. Absent = curated build. 'team' = committed team workbook
   * (merged at build time); 'team-upload' = a workbook loaded in this browser.
   */
  origin?: 'team' | 'team-upload';
  addedBy?: string;
  addedOn?: string;
  /** File the team rows came from. */
  teamFile?: string;
}

export interface ScenarioCoverageRow {
  role: string;
  meaning: string;
  g1: number;
  g2: number;
}

export interface IndicatorDatabaseFile {
  version: string;
  built: string;
  caveat: string;
  sets: { g1: string; g2: string };
  indicators: DbIndicator[];
  scenarioCoverage: { nG1: number; nG2: number; rows: ScenarioCoverageRow[]; note: string };
}

export const GROUP_LABEL: Record<string, string> = {
  system: 'System emissions (new boundaries)',
  esabcc: 'ESABCC 2024 report indicators',
  additional: 'Additional indicators (ECNO, BPIE)',
  beta: 'Beta indicators (provisional)',
  'beta-adaptation': 'Beta adaptation indicators (provisional)',
  advanced: 'Advanced indicators',
  'advanced-adaptation': 'Advanced adaptation indicators',
  team: 'Team-added indicators (team workbook)',
  'team-upload': 'Loaded from your Excel (this browser only)',
};
