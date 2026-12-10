/**
 * M · 57 — Indicator Database: the team workbook (second source).
 * ----------------------------------------------------------------
 * The database has two sources:
 *
 *   1. the curated build (scripts/indicator-database/build.ts — Policy Gap
 *      seed indicators, framework boards, deck export, report benchmarks);
 *   2. the team workbook "Indicator database — team input", a plain Excel
 *      file the Secretariat fills in by hand: new indicators with their time
 *      series, extra benchmarks (also for curated indicators) and WEM/WAM.
 *
 * The same parser reads the team workbook in two places, so a row means the
 * same thing in both:
 *   • in the browser, when a user loads their copy ("Add indicators from
 *     Excel") — the rows stay in that browser and are never uploaded;
 *   • in the build, which merges the committed copy
 *     (scripts/indicator-database/team/Indicator_database_team.xlsx) into the
 *     published database and fails on any error.
 *
 * Errors are loud and per row (sheet, row number, column): a row that cannot
 * be read is reported, never silently dropped. Rows whose ID starts with
 * "example" are the template's worked examples and are skipped.
 *
 * Only `import type` from exceljs here, so the module adds nothing to the
 * page bundle; the page loads exceljs on demand when a file is chosen.
 */
import type ExcelJS from 'exceljs';
import {
  KIND_LABEL, SYSTEMS,
  type Benchmark, type BenchmarkKind, type DbIndicator, type FrameworkLayer, type IndicatorDatabaseFile,
  type Projection, type SystemId,
} from './types';

// ── sheet specification (shared with the template writer) ─────────────────

export interface ColumnSpec {
  key: string;
  header: string;
  required: boolean;
  width: number;
  /** Shown as the cell note on the header and on sheet "Read me". */
  help: string;
  /** Name of the list on sheet "Lists" that validates the column. */
  list?: keyof typeof LISTS;
}

export const TEAM_ID_PREFIX = 'team-';

export const LISTS = {
  systems: SYSTEMS.map((s) => s.name),
  directions: ['Lower is better', 'Higher is better'],
  layers: ['goal', 'outcome', 'lever', 'enabling'],
  kinds: Object.values(KIND_LABEL),
  yesno: ['yes', 'no'],
  scenarios: ['WEM', 'WAM'],
};

export const TEAM_SHEETS: Record<'indicators' | 'series' | 'benchmarks' | 'projections', { name: string; intro: string; columns: ColumnSpec[] }> = {
  indicators: {
    name: 'Indicators',
    intro: 'One row per new indicator. The ID must start with "team-" and may use lower-case letters, digits and hyphens only.',
    columns: [
      { key: 'id', header: 'ID', required: true, width: 26, help: 'Unique, starts with "team-", e.g. team-heat-network-share. Never change it once others use it.' },
      { key: 'name', header: 'Name', required: true, width: 44, help: 'Short name as it should appear in tables.' },
      { key: 'system', header: 'System', required: true, width: 18, help: 'Pick from the list.', list: 'systems' },
      { key: 'unit', header: 'Unit', required: true, width: 14, help: 'e.g. Mt CO2e, %, TWh. A unit containing % is read in percentage points.' },
      { key: 'direction', header: 'Direction', required: true, width: 17, help: 'Is a lower or a higher value progress?', list: 'directions' },
      { key: 'description', header: 'Description', required: true, width: 50, help: 'What the indicator measures, in one or two sentences.' },
      { key: 'source', header: 'Source', required: true, width: 36, help: 'Dataset and table, e.g. Eurostat nrg_bal_c.' },
      { key: 'sourceUrl', header: 'Source URL', required: false, width: 30, help: 'Link to the dataset.' },
      { key: 'code', header: 'Code', required: false, width: 9, help: 'Optional short code, e.g. B9.' },
      { key: 'layer', header: 'Framework layer', required: false, width: 15, help: 'Where it sits in the assessment framework.', list: 'layers' },
      { key: 'node', header: 'Framework node', required: false, width: 30, help: 'Text of the outcome / lever card it belongs to.' },
      { key: 'addedBy', header: 'Added by', required: true, width: 12, help: 'Your initials, so questions reach you.' },
      { key: 'addedOn', header: 'Date added', required: false, width: 12, help: 'YYYY-MM-DD.' },
      { key: 'notes', header: 'Notes', required: false, width: 30, help: 'Anything a reviewer should know.' },
    ],
  },
  series: {
    name: 'Time series',
    intro: 'One row per indicator and year, for indicators on sheet Indicators. Curated indicators keep their own series.',
    columns: [
      { key: 'id', header: 'ID', required: true, width: 26, help: 'ID from sheet Indicators.' },
      { key: 'year', header: 'Year', required: true, width: 8, help: 'Four-digit year.' },
      { key: 'value', header: 'Value', required: true, width: 12, help: 'Number in the unit of the indicator (percentages as 0–100).' },
      { key: 'estimated', header: 'Estimated?', required: false, width: 11, help: 'yes if interpolated or estimated.', list: 'yesno' },
    ],
  },
  benchmarks: {
    name: 'Benchmarks',
    intro: 'One row per benchmark. The ID may be a team indicator or any curated indicator (its ID is shown on the module page and on sheet Indicators of the main workbook).',
    columns: [
      { key: 'id', header: 'ID', required: true, width: 26, help: 'Indicator ID (team or curated).' },
      { key: 'year', header: 'Year', required: true, width: 8, help: 'Usually 2030, 2040 or 2050.' },
      { key: 'value', header: 'Value', required: true, width: 12, help: 'In the unit of the indicator.' },
      { key: 'low', header: 'Low', required: false, width: 9, help: 'Lower end of a range, if any.' },
      { key: 'high', header: 'High', required: false, width: 9, help: 'Upper end of a range, if any.' },
      { key: 'kind', header: 'Kind', required: true, width: 26, help: 'Pick from the list.', list: 'kinds' },
      { key: 'label', header: 'Label', required: true, width: 28, help: 'Short label, e.g. "RED III target".' },
      { key: 'description', header: 'Description', required: true, width: 44, help: 'What the benchmark is and how it was derived.' },
      { key: 'source', header: 'Source', required: true, width: 36, help: 'Document with a locator (article, page, table).' },
      { key: 'sourceUrl', header: 'Source URL', required: false, width: 30, help: 'Link to the document.' },
      { key: 'defaultOn', header: 'Use by default?', required: false, width: 14, help: 'yes = selected when the indicator opens (default no).', list: 'yesno' },
      { key: 'addedBy', header: 'Added by', required: true, width: 12, help: 'Your initials.' },
    ],
  },
  projections: {
    name: 'Projections',
    intro: 'WEM/WAM projections, one row per indicator, scenario and year.',
    columns: [
      { key: 'id', header: 'ID', required: true, width: 26, help: 'Indicator ID (team or curated).' },
      { key: 'scenario', header: 'Scenario', required: true, width: 10, help: 'WEM or WAM.', list: 'scenarios' },
      { key: 'year', header: 'Year', required: true, width: 8, help: 'Four-digit year.' },
      { key: 'value', header: 'Value', required: true, width: 12, help: 'In the unit of the indicator.' },
      { key: 'source', header: 'Source', required: true, width: 36, help: 'e.g. Member States GHG projections 2025.' },
      { key: 'note', header: 'Note', required: false, width: 30, help: 'Harmonisation, coverage, etc.' },
    ],
  },
};

// ── reading ────────────────────────────────────────────────────────────────

export type Cell = string | number | null;
export interface TeamRow { row: number; cells: Record<string, Cell> }
export type TeamRows = Record<keyof typeof TEAM_SHEETS, TeamRow[]> & { missingSheets: string[] };

/** Flatten an exceljs cell value (hyperlink, formula result, rich text, date) to text or a number. */
export function cellValue(v: ExcelJS.CellValue): Cell {
  if (v === null || v === undefined) return null;
  if (typeof v === 'number') return v;
  if (typeof v === 'string') return v.trim() === '' ? null : v.trim();
  if (typeof v === 'boolean') return v ? 'yes' : 'no';
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === 'object') {
    const o = v as unknown as Record<string, unknown>;
    if ('result' in o) return cellValue(o.result as ExcelJS.CellValue);
    if ('text' in o && typeof o.text === 'string') return cellValue(o.text);
    if ('hyperlink' in o && typeof o.hyperlink === 'string') return o.hyperlink;
    if (Array.isArray(o.richText)) return cellValue((o.richText as { text: string }[]).map((r) => r.text).join(''));
    if ('error' in o) return `#ERROR ${String(o.error)}`;
  }
  return String(v);
}

/**
 * Load a workbook from bytes, turning exceljs's internal failures into a
 * message a team member can act on.
 */
export async function loadTeamWorkbook(Excel: typeof ExcelJS, data: ArrayBuffer): Promise<ExcelJS.Workbook> {
  const wb = new Excel.Workbook();
  try {
    await wb.xlsx.load(data);
  } catch (e) {
    const m = (e as Error).message ?? String(e);
    if (/comments/i.test(m)) {
      throw new Error('The file contains cell notes or comments, which the reader cannot open. In Excel: Review → Notes/Comments → Delete all, save, and try again.');
    }
    throw new Error(`The file could not be read as an .xlsx workbook (${m}). Save it as "Excel Workbook (.xlsx)" and try again.`);
  }
  return wb;
}

/** Read the four input sheets by header name (column order and extra columns do not matter). */
export function readTeamWorkbook(wb: ExcelJS.Workbook): TeamRows {
  const out = { indicators: [], series: [], benchmarks: [], projections: [], missingSheets: [] } as TeamRows;
  for (const [key, spec] of Object.entries(TEAM_SHEETS) as [keyof typeof TEAM_SHEETS, (typeof TEAM_SHEETS)['indicators']][]) {
    const ws = wb.getWorksheet(spec.name);
    if (!ws) {
      out.missingSheets.push(spec.name);
      continue;
    }
    // Header row: the first row whose first cell reads "ID".
    let headerRow = 0;
    for (let r = 1; r <= Math.min(10, ws.rowCount); r++) {
      if (String(cellValue(ws.getRow(r).getCell(1).value) ?? '').replace(/\s*\*$/, '').trim().toLowerCase() === 'id') { headerRow = r; break; }
    }
    if (!headerRow) {
      out.missingSheets.push(`${spec.name} (no header row starting with "ID")`);
      continue;
    }
    const colOf = new Map<string, number>();
    ws.getRow(headerRow).eachCell((c, col) => {
      const h = String(cellValue(c.value) ?? '').replace(/\s*\*$/, '').trim().toLowerCase();
      const s = spec.columns.find((x) => x.header.toLowerCase() === h);
      if (s) colOf.set(s.key, col);
    });
    for (let r = headerRow + 1; r <= ws.rowCount; r++) {
      const row = ws.getRow(r);
      const cells: Record<string, Cell> = {};
      let any = false;
      for (const s of spec.columns) {
        const col = colOf.get(s.key);
        const v = col ? cellValue(row.getCell(col).value) : null;
        cells[s.key] = v;
        if (v !== null) any = true;
      }
      if (any) out[key].push({ row: r, cells });
    }
  }
  return out;
}

// ── validation and conversion ──────────────────────────────────────────────

export interface TeamIssue { sheet: string; row: number; message: string }

export interface TeamParse {
  /** Label of the file the rows came from (file name or repository path). */
  label: string;
  indicators: DbIndicator[];
  /** Benchmarks to add to curated indicators, by indicator id. */
  benchmarkAdds: Map<string, Benchmark[]>;
  projectionAdds: Map<string, Projection[]>;
  errors: TeamIssue[];
  skippedExamples: number;
  rowsRead: number;
}

const ID_RE = /^[a-z0-9][a-z0-9-]*$/;
const KIND_BY_LABEL = new Map<string, BenchmarkKind>(
  (Object.entries(KIND_LABEL) as [BenchmarkKind, string][]).flatMap(([k, l]) => [[l.toLowerCase(), k], [k, k]]),
);
const SYSTEM_BY_TEXT = new Map<string, SystemId>(SYSTEMS.flatMap((s) => [[s.name.toLowerCase(), s.id], [s.id, s.id]]));

function slug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'benchmark';
}

/**
 * Turn the sheet rows into indicators and additions. `curated` is the set of
 * indicators of the first source; a team row may add benchmarks and
 * projections to them but never replace their series or metadata.
 */
export function parseTeam(rows: TeamRows, curated: Map<string, DbIndicator>, label: string, origin: 'team' | 'team-upload'): TeamParse {
  const errors: TeamIssue[] = rows.missingSheets.map((s) => ({ sheet: s, row: 0, message: 'Sheet missing — use the team input template.' }));
  let skippedExamples = 0;
  const isExample = (r: TeamRow) => String(r.cells.id ?? '').toLowerCase().startsWith('example');
  const live = <T extends TeamRow>(list: T[]) => list.filter((r) => (isExample(r) ? (skippedExamples++, false) : true));

  const text = (r: TeamRow, sheet: string, key: string, required: boolean): string | undefined => {
    const v = r.cells[key];
    if (v === null || v === undefined) {
      if (required) errors.push({ sheet, row: r.row, message: `${headerOf(sheet, key)} is empty.` });
      return undefined;
    }
    return String(v).trim();
  };
  const num = (r: TeamRow, sheet: string, key: string, required: boolean): number | undefined => {
    const v = r.cells[key];
    if (v === null || v === undefined) {
      if (required) errors.push({ sheet, row: r.row, message: `${headerOf(sheet, key)} is empty.` });
      return undefined;
    }
    const n = typeof v === 'number' ? v : Number(String(v).replace(',', '.').replace(/\s/g, ''));
    if (!Number.isFinite(n)) {
      errors.push({ sheet, row: r.row, message: `${headerOf(sheet, key)} "${v}" is not a number.` });
      return undefined;
    }
    return n;
  };
  const year = (r: TeamRow, sheet: string): number | undefined => {
    const y = num(r, sheet, 'year', true);
    if (y === undefined) return undefined;
    if (!Number.isInteger(y) || y < 1950 || y > 2100) {
      errors.push({ sheet, row: r.row, message: `Year ${y} is not a four-digit year between 1950 and 2100.` });
      return undefined;
    }
    return y;
  };
  const yes = (v: Cell) => ['yes', 'y', 'true', '1', 'x'].includes(String(v ?? '').trim().toLowerCase());

  // Indicators.
  const sI = TEAM_SHEETS.indicators.name;
  const team = new Map<string, DbIndicator>();
  for (const r of live(rows.indicators)) {
    const id = text(r, sI, 'id', true);
    if (!id) continue;
    if (!ID_RE.test(id) || !id.startsWith(TEAM_ID_PREFIX)) {
      errors.push({ sheet: sI, row: r.row, message: `ID "${id}" must start with "${TEAM_ID_PREFIX}" and use lower-case letters, digits and hyphens only.` });
      continue;
    }
    if (team.has(id) || curated.has(id)) {
      errors.push({ sheet: sI, row: r.row, message: `ID "${id}" is used twice.` });
      continue;
    }
    const sysText = text(r, sI, 'system', true);
    const system = sysText ? SYSTEM_BY_TEXT.get(sysText.toLowerCase()) : undefined;
    if (sysText && !system) errors.push({ sheet: sI, row: r.row, message: `System "${sysText}" is not one of: ${LISTS.systems.join(', ')}.` });
    const dirText = (text(r, sI, 'direction', true) ?? '').toLowerCase();
    const direction = /lower|down|decrease/.test(dirText) ? 'down' : /higher|up|increase/.test(dirText) ? 'up' : undefined;
    if (dirText && !direction) errors.push({ sheet: sI, row: r.row, message: `Direction "${dirText}" must be "Lower is better" or "Higher is better".` });
    const layerText = text(r, sI, 'layer', false)?.toLowerCase();
    if (layerText && !LISTS.layers.includes(layerText)) errors.push({ sheet: sI, row: r.row, message: `Framework layer "${layerText}" must be one of: ${LISTS.layers.join(', ')}.` });
    const name = text(r, sI, 'name', true);
    const unit = text(r, sI, 'unit', true);
    const description = text(r, sI, 'description', true);
    const source = text(r, sI, 'source', true);
    const addedBy = text(r, sI, 'addedBy', true);
    if (!system || !direction || !name || !unit || !description || !source || !addedBy) continue;
    const node = text(r, sI, 'node', false);
    team.set(id, {
      id,
      code: text(r, sI, 'code', false),
      name,
      unit,
      direction,
      description,
      storyline: text(r, sI, 'notes', false),
      source,
      sourceUrl: text(r, sI, 'sourceUrl', false) ?? '',
      group: origin,
      provisional: false,
      isShare: unit.includes('%'),
      system,
      systemBasis: 'team',
      locations: layerText && node
        ? [{ board: 'Team workbook', figure: '—', system, layer: layerText as FrameworkLayer, node }]
        : [],
      series: [],
      benchmarks: [],
      projections: [],
      scenarioPoints: [],
      origin,
      addedBy,
      addedOn: text(r, sI, 'addedOn', false),
      teamFile: label,
    });
  }

  // Time series — team indicators only.
  const sS = TEAM_SHEETS.series.name;
  for (const r of live(rows.series)) {
    const id = text(r, sS, 'id', true);
    if (!id) continue;
    const d = team.get(id);
    if (!d) {
      errors.push({ sheet: sS, row: r.row, message: curated.has(id)
        ? `"${id}" is a curated indicator; its series comes from the curated source and cannot be changed here.`
        : `ID "${id}" is not on sheet Indicators (or its row there has an error).` });
      continue;
    }
    const y = year(r, sS);
    const v = num(r, sS, 'value', true);
    if (y === undefined || v === undefined) continue;
    if (d.series.some((p) => p.year === y)) {
      errors.push({ sheet: sS, row: r.row, message: `${id} has two values for ${y}.` });
      continue;
    }
    d.series.push({ year: y, value: v, ...(yes(r.cells.estimated) ? { flag: 'estimated' as const } : {}) });
  }
  for (const d of team.values()) d.series.sort((a, b) => a.year - b.year);

  // Benchmarks — team or curated indicators.
  const sB = TEAM_SHEETS.benchmarks.name;
  const benchmarkAdds = new Map<string, Benchmark[]>();
  for (const r of live(rows.benchmarks)) {
    const id = text(r, sB, 'id', true);
    if (!id) continue;
    const target = team.get(id) ?? curated.get(id);
    if (!target) {
      errors.push({ sheet: sB, row: r.row, message: `ID "${id}" is neither on sheet Indicators nor a curated indicator.` });
      continue;
    }
    const y = year(r, sB);
    const v = num(r, sB, 'value', true);
    const low = num(r, sB, 'low', false);
    const high = num(r, sB, 'high', false);
    const kindText = text(r, sB, 'kind', true);
    const kind = kindText ? KIND_BY_LABEL.get(kindText.toLowerCase()) : undefined;
    if (kindText && !kind) errors.push({ sheet: sB, row: r.row, message: `Kind "${kindText}" must be one of: ${LISTS.kinds.join(', ')}.` });
    const blabel = text(r, sB, 'label', true);
    const description = text(r, sB, 'description', true);
    const source = text(r, sB, 'source', true);
    const addedBy = text(r, sB, 'addedBy', true);
    if (y === undefined || v === undefined || !kind || !blabel || !description || !source || !addedBy) continue;
    if (low !== undefined && high !== undefined && low > high) {
      errors.push({ sheet: sB, row: r.row, message: `Low ${low} is above High ${high}.` });
      continue;
    }
    const list = team.has(id) ? team.get(id)!.benchmarks : (benchmarkAdds.get(id) ?? benchmarkAdds.set(id, []).get(id)!);
    const taken = new Set([...target.benchmarks, ...list].map((b) => b.id));
    let bid = `team-${y}-${slug(blabel)}`;
    for (let k = 2; taken.has(bid); k++) bid = `team-${y}-${slug(blabel)}-${k}`;
    list.push({
      id: bid, year: y, value: v,
      ...(low !== undefined ? { low } : {}), ...(high !== undefined ? { high } : {}),
      kind, label: blabel, description, source,
      ...(text(r, sB, 'sourceUrl', false) ? { sourceUrl: text(r, sB, 'sourceUrl', false) } : {}),
      defaultOn: yes(r.cells.defaultOn),
      addedBy,
      origin,
    });
  }

  // Projections — team or curated indicators; never replace an existing scenario.
  const sP = TEAM_SHEETS.projections.name;
  const projectionAdds = new Map<string, Projection[]>();
  const projOf = (id: string): Projection[] => (team.has(id) ? team.get(id)!.projections : (projectionAdds.get(id) ?? projectionAdds.set(id, []).get(id)!));
  for (const r of live(rows.projections)) {
    const id = text(r, sP, 'id', true);
    if (!id) continue;
    const target = team.get(id) ?? curated.get(id);
    if (!target) {
      errors.push({ sheet: sP, row: r.row, message: `ID "${id}" is neither on sheet Indicators nor a curated indicator.` });
      continue;
    }
    const sc = (text(r, sP, 'scenario', true) ?? '').toUpperCase();
    if (sc && sc !== 'WEM' && sc !== 'WAM') {
      errors.push({ sheet: sP, row: r.row, message: `Scenario "${sc}" must be WEM or WAM.` });
      continue;
    }
    if (!team.has(id) && target.projections.some((p) => p.id === sc)) {
      errors.push({ sheet: sP, row: r.row, message: `${id} already has a curated ${sc} projection; it is not replaced from the team workbook.` });
      continue;
    }
    const y = year(r, sP);
    const v = num(r, sP, 'value', true);
    const source = text(r, sP, 'source', true);
    if (!sc || y === undefined || v === undefined || !source) continue;
    const list = projOf(id);
    let p = list.find((x) => x.id === sc);
    if (!p) {
      p = { id: sc as 'WEM' | 'WAM', label: `${sc} (team workbook)`, points: [], source, note: text(r, sP, 'note', false) ?? '', origin };
      list.push(p);
    }
    if (p.points.some((q) => q.year === y)) {
      errors.push({ sheet: sP, row: r.row, message: `${id} ${sc} has two values for ${y}.` });
      continue;
    }
    p.points.push({ year: y, value: v });
  }
  for (const list of [...projectionAdds.values(), ...[...team.values()].map((d) => d.projections)]) for (const p of list) p.points.sort((a, b) => a.year - b.year);

  for (const d of team.values()) {
    if (!d.series.length) errors.push({ sheet: sS, row: 0, message: `${d.id} has no rows on sheet Time series.` });
  }
  const rowsRead = rows.indicators.length + rows.series.length + rows.benchmarks.length + rows.projections.length - skippedExamples;
  return { label, indicators: [...team.values()], benchmarkAdds, projectionAdds, errors, skippedExamples, rowsRead };
}

function headerOf(sheet: string, key: string): string {
  const spec = Object.values(TEAM_SHEETS).find((s) => s.name === sheet);
  return spec?.columns.find((c) => c.key === key)?.header ?? key;
}

/**
 * Merge a parsed team workbook into a database file. Returns a new file;
 * the input is not changed. Team indicators go after the curated ones of
 * their system.
 */
export function applyTeam(file: IndicatorDatabaseFile, t: TeamParse): IndicatorDatabaseFile {
  const indicators = file.indicators.map((d) => {
    const b = t.benchmarkAdds.get(d.id);
    const p = t.projectionAdds.get(d.id);
    if (!b && !p) return d;
    const benchmarks = [...d.benchmarks, ...(b ?? [])].sort((x, y) => x.year - y.year);
    return { ...d, benchmarks, projections: [...d.projections, ...(p ?? [])] };
  });
  const order = SYSTEMS.map((s) => s.id);
  for (const n of t.indicators) {
    const lastOfSystem = indicators.map((d) => d.system).lastIndexOf(n.system);
    const at = lastOfSystem >= 0 ? lastOfSystem + 1 : indicators.findIndex((d) => order.indexOf(d.system) > order.indexOf(n.system));
    indicators.splice(at < 0 ? indicators.length : at, 0, { ...n, benchmarks: [...n.benchmarks].sort((x, y) => x.year - y.year) });
  }
  return { ...file, indicators };
}

/**
 * The database without anything from a team workbook. A workbook loaded in
 * the browser is usually the shared team workbook plus new rows, so it
 * replaces the shared team rows instead of colliding with them.
 */
export function withoutTeam(file: IndicatorDatabaseFile): IndicatorDatabaseFile {
  return {
    ...file,
    indicators: file.indicators
      .filter((d) => !d.origin)
      .map((d) => (d.benchmarks.some((b) => b.origin) || d.projections.some((p) => p.origin)
        ? { ...d, benchmarks: d.benchmarks.filter((b) => !b.origin), projections: d.projections.filter((p) => !p.origin) }
        : d)),
  };
}

export function formatIssue(i: TeamIssue): string {
  return i.row ? `${i.sheet}, row ${i.row}: ${i.message}` : `${i.sheet}: ${i.message}`;
}
