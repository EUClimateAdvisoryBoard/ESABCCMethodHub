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
import type { Derivation } from './derive';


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
  | 'scenario-pathway'
  | 'point';

export const KIND_LABEL: Record<BenchmarkKind, string> = {
  'policy-target': 'Policy target (law or strategy)',
  'report-benchmark': 'Benchmark from the ESABCC 2024 report',
  'advice-scenario': 'ESABCC 2040 advice scenario',
  'industry-estimate': 'Industry estimate',
  'scenario-median': 'Median of a pathway set',
  'scenario-pathway': 'Single pathway',
  point: 'Benchmark point (any other source)',
};

/** The three groups in which the page shows benchmarks. */
export type BenchmarkCategory = 'point' | 'policy' | 'scenario';
export const CATEGORY_LABEL: Record<BenchmarkCategory, string> = {
  point: 'Benchmark points',
  policy: 'Policy targets',
  scenario: 'Scenario data',
};
export const CATEGORY_OF: Record<BenchmarkKind, BenchmarkCategory> = {
  point: 'point',
  'report-benchmark': 'point',
  'industry-estimate': 'point',
  'policy-target': 'policy',
  'advice-scenario': 'scenario',
  'scenario-median': 'scenario',
  'scenario-pathway': 'scenario',
};

/** Set on records that come from a change by the team (see submissions.ts), not from the build. */
export interface TeamMark {
  submissionId: string;
  by: string;
  /** Date saved, YYYY-MM-DD. */
  at: string;
}

/** Someone compared the data with the source and ticked the indicator as validated. It lapses when the data change. */
export interface ValidationMark {
  by: string;
  /** YYYY-MM-DD */
  at: string;
}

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
  team?: TeamMark;
  /** Set when an edit changed the record. */
  edited?: TeamMark;
}

export interface Projection {
  id: 'WEM' | 'WAM';
  label: string;
  points: { year: number; value: number }[];
  source: string;
  note: string;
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
  team?: TeamMark;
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
  /** 'framework' = placed on a framework chip; 'category' = assigned from its data category. */
  systemBasis: 'framework' | 'category' | 'deck';
  locations: FrameworkLocation[];
  series: SeriesPoint[];
  benchmarks: Benchmark[];
  projections: Projection[];
  scenarioPoints: ScenarioPoint[];
  duplicateOf?: string;
  /** How the yearly values were calculated from raw data, when the author entered raw data. */
  derivation?: Derivation;
  /** Present while the data are the ones that were validated. */
  validation?: ValidationMark;
  /** The project database the indicator was created in. Without it, it belongs to the general database. */
  home?: string;
  team?: TeamMark;
  /** Set when an edit changed the record. */
  edited?: TeamMark;
}

export interface ScenarioCoverageRow {
  role: string;
  meaning: string;
  g1: number;
  g2: number;
}

/** A project database: a selection of general indicators plus those created in it. */
export interface ProjectDatabase {
  id: string;
  name: string;
  /** Indicators taken over from the general database. They stay one and the same record. */
  linked: string[];
}

export interface IndicatorDatabaseFile {
  version: string;
  built: string;
  caveat: string;
  sets: { g1: string; g2: string };
  indicators: DbIndicator[];
  /** Added by the overlay of the team's changes (submissions.ts), not by the build. */
  projects?: ProjectDatabase[];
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
  team: 'Added by the team (from the page)',
};
