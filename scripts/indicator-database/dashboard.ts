/**
 * Sheet "Dashboard" of the master workbook (Indicator database, M · 57).
 * -----------------------------------------------------------------------
 * The first sheet: one settings panel (reference period, method, chained or
 * from latest value, benchmark set, milestone years, how pace is shown), a
 * summary per system, and every indicator grouped by system and scored live
 * under those settings. Every cell below the settings is a formula over the
 * data sheets, so changing a setting, typing new data or adding an indicator
 * on sheet Indicators updates the dashboard without a rebuild.
 *
 * Each system block lists the indicators of that system in the order of
 * sheet Indicators (via the key "System|n" in Indicators!W) and keeps spare
 * rows for indicators added by hand; a red warning appears above the table
 * when a system has more indicators than rows.
 *
 * The formulas mirror src/lib/indicator-database/calc.ts with one benchmark
 * per milestone year (the first that matches the chosen set); check_xlsx.py
 * compares the recalculated sheet with calc.ts for the cases returned here.
 *
 * AI-compiled — pending Secretariat verification.
 */
import ExcelJS from 'exceljs';
import type { Benchmark, DbIndicator, IndicatorDatabaseFile } from '../../src/lib/indicator-database/types';
import { SYSTEMS } from '../../src/lib/indicator-database/types';
import { CATEGORIES, historicRate, requiredChanges, type Method, type RequiredMode } from '../../src/lib/indicator-database/calc';

export const BSETS = [
  'Default benchmarks',
  'Policy targets & report benchmarks',
  'Pathways 85–90 % (median)',
  'Pathways 90–95 % (median)',
  'EC 2040 IA — S2',
  'EC 2040 IA — S3',
  'EC 2040 IA — LIFE',
  'ESABCC 2040 advice',
  'Industry estimates',
] as const;

/** Benchmark set of a built benchmark (column T of sheet Benchmarks). */
export function benchmarkSet(b: Benchmark): string {
  if (b.id.startsWith('g1-')) return 'Pathways 85–90 % (median)';
  if (b.id.startsWith('g2-')) return 'Pathways 90–95 % (median)';
  if (b.id.startsWith('ec-s2')) return 'EC 2040 IA — S2';
  if (b.id.startsWith('ec-s3')) return 'EC 2040 IA — S3';
  if (b.id.startsWith('ec-life')) return 'EC 2040 IA — LIFE';
  if (b.kind === 'advice-scenario') return 'ESABCC 2040 advice';
  if (b.kind === 'policy-target' || b.kind === 'report-benchmark') return 'Policy targets & report benchmarks';
  if (b.kind === 'industry-estimate') return 'Industry estimates';
  return 'Other';
}

export interface DashSettings { from: number; to: number; method: Method; mode: RequiredMode; set: string }
export interface DashCase {
  settings: DashSettings;
  rows: { id: string; histAbs: number | null; years: { year: number; category: number | null; abs: number | null }[] }[];
}

const METHOD_TEXT: Record<Method, string> = { endpoints: 'End points', regression: 'Linear regression', cagr: 'Compound growth' };
const MODE_TEXT: Record<RequiredMode, string> = { chained: 'Chained', 'from-latest': 'From latest value' };
export const DASH = { from: 'C6', to: 'C7', method: 'C8', mode: 'C9', set: 'C10', y2030: 'C11', y2040: 'C12', y2050: 'C13', show: 'C14', headline: 'C15' };
const MILESTONES = [2030, 2040, 2050] as const;

const col = (n: number) => {
  let s = '';
  for (let x = n; x > 0; x = Math.floor((x - 1) / 26)) s = String.fromCharCode(65 + ((x - 1) % 26)) + s;
  return s;
};
const argb = (hex: string) => 'FF' + hex.replace('#', '').toUpperCase();
const BLUE_FILL: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDDEBF7' } };
const HEAD_FILL: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF004B7F' } };
const ORANGE_FILL: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFCE4CC' } };
const HEAD_FONT: Partial<ExcelJS.Font> = { bold: true, color: { argb: 'FFFFFFFF' } };
const INPUT_FONT: Partial<ExcelJS.Font> = { bold: true, color: { argb: 'FF1F4E79' } };

export interface DashCtx {
  file: IndicatorDatabaseFile;
  Y0: number;
  YEND: number;
  MAXI: number;
  MAXB: number;
  TSLAST: string;
  nav: (ws: ExcelJS.Worksheet, row: number) => void;
}

/** Row where the dashboard table starts (header); check_xlsx.py reads it from the sheet. */
export const DASH_HEAD = 46;

export function writeDashboard(ws: ExcelJS.Worksheet, ctx: DashCtx): DashCase[] {
  const { file, Y0, YEND, MAXI, MAXB, TSLAST } = ctx;
  const ind = file.indicators;

  ws.getCell('A1').value = `Indicator database ${file.version} — Dashboard`;
  ws.getCell('A1').font = { bold: true, size: 16, color: { argb: 'FF004B7F' } };
  ctx.nav(ws, 2);
  ws.getCell('A3').value = `${file.caveat} Change the blue settings; everything below follows. Indicators you add on sheet Indicators appear in their system's block (see sheet "How to add an indicator").`;
  ws.getCell('A3').fill = ORANGE_FILL;
  ws.mergeCells('A3:U3');
  ws.getCell('A3').alignment = { wrapText: true, vertical: 'top' };
  ws.getRow(3).height = 30;

  // ── Settings ─────────────────────────────────────────────────────────────
  ws.getCell('A5').value = 'Settings';
  ws.getCell('A5').font = { bold: true, size: 12, color: { argb: 'FF004B7F' } };
  const settings: [string, string, string | number, string, string[] | null][] = [
    [DASH.from, 'Reference period — from', 2005, 'First year of the historic period (the first year with data on or after it is used).', null],
    [DASH.to, 'Reference period — to', YEND, 'Last year (the latest year with data on or before it is used; leave at the end to use the latest value).', null],
    [DASH.method, 'Method for the historic pace', 'End points', 'End points = straight line between the first and last year · Linear regression = least-squares trend over all years · Compound growth = constant % per year.', ['End points', 'Linear regression', 'Compound growth']],
    [DASH.mode, 'Required change measured', 'Chained', 'Chained (Advisory Board 2024): latest value → 2030 benchmark → 2040 → 2050 · From latest value: each benchmark from the latest value.', ['Chained', 'From latest value']],
    [DASH.set, 'Benchmarks used', 'Default benchmarks', 'Which benchmark is scored per milestone year (the first one of that set for the year). Default = the ones marked "Selected by default" on sheet Benchmarks.', [...BSETS]],
    [DASH.y2030, 'Score 2030', 'Yes', '', ['Yes', 'No']],
    [DASH.y2040, 'Score 2040', 'Yes', '', ['Yes', 'No']],
    [DASH.y2050, 'Score 2050', 'Yes', '', ['Yes', 'No']],
    [DASH.show, 'Pace shown as', '% per year', '% per year of the starting value (percentage points for indicators measured in %; n/m where the starting value is too small) · Unit per year.', ['% per year', 'Unit per year']],
    [DASH.headline, 'Year for the summary', 2030, 'Milestone year counted in the summary per system.', ['2030', '2040', '2050']],
  ];
  for (const [ref, label, v, note, list] of settings) {
    const r = Number(ref.slice(1));
    ws.getCell(`A${r}`).value = label;
    ws.mergeCells(`A${r}:B${r}`);
    const c = ws.getCell(ref);
    c.value = v;
    c.fill = BLUE_FILL;
    c.font = INPUT_FONT;
    c.border = { top: { style: 'thin', color: { argb: 'FF9DC3E6' } }, bottom: { style: 'thin', color: { argb: 'FF9DC3E6' } }, left: { style: 'thin', color: { argb: 'FF9DC3E6' } }, right: { style: 'thin', color: { argb: 'FF9DC3E6' } } };
    c.dataValidation = (list
      ? { type: 'list', allowBlank: false, formulae: [`"${list.join(',')}"`], showErrorMessage: true, error: `Pick one of: ${list.join(' · ')}` }
      : { type: 'whole', operator: 'between', allowBlank: false, formulae: [Y0, 2100], showErrorMessage: true, error: 'Type a year.' }) as ExcelJS.DataValidation;
    ws.getCell(`D${r}`).value = note;
    ws.getCell(`D${r}`).font = { italic: true, size: 9, color: { argb: 'FF5F6F7E' } };
    ws.mergeCells(`D${r}:L${r}`);
  }
  // Legend
  ws.getCell('N5').value = 'Score (Advisory Board 2024, Table 1)';
  ws.getCell('N5').font = { bold: true, color: { argb: 'FF004B7F' } };
  const rules = ['ratio ≤ 1, or already met', '1 < ratio < 1.5', '1.5 ≤ ratio < 2', 'ratio ≥ 2', 'historic pace moves away'];
  CATEGORIES.forEach((c, i) => {
    const cell = ws.getCell(`N${6 + i}`);
    cell.value = c.label;
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: argb(c.colour) } };
    cell.font = { bold: true, color: { argb: argb(c.text) } };
    ws.getCell(`O${6 + i}`).value = rules[i];
    ws.getCell(`O${6 + i}`).font = { size: 9, color: { argb: 'FF5F6F7E' } };
  });
  ws.getCell('N12').value = 'ratio = required pace / historic pace. A later year cannot score better than the first scored one.';
  ws.getCell('N12').font = { size: 9, italic: true, color: { argb: 'FF5F6F7E' } };

  // ── Table layout ─────────────────────────────────────────────────────────
  const H = DASH_HEAD;
  const heads = ['System', 'ID', 'Indicator', 'Unit', 'Latest year', 'Latest value', 'Period used', 'Historic pace',
    ...MILESTONES.flatMap((y) => [`${y} benchmark`, `${y} value`, `${y} required pace`, `${y} score`]), 'Derivation'];
  heads.forEach((t, i) => {
    const c = ws.getCell(H, i + 1);
    c.value = t;
    c.fill = HEAD_FILL;
    c.font = HEAD_FONT;
    c.alignment = { wrapText: true, vertical: 'middle' };
  });
  ws.getRow(H).height = 32;
  const widths = [14, 26, 46, 12, 8, 11, 11, 12, 24, 9, 12, 18, 24, 9, 12, 18, 24, 9, 12, 18, 11];
  widths.forEach((w, i) => (ws.getColumn(i + 1).width = w));

  // Helper columns (hidden), named.
  const helpNames = ['mi', 'm', 'share', 'sgn', 'n', 'y0', 'y1', 'v0', 'v1', 'slope', 'icpt', 'hAbs', 'hPct', 'base', 'lY', 'lV', 'ok',
    ...MILESTONES.flatMap((y) => ['bRow', 'bVal', 'sc', 'sY', 'sV', 'rAbs', 'rPct', 'ratio', 'raw', 'fin', 'carY', 'carV', 'cap'].map((n) => `${n}${y}`)), 'hf'];
  const HC0 = 23; // column W
  const hc: Record<string, string> = {};
  helpNames.forEach((n, i) => {
    hc[n] = col(HC0 + i);
    ws.getCell(H, HC0 + i).value = `h: ${n}`;
    ws.getCell(H, HC0 + i).font = { size: 8, color: { argb: 'FF8C8C8C' } };
  });
  for (let i = 0; i < helpNames.length; i++) {
    const c = ws.getColumn(HC0 + i);
    c.hidden = true;
    c.outlineLevel = 1;
  }

  const S = (k: keyof typeof DASH) => `$${DASH[k].replace(/(\d+)/, '$$$1')}`;
  const YRS = `'Time series'!$D$1:$${TSLAST}$1`;
  const counts = new Map(SYSTEMS.map((s) => [s.id, ind.filter((d) => d.system === s.id).length]));

  let r = H + 1;
  const firstBody = r;
  const blockInfo: { name: string; capacity: number }[] = [];
  for (const sys of SYSTEMS) {
    const capacity = (counts.get(sys.id) ?? 0) + 10;
    blockInfo.push({ name: sys.name, capacity });
    // System band
    const band = ws.getCell(r, 1);
    band.value = { formula: `"${sys.name} — "&COUNTIF(Indicators!$E$2:$E$${MAXI},"${sys.name}")&" indicators"` };
    for (let c = 1; c <= 21; c++) ws.getCell(r, c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: argb(sys.colour) } };
    band.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
    r++;
    for (let k = 1; k <= capacity; k++, r++) {
      const h = (n: string) => `$${hc[n]}${r}`;
      const id = `$B${r}`;
      const ROWX = `INDEX('Time series'!$D$1:$${TSLAST}$${MAXI},${h('m')},0)`;
      const MASK = `(${YRS}>=${S('from')})*(${YRS}<=${S('to')})*ISNUMBER(${ROWX})`;
      const reg = `${S('method')}="Linear regression"`;
      const f: Record<string, string> = {};
      f.B = `IFERROR(INDEX(Indicators!$B$1:$B$${MAXI},MATCH("${sys.name}|${k}",Indicators!$W$1:$W$${MAXI},0)),"")`;
      f.A = `IF(${id}="","","${sys.name}")`;
      f[hc.mi] = `IF(${id}="","",MATCH(${id},Indicators!$B$1:$B$${MAXI},0))`;
      f[hc.m] = `IF(${id}="","",IFERROR(MATCH(${id},'Time series'!$A$1:$A$${MAXI},0),""))`;
      f[hc.share] = `IF(${id}="","",INDEX(Indicators!$H$1:$H$${MAXI},${h('mi')}))`;
      f[hc.sgn] = `IF(${id}="","",IF(INDEX(Indicators!$G$1:$G$${MAXI},${h('mi')})="down",-1,1))`;
      f[hc.n] = `IF(${h('m')}="",0,SUMPRODUCT(${MASK}))`;
      f[hc.y0] = `IF(${h('n')}<2,"",3000-SUMPRODUCT(MAX(${MASK}*(3000-${YRS}))))`;
      f[hc.y1] = `IF(${h('n')}<2,"",SUMPRODUCT(MAX(${MASK}*${YRS})))`;
      f[hc.v0] = `IF(${h('n')}<2,"",INDEX(${ROWX},1,${h('y0')}-${Y0}+1))`;
      f[hc.v1] = `IF(${h('n')}<2,"",INDEX(${ROWX},1,${h('y1')}-${Y0}+1))`;
      f[hc.slope] = `IF(${h('n')}<2,"",(${h('n')}*SUMPRODUCT(${MASK},${YRS},${ROWX})-SUMPRODUCT(${MASK},${YRS})*SUMPRODUCT(${MASK},${ROWX}))/(${h('n')}*SUMPRODUCT(${MASK},${YRS},${YRS})-SUMPRODUCT(${MASK},${YRS})^2))`;
      f[hc.icpt] = `IF(${h('n')}<2,"",(SUMPRODUCT(${MASK},${ROWX})-${h('slope')}*SUMPRODUCT(${MASK},${YRS}))/${h('n')})`;
      f[hc.hAbs] = `IF(${h('n')}<2,"",IF(${reg},${h('slope')},(${h('v1')}-${h('v0')})/(${h('y1')}-${h('y0')})))`;
      f[hc.hPct] = `IF(${h('n')}<2,"",IF(${reg},IF(${h('icpt')}+${h('slope')}*${h('y0')}=0,"n/a",${h('slope')}/ABS(${h('icpt')}+${h('slope')}*${h('y0')})*100),IF(${S('method')}="Compound growth",IF(AND(${h('v0')}>0,${h('v1')}>0),((${h('v1')}/${h('v0')})^(1/(${h('y1')}-${h('y0')}))-1)*100,IF(AND(${h('v0')}<0,${h('v1')}<0),-((${h('v1')}/${h('v0')})^(1/(${h('y1')}-${h('y0')}))-1)*100,"n/a")),IF(${h('v0')}=0,"n/a",${h('hAbs')}/ABS(${h('v0')})*100))))`;
      f[hc.base] = `IF(${h('n')}<2,"",IF(${reg},${h('icpt')}+${h('slope')}*${h('y0')},${h('v0')}))`;
      f[hc.lY] = `IF(${h('m')}="","",IF(COUNT(${ROWX})=0,"",SUMPRODUCT(MAX(ISNUMBER(${ROWX})*${YRS}))))`;
      f[hc.lV] = `IF(${h('lY')}="","",INDEX(${ROWX},1,${h('lY')}-${Y0}+1))`;
      f[hc.ok] = `IF(OR(${h('base')}="",${h('lV')}=""),FALSE,AND(${h('base')}<>0,ABS(${h('base')})>=0.05*ABS(${h('lV')})))`;
      const pace = (a: string, p: string) =>
        `IF(${S('show')}="Unit per year",IF(${a}>0,"+","")&ROUND(${a},3)&" /yr",IF(${h('share')}="Yes",IF(${a}>0,"+","")&ROUND(${a},2)&" pp",IF(${h('ok')},IF(ISNUMBER(${p}),IF(${p}>0,"+","")&ROUND(${p},1)&" %","n/a"),"n/m")))`;
      let prevY = h('lY'), prevV = h('lV'), prevCap = '""';
      MILESTONES.forEach((Y, gi) => {
        const g = (n: string) => h(`${n}${Y}`);
        const sw = [S('y2030'), S('y2040'), S('y2050')][gi];
        f[hc[`bRow${Y}`]] = `IF(OR(${id}="",${sw}<>"Yes"),"",IFERROR(IF(${S('set')}="Default benchmarks",MATCH(${id}&"|${Y}|D",Benchmarks!$R$1:$R$${MAXB},0),MATCH(${id}&"|${Y}|"&${S('set')},Benchmarks!$S$1:$S$${MAXB},0)),""))`;
        f[hc[`bVal${Y}`]] = `IF(${g('bRow')}="","",INDEX(Benchmarks!$G$1:$G$${MAXB},${g('bRow')}))`;
        f[hc[`sc${Y}`]] = `AND(${g('bRow')}<>"",${h('n')}>=2,${h('lY')}<>"",${Y}>N(${h('lY')}))`;
        f[hc[`sY${Y}`]] = `IF(${g('sc')},IF(${S('mode')}="Chained",${prevY},${h('lY')}),"")`;
        f[hc[`sV${Y}`]] = `IF(${g('sc')},IF(${S('mode')}="Chained",${prevV},${h('lV')}),"")`;
        f[hc[`rAbs${Y}`]] = `IF(${g('sc')},(${g('bVal')}-${g('sV')})/(${Y}-${g('sY')}),"")`;
        f[hc[`rPct${Y}`]] = `IF(${g('sc')},IF(${h('base')}=0,"n/a",${g('rAbs')}/ABS(${h('base')})*100),"")`;
        f[hc[`ratio${Y}`]] = `IF(${g('sc')},IF(OR(${g('rAbs')}*${h('sgn')}<=0,${h('hAbs')}*${h('sgn')}<=0),"–",${g('rAbs')}/${h('hAbs')}),"")`;
        f[hc[`raw${Y}`]] = `IF(${g('sc')},IF(${g('rAbs')}*${h('sgn')}<=0,0,IF(${h('hAbs')}*${h('sgn')}<=0,4,IF(${g('ratio')}<=1,0,IF(${g('ratio')}<1.5,1,IF(${g('ratio')}<2,2,3))))),"")`;
        f[hc[`fin${Y}`]] = `IF(${g('sc')},IF(OR(${g('raw')}=4,${prevCap}=""),${g('raw')},MAX(${g('raw')},${prevCap})),"")`;
        f[hc[`carY${Y}`]] = `IF(AND(${g('sc')},${S('mode')}="Chained"),${Y},${prevY})`;
        f[hc[`carV${Y}`]] = `IF(AND(${g('sc')},${S('mode')}="Chained"),${g('bVal')},${prevV})`;
        f[hc[`cap${Y}`]] = `IF(AND(${g('sc')},${prevCap}=""),${g('raw')},${prevCap})`;
        prevY = g('carY');
        prevV = g('carV');
        prevCap = g('cap');
        const c0 = 9 + gi * 4;
        f[col(c0)] = `IF(${g('bRow')}="","",INDEX(Benchmarks!$D$1:$D$${MAXB},${g('bRow')}))`;
        f[col(c0 + 1)] = `${g('bVal')}`;
        f[col(c0 + 2)] = `IF(${g('bRow')}="","",IF(${g('sc')},${pace(g('rAbs'), g('rPct'))},IF(${h('n')}<2,"too few values","not after the latest value")))`;
        f[col(c0 + 3)] = `IF(${g('fin')}="","",INDEX(Scoring!$B$2:$B$6,${g('fin')}+1))`;
      });
      f[hc.hf] = `IF(${S('headline')}=2030,${h('fin2030')},IF(${S('headline')}=2040,${h('fin2040')},${h('fin2050')}))`;
      f.C = `IF(${id}="","",INDEX(Indicators!$D$1:$D$${MAXI},${h('mi')}))`;
      f.D = `IF(${id}="","",INDEX(Indicators!$F$1:$F$${MAXI},${h('mi')}))`;
      f.E = `${h('lY')}`;
      f.F = `${h('lV')}`;
      f.G = `IF(${h('n')}<2,"",${h('y0')}&"–"&${h('y1')})`;
      f.H = `IF(${id}="","",IF(${h('n')}<2,"too few values",${pace(h('hAbs'), h('hPct'))}))`;
      f.U = `IF(${id}="","",IF(INDEX(Indicators!$X$1:$X$${MAXI},${h('mi')})="","–",HYPERLINK("#'Derivations'!A"&INDEX(Indicators!$X$1:$X$${MAXI},${h('mi')}),"Derivation ↗")))`;
      for (const [c, v] of Object.entries(f)) ws.getCell(`${c}${r}`).value = { formula: v };
      ws.getCell(`A${r}`).font = { size: 9, color: { argb: 'FF8C8C8C' } };
      ws.getCell(`B${r}`).font = { size: 9, color: { argb: 'FF5F6F7E' } };
      ws.getCell(`F${r}`).numFmt = '#,##0.0#';
      for (const c of ['J', 'N', 'R']) ws.getCell(`${c}${r}`).numFmt = '#,##0.0#';
      ws.getCell(`U${r}`).font = { color: { argb: 'FF0563C1' }, underline: true };
    }
  }
  const lastBody = r - 1;

  // Score colours (on the visible score cells, keyed on the hidden category).
  MILESTONES.forEach((Y, gi) => {
    const sc = col(9 + gi * 4 + 3);
    ws.addConditionalFormatting({
      ref: `${sc}${firstBody}:${sc}${lastBody}`,
      rules: CATEGORIES.map((c, i) => ({
        type: 'expression', priority: i + 1,
        formulae: [`AND($${hc[`fin${Y}`]}${firstBody}<>"",$${hc[`fin${Y}`]}${firstBody}=${c.id})`],
        style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: argb(c.colour) } }, font: { color: { argb: argb(c.text) }, bold: true } },
      })),
    });
  });

  // ── Summary per system ───────────────────────────────────────────────────
  const SR = 17;
  ws.getCell(`A${SR - 1}`).value = { formula: `"Summary — "&${S('headline')}&" scores per system (benchmarks: "&${S('set')}&")"` };
  ws.getCell(`A${SR - 1}`).font = { bold: true, size: 12, color: { argb: 'FF004B7F' } };
  const sh = ['System', 'Indicators', 'Scored', ...CATEGORIES.map((c) => c.label), 'Not scored'];
  sh.forEach((t, i) => {
    const c = ws.getCell(SR, i + 1);
    c.value = t;
    c.font = HEAD_FONT;
    c.fill = i >= 3 && i < 8 ? { type: 'pattern', pattern: 'solid', fgColor: { argb: argb(CATEGORIES[i - 3].colour) } } : HEAD_FILL;
    if (i >= 3 && i < 8) c.font = { bold: true, color: { argb: argb(CATEGORIES[i - 3].text) } };
    c.alignment = { wrapText: true, vertical: 'middle' };
  });
  ws.getRow(SR).height = 30;
  const A = `$A$${firstBody}:$A$${lastBody}`;
  const HF = `$${hc.hf}$${firstBody}:$${hc.hf}$${lastBody}`;
  SYSTEMS.forEach((s, i) => {
    const rr = SR + 1 + i;
    ws.getCell(`A${rr}`).value = s.name;
    ws.getCell(`A${rr}`).font = { bold: true, color: { argb: argb(s.colour) } };
    ws.getCell(`B${rr}`).value = { formula: `COUNTIF(${A},$A${rr})` };
    CATEGORIES.forEach((c, j) => (ws.getCell(rr, 4 + j).value = { formula: `COUNTIFS(${A},$A${rr},${HF},${c.id})` }));
    ws.getCell(`C${rr}`).value = { formula: `SUM(D${rr}:H${rr})` };
    ws.getCell(`I${rr}`).value = { formula: `B${rr}-C${rr}` };
  });
  const tr = SR + 1 + SYSTEMS.length;
  ws.getCell(`A${tr}`).value = 'All systems';
  ws.getCell(`A${tr}`).font = { bold: true };
  for (let c = 2; c <= 9; c++) ws.getCell(tr, c).value = { formula: `SUM(${col(c)}${SR + 1}:${col(c)}${tr - 1})` };
  ws.getRow(tr).font = { bold: true };
  // Overflow warning: a system with more indicators than dashboard rows.
  const warn = blockInfo.map((b) => `IF(COUNTIF(Indicators!$E$2:$E$${MAXI},"${b.name}")>${b.capacity},"${b.name}: more indicators than rows (${b.capacity}) — ask for a rebuild. ","")`).join('&');
  ws.getCell(`A${H - 1}`).value = { formula: `IF((${warn})="","Every indicator of sheet Indicators is listed below, by system.",${warn})` };
  ws.getCell(`A${H - 1}`).font = { bold: true, color: { argb: 'FF9C0006' } };
  ws.getCell(`A${H - 2}`).value = 'All indicators, by system';
  ws.getCell(`A${H - 2}`).font = { bold: true, size: 12, color: { argb: 'FF004B7F' } };

  ws.views = [{ state: 'frozen', ySplit: 0 }];
  ws.pageSetup = { orientation: 'landscape', paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0, printArea: `A1:U${lastBody}`, printTitlesRow: `${H}:${H}` };
  ws.properties.outlineProperties = { summaryBelow: false, summaryRight: false };

  return dashboardCases(file, YEND);
}

/** Expected Dashboard results (calc.ts) for the settings check_xlsx.py tries. */
export function dashboardCases(file: IndicatorDatabaseFile, YEND: number): DashCase[] {
  const caseSettings: DashSettings[] = [
    { from: 2005, to: YEND, method: 'endpoints', mode: 'chained', set: 'Default benchmarks' },
    { from: 2010, to: YEND, method: 'regression', mode: 'from-latest', set: 'Pathways 90–95 % (median)' },
    { from: 2005, to: 2022, method: 'cagr', mode: 'chained', set: 'Policy targets & report benchmarks' },
  ];
  return caseSettings.map((st) => ({ settings: st, rows: file.indicators.map((d) => expected(d, st)) }));
}

function expected(d: DbIndicator, st: DashSettings) {
  const chosen: Benchmark[] = [];
  for (const Y of MILESTONES) {
    const b = d.benchmarks.find((x) => x.year === Y && (st.set === 'Default benchmarks' ? x.defaultOn : benchmarkSet(x) === st.set));
    if (b) chosen.push(b);
  }
  const h = historicRate(d.series, st.from, st.to, st.method, d.isShare);
  const req = h ? requiredChanges(d.series, chosen, h, d.direction, d.isShare, st.mode) : [];
  return {
    id: d.id,
    histAbs: h ? h.abs : null,
    years: MILESTONES.map((Y) => {
      const q = req.find((x) => x.benchmark.year === Y);
      return { year: Y, category: q ? q.category : null, abs: q ? q.abs : null };
    }),
  };
}

export const DASH_TEXT = { METHOD_TEXT, MODE_TEXT };
