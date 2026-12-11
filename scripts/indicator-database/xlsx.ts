/**
 * Excel version of the Indicator Database (M · 57) — "Indicator database v1".
 * --------------------------------------------------------------------------
 * Written by build.ts, then finished by finish_xlsx.py (which adds the
 * Derivations and Sources sheets of the combined background workbook, links
 * the time series to them, and adds the charts). Sheets Dashboard
 * (dashboard.ts) and Indicator dashboard hold live formulas that mirror
 * src/lib/indicator-database/calc.ts (checked by check_xlsx.py, which
 * recalculates the workbook in LibreOffice and compares every case in
 * parity_cases.json). All other sheets are data.
 *
 * The workbook is meant to be the team's master copy: indicators,
 * time series, benchmarks and projections can be added by typing rows on the
 * data sheets. Every derived cell (pick-list label, keys, benchmark order,
 * latest value) is a formula filled well below the last built row, so a new
 * row is picked up by both dashboards without any macro or rebuild.
 *
 * Formula notes: no dynamic arrays (FILTER, LET) and no array formulas, so
 * the workbook works in Excel 2010+ and LibreOffice; helper rows at the
 * bottom of Indicator dashboard and hidden helper columns carry the intermediate steps
 * in plain view.
 *
 * AI-compiled — pending Secretariat verification.
 */
import ExcelJS from 'exceljs';
import type { DbIndicator, IndicatorDatabaseFile } from '../../src/lib/indicator-database/types';
import { GROUP_LABEL, SYSTEM_BY_ID, SYSTEMS } from '../../src/lib/indicator-database/types';
import { CATEGORIES, historicRate, requiredChanges, type Method, type RequiredMode } from '../../src/lib/indicator-database/calc';
import { BSETS, benchmarkSet, writeDashboard, DASH, type DashCase } from './dashboard';

const BLUE_FILL: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDDEBF7' } };
const ORANGE_FILL: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFCE4CC' } };
const HEAD_FILL: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF004B7F' } };
const GREY_FILL: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF2F2F2' } };
const HEAD_FONT: Partial<ExcelJS.Font> = { bold: true, color: { argb: 'FFFFFFFF' } };
const INPUT_FONT: Partial<ExcelJS.Font> = { bold: true, color: { argb: 'FF1F4E79' } };

const col = (n: number) => {
  let s = '';
  for (let x = n; x > 0; x = Math.floor((x - 1) / 26)) s = String.fromCharCode(65 + ((x - 1) % 26)) + s;
  return s;
};
const argb = (hex: string) => 'FF' + hex.replace('#', '').toUpperCase();

function header(ws: ExcelJS.Worksheet, row: number, labels: string[], widths?: number[]) {
  const r = ws.getRow(row);
  labels.forEach((l, i) => {
    const c = r.getCell(i + 1);
    c.value = l;
    c.fill = HEAD_FILL;
    c.font = HEAD_FONT;
    c.alignment = { vertical: 'middle', wrapText: true };
  });
  if (widths) widths.forEach((w, i) => (ws.getColumn(i + 1).width = w));
  ws.views = [{ state: 'frozen', ySplit: row }];
}

export const pickLabel = (d: DbIndicator) => `${d.code ? d.code + ' · ' : ''}${d.name} [${d.id}]`;
const locText = (d: DbIndicator) =>
  d.locations.map((l) => `${SYSTEM_BY_ID[l.system].name} › ${l.layer} › ${l.node}${l.chip ? ' › ' + l.chip : ''} (${l.board}, ${l.figure})`).join('\n');

export interface ParityCase {
  id: string;
  label: string;
  start: number;
  end: number;
  method: Method;
  mode: RequiredMode;
  abs: number | null;
  pct: number | null;
  required: { year: number; label: string; abs: number; pct: number | null; category: number }[];
}

export async function writeWorkbook(file: IndicatorDatabaseFile, out: string): Promise<{ cases: ParityCase[]; dashCases: DashCase[] }> {
  const ind = file.indicators;
  const wb = new ExcelJS.Workbook();
  wb.creator = 'ESABCC Secretariat — MethodHub (AI-compiled)';
  wb.created = new Date(file.built);
  const years = [...new Set(ind.flatMap((d) => d.series.map((p) => p.year)))].sort((a, b) => a - b);
  const Y0 = years[0];
  const Y1 = years[years.length - 1];
  // Year columns run past the latest built year so new data can be typed in.
  const YEND = Math.max(Y1 + 3, 2030);
  const YRS = Array.from({ length: YEND - Y0 + 1 }, (_, i) => Y0 + i);
  const N = ind.length;
  // Room for rows added by hand on each data sheet.
  const MAXI = N + 1 + 500;
  const NB = ind.reduce((a, d) => a + d.benchmarks.length, 0);
  const MAXB = NB + 1 + 2000;
  const NP = ind.reduce((a, d) => a + d.projections.reduce((x, p) => x + p.points.length, 0), 0);
  const MAXP = NP + 1 + 1000;
  // Rows of the Calculator benchmark table (largest built indicator has fewer).
  const K = Math.max(25, ...ind.map((d) => d.benchmarks.length));
  const TSLAST = col(3 + YRS.length);
  // Columns of the hidden sheet Series calc (see below).
  const NY = YRS.length;
  const pCol = (j: number) => col(4 + j); // year if a value is in the reference period
  const aCol = (j: number) => col(4 + NY + j); // year if a value exists
  const st = (k: number) => col(4 + 2 * NY + k);
  const SC = { n: st(0), y0: st(1), y1: st(2), v0: st(3), v1: st(4), sx: st(5), sy: st(6), sxy: st(7), sxx: st(8), fy: st(9), ly: st(10), lv: st(11) };
  const dupRule = (ws: ExcelJS.Worksheet, ref: string, formula: string) =>
    ws.addConditionalFormatting({
      ref,
      rules: [{ type: 'expression', priority: 1, formulae: [formula], style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFF4B6B6' } }, font: { color: { argb: 'FF9C0006' }, bold: true } } }],
    });
  // Columns that are formulas get a grey header ("leave these").
  const formulaHead = (ws: ExcelJS.Worksheet, cols: string[]) => {
    for (const c of cols) {
      const cell = ws.getCell(`${c}1`);
      cell.fill = GREY_FILL;
      cell.font = { bold: true, italic: true, color: { argb: 'FF5F6F7E' } };
      cell.note = 'Formula — fills itself. Do not type here.';
    }
  };
  const listRule = (ws: ExcelJS.Worksheet, colLetter: string, last: number, values: string[]) => {
    for (let r = 2; r <= last; r++) {
      ws.getCell(`${colLetter}${r}`).dataValidation = ({ type: 'list', allowBlank: true, formulae: [`"${values.join(',')}"`], showErrorMessage: true, errorStyle: 'warning', error: `Use one of: ${values.join(', ')}` } as ExcelJS.DataValidation);
    }
  };

  // ── Sheet order: Dashboard → Indicator dashboard → How to add → (Derivations,
  // Sources and Derivation check are added by finish_xlsx.py) → data → About.
  const dash = wb.addWorksheet('Dashboard', { properties: { tabColor: { argb: 'FF004B7F' } } });
  const calc = wb.addWorksheet('Indicator dashboard', { properties: { tabColor: { argb: 'FF004B7F' } } });
  const howto = wb.addWorksheet('How to add an indicator', { properties: { tabColor: { argb: 'FF007B6C' } } });

  // Navigation bar: the same links at the top of every main sheet.
  const NAV: [string, string][] = [
    ['Dashboard', 'Dashboard'], ['Indicator dashboard', 'Indicator dashboard'], ['How to add an indicator', 'How to add'],
    ['Derivations', 'Derivations'], ['Sources', 'Sources'], ['Indicators', 'Indicators'], ['Time series', 'Time series'],
    ['Benchmarks', 'Benchmarks'], ['Projections', 'Projections'], ['About', 'About'],
  ];
  const nav = (ws: ExcelJS.Worksheet, row: number) => {
    NAV.forEach(([sheet, label], i) => {
      const c = ws.getCell(row, 1 + i);
      c.value = { text: `${label} ›`, hyperlink: `#'${sheet}'!A1` } as ExcelJS.CellHyperlinkValue;
      c.font = { color: { argb: 'FF0563C1' }, underline: true, size: 9 };
    });
  };

  // ── About (method, sources, sheet guide) — last tab ──────────────────────
  const lines: [string, 'title' | 'caveat' | 'head' | 'text'][] = [
    [`Indicator database ${file.version} — master workbook of the ESABCC Secretariat`, 'title'],
    [`${file.caveat} Built ${file.built}. Internal use only: sheet Scenario points holds pathway values from embargoed Scenario Compass data.`, 'caveat'],
    ['', 'text'],
    ['How the workbook is organised', 'head'],
    ['Dashboard — start here. Settings at the top (period, method, benchmarks…), a summary per system and every indicator grouped by system with its score. All live formulas.', 'text'],
    ['Indicator dashboard — one indicator in detail: pick it from the list; chart, historic change, every benchmark with Yes/No, required change and score. Its settings follow the Dashboard unless you type over them.', 'text'],
    ['How to add an indicator — step by step, with links.', 'text'],
    ['Derivations — how each indicator of the 2024 report is calculated from its source data, as live formulas (one block per indicator). Time series cells that agree with a derivation are linked to it.', 'text'],
    ['Sources — the exact source query behind every input column of Derivations.', 'text'],
    ['Derivation check — the years where Derivations and the database differ (kept unlinked until checked).', 'text'],
    ['Indicators · Time series · Benchmarks · Projections · Framework — the data. Type new rows here; grey columns are formulas and fill themselves. Red cells flag an unknown or duplicate ID.', 'text'],
    ['Scenario points · Scenario coverage — the pathway values behind the system benchmarks (embargoed) and what the scenarios report.', 'text'],
    ['Scoring — the five categories and their colours.', 'text'],
    ['', 'text'],
    ['Method (Advisory Board 2024, "Towards EU climate neutrality", Table 1)', 'head'],
    ['Historic pace = change per year over the reference period: end points (last − first) / years, the slope of a least-squares line, or the compound annual growth rate.', 'text'],
    ['Required pace = (benchmark − starting value) / years. Chained: the first scored benchmark is measured from the latest value, each later one from the previous benchmark (as the Advisory Board did). From latest value: every benchmark from the latest value.', 'text'],
    ['Ratio = required pace / historic pace. ≤ 1 on track; 1–1.5 almost on track; 1.5–2 somewhat off track; ≥ 2 considerably off track; history moving away from the benchmark = wrong direction; benchmark already met = on track. A later benchmark cannot score better than the first one (unless wrong direction).', 'text'],
    ['% per year = pace / |value at the start of the reference period| × 100, for the historic and the required pace alike, so the two percentages compare directly (compound growth replaces the historic % when chosen). Percentage points are shown for indicators measured in %; n/m where the starting value is under 5 % of the latest value.', 'text'],
    ['The same calculations run in the MethodHub module /indicator-database; check_xlsx.py checks that this workbook gives the same numbers. The workbook does not read from or write to the MethodHub.', 'text'],
    ['', 'text'],
    ['Sources', 'head'],
    ['Indicators, series and stored targets: the Policy Gap 2.0 indicator database (src/data/*-indicators.ts), each with its publisher and URL on sheet Indicators.', 'text'],
    ['Derivations and Sources: "ESABCC Indicators — the combined background workbook" (July 2026), the calc grids of the Policy Gap 2.0 workspace.', 'text'],
    ['System emissions, set medians and ranges, WEM/WAM: pathway screening of 24 Nov 2026 and the sector deck on the new system boundaries (scripts/pathway-screening/deck/rescope/).', 'text'],
    ['Framework locations: the sector assessment frameworks of the 2024 report (src/data/sector-frameworks.ts), report board, beta board and Advanced version 1.', 'text'],
    [`Sets: ${file.sets.g1}; ${file.sets.g2}.`, 'text'],
  ];
  const writeLines = (ws: ExcelJS.Worksheet, ls: typeof lines, first: number) => {
    ws.getColumn(1).width = 130;
    ls.forEach(([t, kind], i) => {
      const c = ws.getCell(first + i, 1);
      c.value = t;
      c.alignment = { wrapText: true, vertical: 'top' };
      if (kind === 'title') c.font = { bold: true, size: 14, color: { argb: 'FF004B7F' } };
      if (kind === 'head') c.font = { bold: true, size: 12, color: { argb: 'FF004B7F' } };
      if (kind === 'caveat') {
        c.fill = ORANGE_FILL;
        c.font = { bold: true, color: { argb: 'FF8A4B00' } };
      }
    });
  };

  // ── How to add an indicator ──────────────────────────────────────────────
  const steps: [string, 'title' | 'caveat' | 'head' | 'text'][] = [
    ['How to add a new indicator', 'title'],
    ['No macros and no rebuild: type the rows below and the Dashboard and the Indicator dashboard pick them up. Grey columns are formulas — leave them. A red cell means an ID is unknown or used twice.', 'caveat'],
    ['', 'text'],
    ['Step 1 — sheet Indicators (one row)', 'head'],
    ['In the first empty row type: Indicator id (unique, lower-case, e.g. heat-network-share) · Code (optional) · Name · System (drop-down) · Unit · Direction (down = lower is better, up = higher is better) · Share (Yes if the unit is %) · Description · Source · Source URL · Added by (your initials) · Date added.', 'text'],
    ['Step 2 — sheet Time series (one row)', 'head'],
    ['Type the same ID in column A and the values under the year columns (2005 onwards; percentages as 0–100). Name and unit fill themselves. If a value is derived from source data, build it on sheet Derivations (step 3) and type =Derivations!B<row> in the cell instead of the number.', 'text'],
    ['Step 3 (optional) — sheet Derivations', 'head'],
    ['Copy the layout of an existing block below the last one: a title row "<code> · <name> (<unit>)", a line "Derivation: …" in words, a header row Year | Value | inputs…, then one row per year with the inputs and a formula in Value. Put the block\'s first row number in column X ("Derivation row") of sheet Indicators to get the "Derivation ↗" link on both dashboards, and list each input on sheet Sources.', 'text'],
    ['Step 4 (optional) — sheet Benchmarks (one row per benchmark)', 'head'],
    ['Indicator id · Benchmark (short label) · Kind · Year · Value · Low/High (for ranges) · Description · Source with a locator (article, page, table) · Source URL · Selected by default (Yes/No) · Benchmark set (drop-down). The order of rows does not matter.', 'text'],
    ['Step 5 (optional) — sheet Projections', 'head'],
    ['Indicator id · Scenario (WEM or WAM) · Year · Value · Source · Note — one row per year.', 'text'],
    ['Step 6 (optional) — sheet Framework', 'head'],
    ['Indicator id · Indicator · System · Layer (goal / outcome / lever / enabling) · Card text · Chip · Board · Figure.', 'text'],
    ['Step 7 — check', 'head'],
    ['Dashboard: the indicator appears at the end of its system block. Indicator dashboard: pick it from the list (its label is "Code · Name [id]"). If the Dashboard shows a red warning above the table, a system has more indicators than rows: ask for the workbook to be rebuilt.', 'text'],
    ['', 'text'],
    ['Rules', 'head'],
    ['Every value needs a source with a locator; if you cannot source it, leave it out. Do not change or reuse an existing ID. Keep one row per indicator on sheets Indicators and Time series. Type numbers, not text (no units in the cells).', 'text'],
  ];
  nav(howto, 1);
  writeLines(howto, steps, 3);
  for (const [i, [sheet]] of [['Indicators'], ['Time series'], ['Derivations'], ['Benchmarks'], ['Projections'], ['Framework'], ['Dashboard']].entries()) {
    const c = howto.getCell(25 + i, 1);
    c.value = { text: `→ Go to sheet ${sheet}`, hyperlink: `#'${sheet}'!A1` } as ExcelJS.CellHyperlinkValue;
    c.font = { color: { argb: 'FF0563C1' }, underline: true };
  }

  // ── Indicators ───────────────────────────────────────────────────────────
  const wi = wb.addWorksheet('Indicators');
  header(wi, 1, ['Pick-list label', 'Indicator id', 'Code', 'Name', 'System', 'Unit', 'Direction', 'Share (pp shown)', 'Catalogue', 'Provisional', 'Description', 'Source', 'Source URL', 'Framework location(s)', 'First year', 'Latest year', 'Latest value', 'Benchmarks', 'WEM/WAM', 'Storyline', 'Added by', 'Date added', 'System key (system|n)', 'Derivation row', 'Derivation'],
    [48, 30, 10, 48, 16, 14, 10, 9, 26, 10, 70, 40, 40, 70, 8, 8, 12, 10, 10, 60, 10, 12, 14, 10, 14]);
  ind.forEach((d, i) => {
    wi.getRow(i + 2).values = [
      null, d.id, d.code ?? '', d.name, SYSTEM_BY_ID[d.system].name, d.unit, d.direction, d.isShare ? 'Yes' : 'No',
      GROUP_LABEL[d.group] ?? d.group, d.provisional ? 'Yes' : 'No', d.description, d.source, d.sourceUrl, locText(d) || '(not placed in a framework figure; system from its data category)',
      null, null, null, null, null, d.storyline ?? '', 'built', file.built,
    ];
    wi.getRow(i + 2).alignment = { vertical: 'top' };
  });
  // Derived columns are formulas on every row, built or added by hand.
  for (let r = 2; r <= MAXI; r++) {
    const tsM = `MATCH($B${r},'Time series'!$A$1:$A$${MAXI},0)`;
    const scv = (c: string) => `IFERROR(INDEX('Series calc'!$${c}$1:$${c}$${MAXI},${tsM}),"")`;
    wi.getCell(`A${r}`).value = { formula: `IF($B${r}="","",IF($C${r}<>"",$C${r}&" · ","")&$D${r}&" ["&$B${r}&"]")` };
    wi.getCell(`O${r}`).value = { formula: `IF($B${r}="","",${scv(SC.fy)})` };
    wi.getCell(`P${r}`).value = { formula: `IF($B${r}="","",${scv(SC.ly)})` };
    wi.getCell(`Q${r}`).value = { formula: `IF($B${r}="","",${scv(SC.lv)})` };
    wi.getCell(`R${r}`).value = { formula: `IF($B${r}="","",COUNTIF(Benchmarks!$B$2:$B$${MAXB},$B${r}))` };
    wi.getCell(`W${r}`).value = { formula: `IF($B${r}="","",$E${r}&"|"&COUNTIFS($E$2:$E${r},$E${r},$B$2:$B${r},"<>"))` };
    wi.getCell(`Y${r}`).value = { formula: `IF($X${r}="","",HYPERLINK("#'Derivations'!A"&$X${r},"Derivation ↗"))` };
    wi.getCell(`S${r}`).value = { formula: `IF($B${r}="","",IF(COUNTIFS(Projections!$B$2:$B$${MAXP},$B${r},Projections!$C$2:$C$${MAXP},"WEM")>0,"WEM","")&IF(COUNTIFS(Projections!$B$2:$B$${MAXP},$B${r},Projections!$C$2:$C$${MAXP},"WAM")>0,IF(COUNTIFS(Projections!$B$2:$B$${MAXP},$B${r},Projections!$C$2:$C$${MAXP},"WEM")>0,", ","")&"WAM",""))` };
  }
  listRule(wi, 'E', MAXI, SYSTEMS.map((x) => x.name));
  listRule(wi, 'G', MAXI, ['down', 'up']);
  listRule(wi, 'H', MAXI, ['Yes', 'No']);
  dupRule(wi, `B2:B${MAXI}`, `AND($B2<>"",COUNTIF($B$2:$B$${MAXI},$B2)>1)`);
  wi.autoFilter = { from: 'A1', to: 'Y1' };
  formulaHead(wi, ['A', 'O', 'P', 'Q', 'R', 'S', 'W', 'Y']);
  wi.getColumn('W').hidden = true;

  // ── Time series ──────────────────────────────────────────────────────────
  const ts = wb.addWorksheet('Time series');
  header(ts, 1, ['Indicator id', 'Name', 'Unit', ...YRS.map(String)], [30, 48, 14, ...YRS.map(() => 9)]);
  // Year headers are numbers: the dashboards compare them with the period.
  YRS.forEach((y, j) => (ts.getCell(1, 4 + j).value = y));
  formulaHead(ts, ['B', 'C']);
  for (let r = 2; r <= MAXI; r++) {
    ts.getCell(`B${r}`).value = { formula: `IF($A${r}="","",IFERROR(INDEX(Indicators!$D$1:$D$${MAXI},MATCH($A${r},Indicators!$B$1:$B$${MAXI},0)),"not on sheet Indicators"))` };
    ts.getCell(`C${r}`).value = { formula: `IF($A${r}="","",IFERROR(INDEX(Indicators!$F$1:$F$${MAXI},MATCH($A${r},Indicators!$B$1:$B$${MAXI},0)),""))` };
  }
  dupRule(ts, `A2:C${MAXI}`, `AND($A2<>"",OR(COUNTIF($A$2:$A$${MAXI},$A2)>1,COUNTIF(Indicators!$B$2:$B$${MAXI},$A2)=0))`);
  ind.forEach((d, i) => {
    const r = ts.getRow(i + 2);
    r.getCell(1).value = d.id;
    for (const p of d.series) {
      const c = r.getCell(4 + p.year - Y0);
      c.value = p.value;
      if (p.flag === 'after-report') c.font = { bold: true };
      if (p.flag === 'estimated') c.font = { italic: true, color: { argb: 'FF8C8C8C' } };
    }
  });
  ts.views = [{ state: 'frozen', ySplit: 1, xSplit: 3 }];

  // ── Series calc (hidden) ─────────────────────────────────────────────────
  // One row per Time series row. Every statistic the dashboards need is a
  // plain function over a plain row range here, so no formula anywhere feeds
  // a function-returned row (INDEX(…,r,0)) into array maths. Excel and
  // LibreOffice evaluate that construct differently; this layout is safe in
  // every Excel version without array entry.
  const sc0 = wb.addWorksheet('Series calc', { state: 'hidden' });
  sc0.getCell('A1').value = 'Helper sheet, do not edit: one row per row of sheet Time series.';
  YRS.forEach((y, j) => {
    sc0.getCell(1, 4 + j).value = y;
    sc0.getCell(1, 4 + NY + j).value = y;
  });
  Object.entries(SC).forEach(([k, c]) => (sc0.getCell(`${c}1`).value = k));
  for (let r = 2; r <= MAXI; r++) {
    YRS.forEach((_, j) => {
      const t = `'Time series'!${col(4 + j)}${r}`;
      sc0.getCell(`${pCol(j)}${r}`).value = { formula: `IF(AND(ISNUMBER(${t}),${pCol(j)}$1>=Dashboard!$C$6,${pCol(j)}$1<=Dashboard!$C$7),${pCol(j)}$1,"")` };
      sc0.getCell(`${aCol(j)}${r}`).value = { formula: `IF(ISNUMBER(${t}),${aCol(j)}$1,"")` };
    });
    const P = `$${pCol(0)}${r}:$${pCol(NY - 1)}${r}`;
    const A = `$${aCol(0)}${r}:$${aCol(NY - 1)}${r}`;
    const T = `'Time series'!$D${r}:$${TSLAST}${r}`;
    const f: Record<string, string> = {
      n: `COUNT(${P})`,
      y0: `IF($${SC.n}${r}=0,"",MIN(${P}))`,
      y1: `IF($${SC.n}${r}=0,"",MAX(${P}))`,
      v0: `IF($${SC.n}${r}=0,"",INDEX(${T},1,$${SC.y0}${r}-${Y0}+1))`,
      v1: `IF($${SC.n}${r}=0,"",INDEX(${T},1,$${SC.y1}${r}-${Y0}+1))`,
      sx: `SUM(${P})`,
      sy: `SUMPRODUCT(--ISNUMBER(${P}),${T})`,
      sxy: `SUMPRODUCT(${P},${T})`,
      sxx: `SUMSQ(${P})`,
      fy: `IF(COUNT(${A})=0,"",MIN(${A}))`,
      ly: `IF(COUNT(${A})=0,"",MAX(${A}))`,
      lv: `IF($${SC.ly}${r}="","",INDEX(${T},1,$${SC.ly}${r}-${Y0}+1))`,
    };
    for (const [k, c] of Object.entries(SC)) sc0.getCell(`${c}${r}`).value = { formula: f[k] };
  }

  // ── Benchmarks ───────────────────────────────────────────────────────────
  const bm = wb.addWorksheet('Benchmarks');
  header(bm, 1, ['Key (id|#)', 'Indicator id', '#', 'Benchmark', 'Kind', 'Year', 'Value', 'Low', 'High', 'n', 'Description', 'Source', 'Source URL', 'Selected by default', 'Added by', 'Order key (year, #)', 'Key by year (id|rank)', 'Key: default', 'Key: set', 'Benchmark set'],
    [36, 30, 4, 34, 16, 7, 10, 10, 10, 5, 80, 50, 40, 10, 10, 10, 36, 20, 30, 30]);
  let br = 2;
  for (const d of ind) d.benchmarks.forEach((b) => {
    bm.getRow(br).values = [null, d.id, null, b.label, b.kind, b.year, b.value, b.low ?? '', b.high ?? '', b.n ?? '', b.description, b.source, b.sourceUrl ?? '', b.defaultOn ? 'Yes' : 'No', 'built'];
    bm.getCell(`T${br++}`).value = benchmarkSet(b);
  });
  // Keys are formulas, so a benchmark typed at the bottom joins its indicator,
  // and Calculator reads benchmarks in year order whatever the row order.
  for (let r = 2; r <= MAXB; r++) {
    bm.getCell(`C${r}`).value = { formula: `IF($B${r}="","",COUNTIF($B$2:$B${r},$B${r}))` };
    bm.getCell(`A${r}`).value = { formula: `IF($B${r}="","",$B${r}&"|"&$C${r})` };
    bm.getCell(`P${r}`).value = { formula: `IF($B${r}="","",N($F${r})*10000+$C${r})` };
    bm.getCell(`R${r}`).value = { formula: `IF(AND($B${r}<>"",$N${r}="Yes"),$B${r}&"|"&$F${r}&"|D","")` };
    bm.getCell(`S${r}`).value = { formula: `IF($B${r}="","",$B${r}&"|"&$F${r}&"|"&$T${r})` };
    bm.getCell(`Q${r}`).value = { formula: `IF($B${r}="","",$B${r}&"|"&(COUNTIFS($B$2:$B$${MAXB},$B${r},$P$2:$P$${MAXB},"<"&$P${r})+1))` };
  }
  listRule(bm, 'E', MAXB, ['policy-target', 'report-benchmark', 'advice-scenario', 'industry-estimate', 'scenario-median', 'scenario-pathway']);
  listRule(bm, 'N', MAXB, ['Yes', 'No']);
  dupRule(bm, `B2:B${MAXB}`, `AND($B2<>"",COUNTIF(Indicators!$B$2:$B$${MAXI},$B2)=0)`);
  listRule(bm, 'T', MAXB, [...BSETS.slice(1), 'Other']);
  bm.autoFilter = { from: 'A1', to: 'T1' };
  formulaHead(bm, ['A', 'C', 'P', 'Q', 'R', 'S']);

  // ── Projections ──────────────────────────────────────────────────────────
  const pj = wb.addWorksheet('Projections');
  header(pj, 1, ['Key (id|scenario|year)', 'Indicator id', 'Scenario', 'Year', 'Value', 'Source', 'Note'], [40, 30, 8, 7, 10, 70, 70]);
  let pr = 2;
  for (const d of ind) for (const p of d.projections) for (const q of p.points) pj.getRow(pr++).values = [null, d.id, p.id, q.year, q.value, p.source, p.note];
  for (let r = 2; r <= MAXP; r++) pj.getCell(`A${r}`).value = { formula: `IF($B${r}="","",$B${r}&"|"&$C${r}&"|"&$D${r})` };
  listRule(pj, 'C', MAXP, ['WEM', 'WAM']);
  formulaHead(pj, ['A']);
  dupRule(pj, `B2:B${MAXP}`, `AND($B2<>"",OR(COUNTIF(Indicators!$B$2:$B$${MAXI},$B2)=0,COUNTIF($A$2:$A$${MAXP},$A2)>1))`);

  // ── Framework ────────────────────────────────────────────────────────────
  const fw = wb.addWorksheet('Framework');
  header(fw, 1, ['Indicator id', 'Indicator', 'System', 'Layer', 'Card (goal / outcome / lever / enabling condition)', 'Chip', 'Board', 'Figure'], [30, 48, 16, 10, 60, 50, 34, 22]);
  let fr = 2;
  for (const d of ind) for (const l of d.locations) fw.getRow(fr++).values = [d.id, d.name, SYSTEM_BY_ID[l.system].name, l.layer, l.node, l.chip ?? '', l.board, l.figure];
  listRule(fw, 'C', fr + 500, SYSTEMS.map((x) => x.name));
  listRule(fw, 'D', fr + 500, ['goal', 'outcome', 'lever', 'enabling']);

  // ── Scenario points / coverage ───────────────────────────────────────────
  const sp = wb.addWorksheet('Scenario points');
  header(sp, 1, ['Indicator id', 'System', 'Set', 'Year', 'Pathway id', 'Pathway', 'Value (Mt CO₂e)', 'Passes only with the 10 % tolerance'], [24, 16, 14, 7, 10, 44, 12, 12]);
  let sr = 2;
  for (const d of ind) for (const p of d.scenarioPoints) sp.getRow(sr++).values = [d.id, SYSTEM_BY_ID[d.system].name, p.set === 'g1' ? '85–90 %' : '90–95 %', p.year, p.id, p.name, p.value, p.flag ? 'Yes' : ''];
  const sc = wb.addWorksheet('Scenario coverage');
  header(sc, 1, ['Screening variable', 'What it is', `Reported by (85–90 %, n = ${file.scenarioCoverage.nG1})`, `Reported by (90–95 %, n = ${file.scenarioCoverage.nG2})`], [14, 50, 18, 18]);
  file.scenarioCoverage.rows.forEach((r, i) => (sc.getRow(i + 2).values = [r.role, r.meaning, r.g1, r.g2]));
  sc.getCell(file.scenarioCoverage.rows.length + 3, 1).value = file.scenarioCoverage.note;
  sc.getCell(file.scenarioCoverage.rows.length + 3, 1).alignment = { wrapText: true };
  sc.mergeCells(file.scenarioCoverage.rows.length + 3, 1, file.scenarioCoverage.rows.length + 3, 4);
  sc.getRow(file.scenarioCoverage.rows.length + 3).height = 90;

  // ── Scoring ──────────────────────────────────────────────────────────────
  const so = wb.addWorksheet('Scoring');
  header(so, 1, ['Category', 'Label', 'Rule'], [10, 26, 80]);
  const rules = ['ratio ≤ 1, or the benchmark is already met', '1 < ratio < 1.5', '1.5 ≤ ratio < 2', 'ratio ≥ 2', 'the historic pace moves away from the benchmark'];
  CATEGORIES.forEach((c, i) => {
    so.getRow(i + 2).values = [c.id, c.label, rules[i]];
    so.getCell(i + 2, 2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: argb(c.colour) } };
    so.getCell(i + 2, 2).font = { bold: true, color: { argb: argb(c.text) } };
  });

  // ── Calculator ───────────────────────────────────────────────────────────
  calc.getColumn(1).width = 34;
  calc.getColumn(2).width = 30;
  for (let c = 3; c <= 27; c++) calc.getColumn(c).width = 13;
  calc.getCell('A1').value = `Indicator database ${file.version} — Indicator dashboard`;
  nav(calc, 3);
  calc.getCell('A1').font = { bold: true, size: 14, color: { argb: 'FF004B7F' } };
  calc.getCell('A2').value = `${file.caveat} Pick an indicator in the blue cell. The settings follow the Dashboard; type over a blue cell to change it here only (Delete brings the Dashboard setting back).`;
  calc.getCell('A2').fill = ORANGE_FILL;
  calc.mergeCells('A2:K2');
  calc.getCell('A4').value = 'Indicator (pick from the list)';
  calc.getCell('B4').value = pickLabel(ind[0]);
  calc.getCell('B4').fill = BLUE_FILL;
  calc.getCell('B4').font = INPUT_FONT;
  calc.mergeCells('B4:H4');
  calc.getCell('B4').dataValidation = ({ type: 'list', allowBlank: false, formulae: [`Indicators!$A$2:$A$${MAXI}`], showErrorMessage: true, errorTitle: 'Unknown indicator', error: 'Pick an indicator from the list.' } as ExcelJS.DataValidation);
  calc.getCell('I4').value = 'id →';
  calc.getCell('I4').alignment = { horizontal: 'right' };
  // The id sits in J4 (visible, so the chain of lookups can be followed).
  calc.getCell('J4').value = { formula: `IFERROR(INDEX(Indicators!$B:$B,MATCH($B$4,Indicators!$A:$A,0)),"")` };
  calc.mergeCells('J4:L4');
  const ID = '$J$4';
  const IDXJ = `MATCH(${ID},Indicators!$B:$B,0)`;
  const info2 = (row: number, label: string, colLetter: string, wrap = false) => {
    calc.getCell(`A${row}`).value = label;
    calc.getCell(`B${row}`).value = { formula: `IFERROR(INDEX(Indicators!$${colLetter}:$${colLetter},${IDXJ})&"","")` };
    if (wrap) {
      calc.mergeCells(`B${row}:K${row}`);
      calc.getCell(`B${row}`).alignment = { wrapText: true, vertical: 'top' };
      calc.getRow(row).height = 48;
    }
  };
  info2(5, 'Name', 'D');
  info2(6, 'System', 'E');
  info2(7, 'Unit', 'F');
  info2(8, 'Direction (down = lower is better)', 'G');
  info2(9, 'Share (percentage points shown)', 'H');
  info2(10, 'Source', 'L');
  info2(11, 'Description', 'K', true);
  info2(12, 'Framework location(s)', 'N', true);

  calc.getCell('A13').value = 'How it is derived';
  calc.getCell('B13').value = { formula: `IFERROR(IF(INDEX(Indicators!$X:$X,${IDXJ})="","No derivation block in this workbook — see Source above",HYPERLINK("#'Derivations'!A"&INDEX(Indicators!$X:$X,${IDXJ}),"Open the derivation ↗")),"")` };
  calc.getCell('B13').font = { color: { argb: 'FF0563C1' }, underline: true };
  const dref = (c: string) => ({ formula: `Dashboard!$${c.replace(/(\d+)/, '$$$1')}` });
  const inputs: [number, string, ExcelJS.CellValue, string, string[] | null][] = [
    [14, 'Reference period: first year', dref(DASH.from), 'From the Dashboard. The first available year on or after this is used.', null],
    [15, 'Reference period: last year', dref(DASH.to), 'From the Dashboard. The last available year on or before this is used.', null],
    [16, 'Method for the historic pace', dref(DASH.method), 'From the Dashboard. End points · Linear regression · Compound growth', ['End points', 'Linear regression', 'Compound growth']],
    [17, 'Required change measured', dref(DASH.mode), 'From the Dashboard. Chained (Advisory Board 2024) · From latest value', ['Chained', 'From latest value']],
  ];
  for (const [r, label, v, note, list] of inputs) {
    calc.getCell(`A${r}`).value = label;
    const c = calc.getCell(`B${r}`);
    c.value = v;
    c.fill = BLUE_FILL;
    c.font = INPUT_FONT;
    calc.getCell(`C${r}`).value = note;
    calc.getCell(`C${r}`).font = { italic: true, color: { argb: 'FF6B6B6B' } };
    if (list) calc.getCell(`B${r}`).dataValidation = ({ type: 'list', allowBlank: false, formulae: [`"${list.join(',')}"`] } as ExcelJS.DataValidation);
    else calc.getCell(`B${r}`).dataValidation = ({ type: 'whole', operator: 'between', allowBlank: false, formulae: [Y0, 2100] } as ExcelJS.DataValidation);
  }

  // Helper rows (bottom of the sheet).
  const H0 = 80; // Year row
  const R = (row: number) => `$B$${row}:$${col(1 + YRS.length)}$${row}`;
  calc.getCell(`A${H0 - 1}`).value = 'Helper rows (do not edit): the selected series and the masks used by the formulas above.';
  calc.getCell(`A${H0 - 1}`).font = { italic: true, color: { argb: 'FF6B6B6B' } };
  const helperLabels = ['Year', 'Value', 'In the reference period (1/0)', 'Value or 0', 'Year if in the period', 'Year if a value exists'];
  helperLabels.forEach((l, i) => (calc.getCell(`A${H0 + i}`).value = l));
  YRS.forEach((y, j) => {
    const c = col(2 + j);
    const tsCol = col(4 + j);
    calc.getCell(`${c}${H0}`).value = y;
    const look = `INDEX('Time series'!$${tsCol}:$${tsCol},MATCH(${ID},'Time series'!$A:$A,0))`;
    calc.getCell(`${c}${H0 + 1}`).value = { formula: `IFERROR(IF(${look}="","",${look}),"")` };
    calc.getCell(`${c}${H0 + 2}`).value = { formula: `IF(AND(${c}${H0}>=$B$14,${c}${H0}<=$B$15,ISNUMBER(${c}${H0 + 1})),1,0)` };
    calc.getCell(`${c}${H0 + 3}`).value = { formula: `IF(ISNUMBER(${c}${H0 + 1}),${c}${H0 + 1},0)` };
    calc.getCell(`${c}${H0 + 4}`).value = { formula: `IF(${c}${H0 + 2}=1,${c}${H0},"")` };
    calc.getCell(`${c}${H0 + 5}`).value = { formula: `IF(ISNUMBER(${c}${H0 + 1}),${c}${H0},"")` };
  });
  const yr = R(H0), val = R(H0 + 1), m = R(H0 + 2), vz = R(H0 + 3), yin = R(H0 + 4), yhas = R(H0 + 5);

  const res: [number, string, string, string?][] = [
    [20, 'Values in the period (n)', `SUM(${m})`],
    [21, 'First year used', `IF($B$20<2,"too few values",MIN(${yin}))`],
    [22, 'Last year used', `IF($B$20<2,"too few values",MAX(${yin}))`],
    [23, 'Value in the first year', `IF($B$20<2,"",INDEX(${val},MATCH($B$21,${yr},0)))`],
    [24, 'Value in the last year', `IF($B$20<2,"",INDEX(${val},MATCH($B$22,${yr},0)))`],
    [25, 'Regression slope (unit per year)', `IF($B$20<2,"",($B$20*SUMPRODUCT(${m},${yr},${vz})-SUMPRODUCT(${m},${yr})*SUMPRODUCT(${m},${vz}))/($B$20*SUMPRODUCT(${m},${yr},${yr})-SUMPRODUCT(${m},${yr})^2))`],
    [26, 'Regression intercept', `IF($B$20<2,"",(SUMPRODUCT(${m},${vz})-$B$25*SUMPRODUCT(${m},${yr}))/$B$20)`],
    [27, 'Historic change per year (unit)', `IF($B$20<2,"",IF($B$16="Linear regression",$B$25,($B$24-$B$23)/($B$22-$B$21)))`, 'unit/yr'],
    [28, 'Historic change per year (%)', `IF($B$20<2,"",IF($B$16="Linear regression",IF($B$26+$B$25*$B$21=0,"n/a",$B$25/ABS($B$26+$B$25*$B$21)*100),IF($B$16="Compound growth",IF(AND($B$23>0,$B$24>0),(($B$24/$B$23)^(1/($B$22-$B$21))-1)*100,IF(AND($B$23<0,$B$24<0),-(($B$24/$B$23)^(1/($B$22-$B$21))-1)*100,"n/a")),IF($B$23=0,"n/a",$B$27/ABS($B$23)*100))))`, '%/yr'],
    [29, 'Historic change per year (percentage points)', `IF($B$9="Yes",$B$27,"– (not a share)")`, 'pp/yr'],
    [30, 'Base for every % rate (value at the start of the period)', `IF($B$20<2,"",IF($B$16="Linear regression",$B$26+$B$25*$B$21,$B$23))`],
    [31, 'Latest year with a value', `MAX(${yhas})`],
    [32, 'Latest value', `IFERROR(INDEX(${val},MATCH($B$31,${yr},0)),"")`],
    [33, 'Are % rates meaningful here?', `IF(OR($B$30="",$B$32=""),"",IF(AND($B$30<>0,ABS($B$30)>=0.05*ABS($B$32)),"Yes","No — the base is under 5 % of the latest value; read the unit / pp columns"))`],
  ];
  calc.getCell('A19').value = 'Historic change over the reference period';
  calc.getCell('A19').font = { bold: true, color: { argb: 'FF004B7F' } };
  for (const [r, label, f, unit] of res) {
    calc.getCell(`A${r}`).value = label;
    calc.getCell(`B${r}`).value = { formula: f };
    calc.getCell(`B${r}`).numFmt = '#,##0.00';
    if (unit) calc.getCell(`C${r}`).value = unit;
  }
  const proj = (y: string) =>
    `IF($B$20<2,"",IF($B$16="Linear regression",$B$26+$B$25*${y},IF($B$16="Compound growth",IF(ISNUMBER($B$28),$B$24*(1+IF($B$24<0,-$B$28,$B$28)/100)^(${y}-$B$22),"n/a"),$B$24+$B$27*(${y}-$B$22))))`;
  calc.getCell('A34').value = 'Historic pace continued to';
  calc.getCell('A34').font = { bold: true, color: { argb: 'FF004B7F' } };
  [2030, 2040, 2050].forEach((y, i) => {
    calc.getCell(`A${35 + i}`).value = `  ${y}`;
    calc.getCell(`B${35 + i}`).value = { formula: proj(String(y)) };
    calc.getCell(`B${35 + i}`).numFmt = '#,##0.0';
  });
  // WEM / WAM
  calc.getCell('D34').value = 'WEM / WAM projections (where available)';
  calc.getCell('D34').font = { bold: true, color: { argb: 'FF004B7F' } };
  ['WEM', 'WAM'].forEach((s, i) => (calc.getCell(1 + 34, 5 + i).value = s));
  [2030, 2040, 2050].forEach((y, j) => {
    calc.getCell(36 + j - 1 + 1, 4).value = y;
    ['WEM', 'WAM'].forEach((s, i) => {
      calc.getCell(36 + j, 5 + i).value = { formula: `IFERROR(INDEX(Projections!$E:$E,MATCH(${ID}&"|${s}|${y}",Projections!$A:$A,0)),"–")` };
      calc.getCell(36 + j, 5 + i).numFmt = '#,##0.0';
    });
  });
  calc.getCell('D35').value = 'Year';

  // Benchmark table
  const T0 = 41;
  calc.getCell(`A${T0 - 2}`).value = 'Benchmarks: required change and score (type Yes / No in column I)';
  calc.getCell(`A${T0 - 2}`).font = { bold: true, color: { argb: 'FF004B7F' } };
  calc.getCell(`L${T0 - 2}`).value = { formula: `IF(COUNTIF(Benchmarks!$B:$B,${ID})>${K},"Warning: this indicator has "&COUNTIF(Benchmarks!$B:$B,${ID})&" benchmarks; only the first ${K} by year are shown.","")` };
  calc.getCell(`L${T0 - 2}`).font = { bold: true, color: { argb: 'FF9C0006' } };
  const th = ['#', 'Benchmark', 'Kind', 'Year', 'Value', 'Low', 'High', 'n', 'Use?', 'Scored', 'Chain leg', 'From year', 'From value', 'Required per year (unit)', 'Required per year (%)', 'Required per year (pp)', 'Ratio required / historic', 'Category (0–4)', 'Score', 'Historic pace reaches', 'Gap: benchmark − pace', 'Description', 'Source', 'h: chain year', 'h: chain value', 'h: cap', 'h: raw category'];
  th.forEach((t, i) => {
    const c = calc.getCell(T0 - 1, i + 1);
    c.value = t;
    c.fill = HEAD_FILL;
    c.font = HEAD_FONT;
    c.alignment = { wrapText: true, vertical: 'middle' };
  });
  calc.getRow(T0 - 1).height = 42;
  const sgn = `IF($B$8="down",-1,1)`;
  for (let k = 1; k <= K; k++) {
    const r = T0 + k - 1;
    const key = `${ID}&"|"&$A${r}`;
    const look = (c: string) => `IFERROR(INDEX(Benchmarks!$${c}:$${c},MATCH(${key},Benchmarks!$Q:$Q,0)),"")`;
    const pY = k === 1 ? '$B$31' : `X${r - 1}`;
    const pV = k === 1 ? '$B$32' : `Y${r - 1}`;
    const pCap = k === 1 ? '""' : `Z${r - 1}`;
    const f: Record<string, string | number> = {
      A: k,
      B: look('D'), C: look('E'), D: look('F'), E: look('G'), F: look('H'), G: look('I'), H: look('J'),
      I: `IF(B${r}="","",IF(OR(AND(D${r}=2030,Dashboard!$${DASH.y2030.replace(/(\d+)/, '$$$1')}<>"Yes"),AND(D${r}=2040,Dashboard!$${DASH.y2040.replace(/(\d+)/, '$$$1')}<>"Yes"),AND(D${r}=2050,Dashboard!$${DASH.y2050.replace(/(\d+)/, '$$$1')}<>"Yes")),"No",IF(Dashboard!$${DASH.set.replace(/(\d+)/, '$$$1')}="Default benchmarks",IF(${look('N')}="Yes","Yes","No"),IF(${look('T')}=Dashboard!$${DASH.set.replace(/(\d+)/, '$$$1')},"Yes","No"))))`,
      J: `AND(B${r}<>"",I${r}="Yes",N(D${r})>$B$31,$B$20>=2)`,
      K: `AND(J${r},$B$17="Chained",COUNTIFS($D$${T0 - 1}:D${r - 1},D${r},$J$${T0 - 1}:J${r - 1},TRUE)=0)`,
      L: `IF(J${r},IF(K${r},${pY},$B$31),"")`,
      M: `IF(J${r},IF(K${r},${pV},$B$32),"")`,
      N: `IF(J${r},(E${r}-M${r})/(D${r}-L${r}),"")`,
      O: `IF(J${r},IF($B$30=0,"n/a",N${r}/ABS($B$30)*100),"")`,
      P: `IF(AND(J${r},$B$9="Yes"),N${r},"")`,
      Q: `IF(J${r},IF(OR(N${r}*${sgn}<=0,$B$27*${sgn}<=0),"–",N${r}/$B$27),"")`,
      AA: `IF(J${r},IF(N${r}*${sgn}<=0,0,IF($B$27*${sgn}<=0,4,IF(Q${r}<=1,0,IF(Q${r}<1.5,1,IF(Q${r}<2,2,3))))),"")`,
      R: `IF(J${r},IF(OR(AA${r}=4,${pCap}=""),AA${r},MAX(AA${r},${pCap})),"")`,
      S: `IF(R${r}="","",INDEX(Scoring!$B$2:$B$6,R${r}+1))`,
      T: `IF(OR(D${r}="",$B$20<2),"",${proj(`D${r}`)})`,
      U: `IF(OR(T${r}="",NOT(ISNUMBER(T${r}))),"",E${r}-T${r})`,
      V: look('K'), W: look('L'),
      X: `IF(K${r},D${r},${pY})`,
      Y: `IF(K${r},E${r},${pV})`,
      Z: `IF(AND(J${r},${pCap}=""),AA${r},${pCap})`,
    };
    for (const [c, v] of Object.entries(f)) {
      const cell = calc.getCell(`${c}${r}`);
      cell.value = typeof v === 'number' ? v : { formula: v };
      if ('EFGMNOPQTUY'.includes(c) && c.length === 1) cell.numFmt = '#,##0.00';
    }
    calc.getCell(`I${r}`).fill = BLUE_FILL;
    calc.getCell(`I${r}`).font = INPUT_FONT;
    calc.getCell(`I${r}`).dataValidation = ({ type: 'list', allowBlank: true, formulae: ['"Yes,No"'] } as ExcelJS.DataValidation);
  }
  for (const c of ['X', 'Y', 'Z', 'AA']) calc.getColumn(c).hidden = true;
  calc.getColumn('V').width = 60;
  calc.getColumn('W').width = 40;
  const rng = `R${T0}:S${T0 + K - 1}`;
  calc.addConditionalFormatting({
    ref: rng,
    rules: CATEGORIES.map((c, i) => ({
      type: 'expression',
      priority: i + 1,
      formulae: [`AND($R${T0}<>"",$R${T0}=${c.id})`],
      style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: argb(c.colour) } }, font: { color: { argb: argb(c.text) }, bold: true } },
    })),
  });
  calc.views = [{ state: 'frozen', ySplit: 4 }];

  // Chart data (read by the chart finish_xlsx.py adds): years to 2050,
  // the series, the historic pace continued and the selected benchmarks.
  // #N/A leaves a gap in the chart.
  const C0 = 90;
  const CY = Array.from({ length: 2050 - Y0 + 1 }, (_, i) => Y0 + i);
  calc.getCell(`A${C0 - 1}`).value = 'Chart data (do not edit)';
  calc.getCell(`A${C0 - 1}`).font = { italic: true, color: { argb: 'FF6B6B6B' } };
  ['Year', 'Value', 'Historic pace continued', 'Selected benchmarks (average if several in a year)', 'WEM projection (where available)', 'WAM projection (where available)'].forEach((l, i) => (calc.getCell(`A${C0 + i}`).value = l));
  const BT = (c: string) => `$${c}$${T0}:$${c}$${T0 + K - 1}`;
  CY.forEach((y, j) => {
    const c = col(2 + j);
    calc.getCell(`${c}${C0}`).value = y;
    calc.getCell(`${c}${C0 + 1}`).value = { formula: `IF(${c}${C0}>${YEND},NA(),IF(ISNUMBER(INDEX(${val},1,${c}${C0}-${Y0}+1)),INDEX(${val},1,${c}${C0}-${Y0}+1),NA()))` };
    calc.getCell(`${c}${C0 + 2}`).value = { formula: `IF(OR($B$20<2,${c}${C0}<N($B$22)),NA(),IF(ISNUMBER(${proj(`${c}${C0}`)}),${proj(`${c}${C0}`)},NA()))` };
    ['WEM', 'WAM'].forEach((sc, k) => {
      calc.getCell(`${c}${C0 + 4 + k}`).value = { formula: `IFERROR(INDEX(Projections!$E:$E,MATCH(${ID}&"|${sc}|"&${c}${C0},Projections!$A:$A,0)),NA())` };
    });
    calc.getCell(`${c}${C0 + 3}`).value = { formula: `IF(COUNTIFS(${BT('D')},${c}${C0},${BT('I')},"Yes")=0,NA(),SUMIFS(${BT('E')},${BT('D')},${c}${C0},${BT('I')},"Yes")/COUNTIFS(${BT('D')},${c}${C0},${BT('I')},"Yes"))` };
  });

  // ── Dashboard (live) and About ───────────────────────────────────────────
  const dashCases = writeDashboard(dash, { file, Y0, YEND, MAXI, MAXB, TSLAST, SC, nav });
  const about = wb.addWorksheet('About');
  nav(about, 1);
  writeLines(about, lines, 3);

  const cases = calculatorCases(file);

  await wb.xlsx.writeFile(out);
  return { cases, dashCases };
}

/** Expected Indicator dashboard results (calc.ts) for the cases check_xlsx.py tries. */
export function calculatorCases(file: IndicatorDatabaseFile): ParityCase[] {
  const Y1 = Math.max(...file.indicators.flatMap((d) => d.series.map((p) => p.year)));
  const ind = file.indicators;
  const cases: ParityCase[] = [];
  const order = new Map(SYSTEMS.map((s, i) => [s.id, i]));
  const scored = ind.filter((d) => d.benchmarks.some((b) => b.defaultOn) && d.series.length >= 2).sort((a, b) => (order.get(a.system)! - order.get(b.system)!));

  const pick = [
    ...ind.filter((d) => d.group === 'system' && d.series.length),
    ...scored.filter((d) => d.group !== 'system').slice(0, 6),
  ];
  const settings: [number | null, Method, RequiredMode][] = [[2005, 'endpoints', 'chained'], [2010, 'regression', 'from-latest'], [2005, 'cagr', 'chained']];
  for (const d of pick) for (const [s0, method, mode] of settings) {
    const last = d.series[d.series.length - 1].year;
    const start = Math.max(s0 ?? 2005, d.series[0].year);
    const h = historicRate(d.series, start, last, method, d.isShare);
    const req = h ? requiredChanges(d.series, d.benchmarks.filter((b) => b.defaultOn), h, d.direction, d.isShare, mode) : [];
    cases.push({
      id: d.id, label: pickLabel(d), start: s0 ?? 2005, end: Y1, method, mode,
      abs: h?.abs ?? null, pct: h?.pct ?? null,
      required: req.map((q) => ({ year: q.benchmark.year, label: q.benchmark.label, abs: q.abs, pct: q.pct, category: q.category })),
    });
  }

  return cases;
}
