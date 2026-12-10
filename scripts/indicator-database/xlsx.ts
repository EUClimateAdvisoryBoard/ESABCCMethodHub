/**
 * Excel version of the Indicator Database (M · 57) — "Indicator database v1".
 * --------------------------------------------------------------------------
 * Written by build.ts. Sheet Calculator holds live formulas that mirror
 * src/lib/indicator-database/calc.ts (checked by check_xlsx.py, which
 * recalculates the workbook in LibreOffice and compares every case in
 * parity_cases.json). All other sheets are data.
 *
 * Formula notes: no dynamic arrays (FILTER, LET) and no array formulas, so
 * the workbook works in Excel 2010+ and LibreOffice; helper rows at the
 * bottom of Calculator and hidden helper columns carry the intermediate steps
 * in plain view.
 *
 * AI-compiled — pending Secretariat verification.
 */
import ExcelJS from 'exceljs';
import type { DbIndicator, IndicatorDatabaseFile } from '../../src/lib/indicator-database/types';
import { GROUP_LABEL, SYSTEM_BY_ID, SYSTEMS } from '../../src/lib/indicator-database/types';
import { CATEGORIES, historicRate, pctMeaningful, requiredChanges, type Method, type RequiredMode } from '../../src/lib/indicator-database/calc';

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

export async function writeWorkbook(file: IndicatorDatabaseFile, out: string): Promise<ParityCase[]> {
  const ind = file.indicators;
  const wb = new ExcelJS.Workbook();
  wb.creator = 'ESABCC Secretariat — MethodHub (AI-compiled)';
  wb.created = new Date(file.built);
  const years = [...new Set(ind.flatMap((d) => d.series.map((p) => p.year)))].sort((a, b) => a - b);
  const Y0 = years[0];
  const Y1 = years[years.length - 1];
  const YRS = Array.from({ length: Y1 - Y0 + 1 }, (_, i) => Y0 + i);
  const K = Math.max(...ind.map((d) => d.benchmarks.length));
  const N = ind.length;

  // ── Read me ──────────────────────────────────────────────────────────────
  const rm = wb.addWorksheet('Read me');
  rm.getColumn(1).width = 120;
  const lines: [string, 'title' | 'caveat' | 'head' | 'text'][] = [
    [`Indicator database ${file.version} — ESABCC Secretariat (MethodHub module M · 57)`, 'title'],
    [`${file.caveat} Built ${file.built}. Internal use only: sheet Scenario points holds pathway values from embargoed Scenario Compass data.`, 'caveat'],
    ['', 'text'],
    ['How to use', 'head'],
    ['1. Go to sheet Calculator. Pick an indicator in the blue cell (drop-down list).', 'text'],
    ['2. Set the reference period (first and last year of the historic series), the method for the historic pace and the way the required change is measured.', 'text'],
    ['3. In the benchmark table, type Yes or No in column "Use?" to choose which benchmarks are scored. The defaults come back when you pick another indicator only for rows you have not typed over: clear the column (Delete) to restore the formulas.', 'text'],
    ['4. Results: historic change per year (in the unit, in % and in percentage points for shares), the required change towards each benchmark, the ratio and the score with its colour.', 'text'],
    ['The same calculations, with charts in several configurations, run in the MethodHub: /indicator-database. Both give the same numbers (checked by scripts/indicator-database/check_xlsx.py).', 'text'],
    ['', 'text'],
    ['Sheets', 'head'],
    ['Calculator — inputs (blue), results and the benchmark table with scores. Helper rows at the bottom show every intermediate step.', 'text'],
    ['Scoreboard — every indicator with a benchmark, scored with the default settings (static values; use Calculator to change settings).', 'text'],
    ['Indicators — one row per indicator: description, source, system, framework location(s), latest value, number of benchmarks, WEM/WAM.', 'text'],
    ['Time series — the historic values, one row per indicator. Bold = added after the 2024 report; grey italic = interpolated between published years.', 'text'],
    ['Benchmarks — every benchmark for 2030, 2040, 2050 (and stored targets for other years) with its source and description.', 'text'],
    ['Projections — WEM/WAM projections where available (energy supply, built environment and mobility systems).', 'text'],
    ['Framework — where each indicator sits in the assessment frameworks (system › goal/outcome/lever/enabling condition › chip).', 'text'],
    ['Scenario points — every pathway value behind the system benchmarks (embargoed: internal use only).', 'text'],
    ['Scenario coverage — which screening variables the pathways of the two sets report (the level of disaggregation).', 'text'],
    ['Scoring — the five categories and their colours.', 'text'],
    ['', 'text'],
    ['Method (Advisory Board 2024, "Towards EU climate neutrality", Table 1)', 'head'],
    ['Historic pace = change per year over the reference period: end points (last − first) / years, the slope of a least-squares line, or the compound annual growth rate.', 'text'],
    ['Required pace = (benchmark − starting value) / years. Chained: the first scored benchmark is measured from the latest value, each later one from the previous benchmark (as the Advisory Board did). From latest value: every benchmark from the latest value.', 'text'],
    ['Ratio = required pace / historic pace. ≤ 1 on track; 1–1.5 almost on track; 1.5–2 somewhat off track; ≥ 2 considerably off track; history moving away from the benchmark = wrong direction; benchmark already met = on track. A later benchmark cannot score better than the first one (unless wrong direction).', 'text'],
    ['% per year = pace / |value at the start of the reference period| × 100, for the historic and the required pace alike, so the two percentages compare directly (compound growth replaces the historic % when chosen). Percentage points are shown for indicators measured in %.', 'text'],
    ['', 'text'],
    ['Sources', 'head'],
    ['Indicators, series and stored targets: the Policy Gap 2.0 indicator database (src/data/*-indicators.ts), each with its publisher and URL on sheet Indicators.', 'text'],
    ['System emissions, set medians and ranges, WEM/WAM: pathway screening of 24 Nov 2026 and the sector deck on the new system boundaries (scripts/pathway-screening/deck/rescope/).', 'text'],
    ['Framework locations: the sector assessment frameworks of the 2024 report (src/data/sector-frameworks.ts), report board, beta board and Advanced version 1.', 'text'],
    ['Team workbook (second source): indicators, benchmarks and WEM/WAM the Secretariat adds by hand in "Indicator database — team input" (Indicator_database_team.xlsx). They are merged at build time and marked "Team workbook" in column "Source of record"; they are not AI-compiled — ask the person in column "Added by".', 'text'],
    [`Sets: ${file.sets.g1}; ${file.sets.g2}.`, 'text'],
  ];
  lines.forEach(([t, kind], i) => {
    const c = rm.getCell(i + 1, 1);
    c.value = t;
    c.alignment = { wrapText: true, vertical: 'top' };
    if (kind === 'title') c.font = { bold: true, size: 14, color: { argb: 'FF004B7F' } };
    if (kind === 'head') c.font = { bold: true, color: { argb: 'FF004B7F' } };
    if (kind === 'caveat') {
      c.fill = ORANGE_FILL;
      c.font = { bold: true, color: { argb: 'FF8A4B00' } };
    }
  });

  const calc = wb.addWorksheet('Calculator');
  const board = wb.addWorksheet('Scoreboard');

  // ── Indicators ───────────────────────────────────────────────────────────
  const wi = wb.addWorksheet('Indicators');
  header(wi, 1, ['Pick-list label', 'Indicator id', 'Code', 'Name', 'System', 'Unit', 'Direction', 'Share (pp shown)', 'Catalogue', 'Provisional', 'Description', 'Source', 'Source URL', 'Framework location(s)', 'First year', 'Latest year', 'Latest value', 'Benchmarks', 'WEM/WAM', 'Storyline', 'Source of record', 'Added by'],
    [48, 30, 10, 48, 16, 14, 10, 9, 26, 10, 70, 40, 40, 70, 8, 8, 12, 10, 10, 60, 22, 10]);
  ind.forEach((d, i) => {
    const last = d.series[d.series.length - 1];
    wi.getRow(i + 2).values = [
      pickLabel(d), d.id, d.code ?? '', d.name, SYSTEM_BY_ID[d.system].name, d.unit, d.direction, d.isShare ? 'Yes' : 'No',
      GROUP_LABEL[d.group] ?? d.group, d.provisional ? 'Yes' : 'No', d.description, d.source, d.sourceUrl, locText(d) || '(not placed in a framework figure; system from its data category)',
      d.series[0]?.year ?? '', last?.year ?? '', last?.value ?? '', d.benchmarks.length, d.projections.map((p) => p.id).join(', ') || 'No', d.storyline ?? '',
      d.origin ? 'Team workbook' : 'Curated build', d.addedBy ?? '',
    ];
    wi.getRow(i + 2).alignment = { vertical: 'top' };
  });

  // ── Time series ──────────────────────────────────────────────────────────
  const ts = wb.addWorksheet('Time series');
  header(ts, 1, ['Indicator id', 'Name', 'Unit', ...YRS.map(String)], [30, 48, 14, ...YRS.map(() => 9)]);
  ind.forEach((d, i) => {
    const r = ts.getRow(i + 2);
    r.getCell(1).value = d.id;
    r.getCell(2).value = d.name;
    r.getCell(3).value = d.unit;
    for (const p of d.series) {
      const c = r.getCell(4 + p.year - Y0);
      c.value = p.value;
      if (p.flag === 'after-report') c.font = { bold: true };
      if (p.flag === 'estimated') c.font = { italic: true, color: { argb: 'FF8C8C8C' } };
    }
  });
  ts.views = [{ state: 'frozen', ySplit: 1, xSplit: 3 }];

  // ── Benchmarks ───────────────────────────────────────────────────────────
  const bm = wb.addWorksheet('Benchmarks');
  header(bm, 1, ['Key (id|#)', 'Indicator id', '#', 'Benchmark', 'Kind', 'Year', 'Value', 'Low', 'High', 'n', 'Description', 'Source', 'Source URL', 'Selected by default', 'Source of record', 'Added by'],
    [36, 30, 4, 34, 16, 7, 10, 10, 10, 5, 80, 50, 40, 10, 16, 10]);
  let br = 2;
  for (const d of ind) d.benchmarks.forEach((b, k) => {
    bm.getRow(br++).values = [`${d.id}|${k + 1}`, d.id, k + 1, b.label, b.kind, b.year, b.value, b.low ?? '', b.high ?? '', b.n ?? '', b.description, b.source, b.sourceUrl ?? '', b.defaultOn ? 'Yes' : 'No', b.origin ? 'Team workbook' : 'Curated build', b.addedBy ?? ''];
  });

  // ── Projections ──────────────────────────────────────────────────────────
  const pj = wb.addWorksheet('Projections');
  header(pj, 1, ['Key (id|scenario|year)', 'Indicator id', 'Scenario', 'Year', 'Value', 'Source', 'Note'], [40, 30, 8, 7, 10, 70, 70]);
  let pr = 2;
  for (const d of ind) for (const p of d.projections) for (const q of p.points) pj.getRow(pr++).values = [`${d.id}|${p.id}|${q.year}`, d.id, p.id, q.year, q.value, p.source, p.note];

  // ── Framework ────────────────────────────────────────────────────────────
  const fw = wb.addWorksheet('Framework');
  header(fw, 1, ['Indicator id', 'Indicator', 'System', 'Layer', 'Card (goal / outcome / lever / enabling condition)', 'Chip', 'Board', 'Figure'], [30, 48, 16, 10, 60, 50, 34, 22]);
  let fr = 2;
  for (const d of ind) for (const l of d.locations) fw.getRow(fr++).values = [d.id, d.name, SYSTEM_BY_ID[l.system].name, l.layer, l.node, l.chip ?? '', l.board, l.figure];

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
  calc.getCell('A1').value = `Indicator database ${file.version} — Calculator`;
  calc.getCell('A1').font = { bold: true, size: 14, color: { argb: 'FF004B7F' } };
  calc.getCell('A2').value = `${file.caveat} Blue cells are inputs. Same method as the MethodHub module /indicator-database.`;
  calc.getCell('A2').fill = ORANGE_FILL;
  calc.mergeCells('A2:K2');
  calc.getCell('A4').value = 'Indicator (pick from the list)';
  calc.getCell('B4').value = pickLabel(ind[0]);
  calc.getCell('B4').fill = BLUE_FILL;
  calc.getCell('B4').font = INPUT_FONT;
  calc.mergeCells('B4:H4');
  calc.getCell('B4').dataValidation = ({ type: 'list', allowBlank: false, formulae: [`Indicators!$A$2:$A$${N + 1}`], showErrorMessage: true, errorTitle: 'Unknown indicator', error: 'Pick an indicator from the list.' } as ExcelJS.DataValidation);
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

  const inputs: [number, string, string | number, string, string[] | null][] = [
    [14, 'Reference period: first year', 2005, 'The first available year on or after this is used.', null],
    [15, 'Reference period: last year', Y1, 'The last available year on or before this is used.', null],
    [16, 'Method for the historic pace', 'End points', 'End points · Linear regression · Compound growth', ['End points', 'Linear regression', 'Compound growth']],
    [17, 'Required change measured', 'Chained', 'Chained (Advisory Board 2024) · From latest value', ['Chained', 'From latest value']],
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
    const look = (c: string) => `IFERROR(INDEX(Benchmarks!$${c}:$${c},MATCH(${key},Benchmarks!$A:$A,0)),"")`;
    const pY = k === 1 ? '$B$31' : `X${r - 1}`;
    const pV = k === 1 ? '$B$32' : `Y${r - 1}`;
    const pCap = k === 1 ? '""' : `Z${r - 1}`;
    const f: Record<string, string | number> = {
      A: k,
      B: look('D'), C: look('E'), D: look('F'), E: look('G'), F: look('H'), G: look('I'), H: look('J'),
      I: `IF(B${r}="","",IF(${look('N')}="Yes","Yes","No"))`,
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

  // ── Scoreboard (static, default settings) ────────────────────────────────
  header(board, 1, ['System', 'Indicator id', 'Indicator', 'Unit', 'Reference period', 'Historic pace', 'Benchmark 1', 'Required pace', 'Score', 'Benchmark 2', 'Required pace', 'Score', 'Benchmark 3', 'Required pace', 'Score'],
    [16, 28, 50, 12, 12, 10, 26, 10, 20, 26, 10, 20, 26, 10, 20]);
  board.getCell('A2').value = 'Default settings: reference period from 2005 (or the first year) to the latest year, end points, chained, default benchmarks. Pace in % per year of the starting value, in pp per year for indicators measured in %, n/m where the starting value is too small for a %. Static values — change settings on sheet Calculator or in the MethodHub.';
  board.mergeCells('A2:O2');
  board.getCell('A2').fill = GREY_FILL;
  let rr = 3;
  const cases: ParityCase[] = [];
  const order = new Map(SYSTEMS.map((s, i) => [s.id, i]));
  const scored = ind.filter((d) => d.benchmarks.some((b) => b.defaultOn) && d.series.length >= 2).sort((a, b) => (order.get(a.system)! - order.get(b.system)!));
  for (const d of scored) {
    const last = d.series[d.series.length - 1].year;
    const start = Math.max(2005, d.series[0].year);
    const h = historicRate(d.series, start, last, 'endpoints', d.isShare);
    if (!h) continue;
    const req = requiredChanges(d.series, d.benchmarks.filter((b) => b.defaultOn), h, d.direction, d.isShare, 'chained');
    if (!req.length) continue;
    const row = board.getRow(rr);
    const ok = pctMeaningful(h, d.series[d.series.length - 1].value);
    const rate = (pct: number | null, abs: number) => (d.isShare ? `${(Math.round(abs * 100) / 100).toFixed(2)} pp` : ok && pct != null ? `${(Math.round(pct * 10) / 10).toFixed(1)} %` : 'n/m');
    row.values = [SYSTEM_BY_ID[d.system].name, d.id, d.name, d.unit, `${h.fromYear}–${h.toYear}`, rate(h.pct, h.abs)];
    req.slice(0, 3).forEach((q, i) => {
      const c0 = 7 + i * 3;
      row.getCell(c0).value = q.benchmark.label;
      row.getCell(c0 + 1).value = rate(q.pct, q.abs);
      const cat = CATEGORIES[q.category];
      row.getCell(c0 + 2).value = cat.label;
      row.getCell(c0 + 2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: argb(cat.colour) } };
      row.getCell(c0 + 2).font = { bold: true, color: { argb: argb(cat.text) } };
    });
    rr++;
  }

  // ── Parity cases for check_xlsx.py ───────────────────────────────────────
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

  await wb.xlsx.writeFile(out);
  return cases;
}
