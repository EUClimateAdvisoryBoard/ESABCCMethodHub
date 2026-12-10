/**
 * Write the team input workbook template for the Indicator Database (M · 57).
 * ===========================================================================
 * The template is the second source of the database: a plain Excel file the
 * Secretariat fills in by hand. Its sheets and columns come from TEAM_SHEETS
 * in src/lib/indicator-database/team.ts, which is also what reads it back, so
 * the template and the reader cannot drift apart.
 *
 * Called by build.ts (writes public/data/indicator-database/
 * Indicator_database_team_template.xlsx on every build). Run on its own with
 *   npx tsx scripts/indicator-database/team-template.ts --init-master
 * to create the committed team workbook
 * (scripts/indicator-database/team/Indicator_database_team.xlsx) when it does
 * not exist yet. An existing team workbook is never overwritten.
 *
 * The example rows carry placeholders, not numbers: their IDs start with
 * "example" and the reader skips them.
 */
import fs from 'node:fs';
import path from 'node:path';
import ExcelJS from 'exceljs';
import { LISTS, TEAM_ID_PREFIX, TEAM_SHEETS, type ColumnSpec } from '../../src/lib/indicator-database/team';

const BLUE = 'FF004B7F';
const INPUT_FILL: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEAF2F8' } };
const HEAD_FILL: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: BLUE } };
const ORANGE_FILL: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFDE9D9' } };
const ROWS = 1500;

const EXAMPLES: Record<keyof typeof TEAM_SHEETS, Record<string, string>[]> = {
  indicators: [{
    id: 'example-heat-network-share', name: 'Example — share of heat supplied by district heating', system: 'Built environment',
    unit: '%', direction: 'Higher is better', description: '<one or two sentences: what is measured>', source: '<dataset and table>',
    sourceUrl: '<link>', code: '', layer: 'outcome', node: '<outcome card text>', addedBy: '<initials>', addedOn: '<YYYY-MM-DD>',
    notes: 'Rows whose ID starts with "example" are skipped.',
  }],
  series: [
    { id: 'example-heat-network-share', year: '<year>', value: '<number>', estimated: 'no' },
  ],
  benchmarks: [{
    id: 'example-heat-network-share', year: '2030', value: '<number>', low: '', high: '', kind: 'Policy target',
    label: '<short label>', description: '<what the benchmark is and how it was derived>', source: '<document, article / page / table>',
    sourceUrl: '<link>', defaultOn: 'yes', addedBy: '<initials>',
  }],
  projections: [
    { id: 'example-heat-network-share', scenario: 'WEM', year: '2030', value: '<number>', source: '<document>', note: '' },
  ],
};

function listRange(name: keyof typeof LISTS): string {
  const col = String.fromCharCode(65 + Object.keys(LISTS).indexOf(name));
  return `Lists!$${col}$2:$${col}$${LISTS[name].length + 1}`;
}

function inputSheet(wb: ExcelJS.Workbook, key: keyof typeof TEAM_SHEETS) {
  const spec = TEAM_SHEETS[key];
  const ws = wb.addWorksheet(spec.name, { properties: { tabColor: { argb: BLUE } } });
  // Help sits in a visible row, not in cell notes: exceljs cannot read back
  // notes in a file another program has re-saved.
  ws.getCell(1, 1).value = `${spec.intro} Columns marked * are required. Row 2 explains each column; type from row 4 down.`;
  ws.getCell(1, 1).font = { italic: true, color: { argb: 'FF3D5265' } };
  ws.mergeCells(1, 1, 1, Math.min(spec.columns.length, 8));
  ws.getRow(2).height = 45;
  spec.columns.forEach((c: ColumnSpec, i) => {
    const help = ws.getCell(2, i + 1);
    help.value = c.help;
    help.font = { size: 9, italic: true, color: { argb: 'FF5F6F7E' } };
    help.alignment = { wrapText: true, vertical: 'top' };
    const h = ws.getCell(3, i + 1);
    h.value = c.required ? `${c.header} *` : c.header;
    h.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    h.fill = HEAD_FILL;
    ws.getColumn(i + 1).width = c.width;
    for (let r = 4; r <= ROWS; r++) {
      const cell = ws.getCell(r, i + 1);
      cell.fill = INPUT_FILL;
      if (c.list) {
        cell.dataValidation = {
          type: 'list', allowBlank: true, formulae: [listRange(c.list)],
          showErrorMessage: true, errorStyle: 'warning', errorTitle: c.header, error: `Pick a value from the list (${c.help})`,
        } as ExcelJS.DataValidation;
      }
      if (c.key === 'year') cell.numFmt = '0';
    }
  });
  EXAMPLES[key].forEach((ex, k) => {
    spec.columns.forEach((c, i) => {
      const cell = ws.getCell(4 + k, i + 1);
      cell.value = ex[c.key] ?? '';
      cell.font = { italic: true, color: { argb: 'FF8C8C8C' } };
    });
  });
  ws.views = [{ state: 'frozen', ySplit: 3 }];
  ws.autoFilter = { from: { row: 3, column: 1 }, to: { row: 3, column: spec.columns.length } };
}

export async function writeTeamTemplate(out: string) {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'MethodHub Indicator Database (M · 57)';
  const rm = wb.addWorksheet('Read me');
  rm.getColumn(1).width = 120;
  const lines: [string, 'title' | 'head' | 'text' | 'note'][] = [
    ['Indicator database — team input (MethodHub M · 57)', 'title'],
    ['This workbook is the second source of the Indicator Database. Rows you add here are shown next to the curated indicators, scored with the same method, and marked "Team workbook" with your initials.', 'note'],
    ['', 'text'],
    ['How to add an indicator', 'head'],
    [`1. Sheet Indicators: one row per new indicator. The ID starts with "${TEAM_ID_PREFIX}" (lower-case letters, digits, hyphens), e.g. ${TEAM_ID_PREFIX}heat-network-share.`, 'text'],
    ['2. Sheet Time series: one row per year and value. Percentages are entered as 0–100.', 'text'],
    ['3. Sheet Benchmarks (optional): 2030 / 2040 / 2050 benchmarks with a source and locator. You may also add benchmarks to curated indicators by using their ID (shown on the module page).', 'text'],
    ['4. Sheet Projections (optional): WEM/WAM values. A curated WEM or WAM is never replaced.', 'text'],
    ['', 'text'],
    ['How to see it', 'head'],
    ['Straight away: in the MethodHub, Indicator Database → "Add indicators from Excel", choose this file. It is read in your browser only (nothing is uploaded) and any row with a problem is listed with its sheet and row number.', 'text'],
    ['For everyone: the shared copy is scripts/indicator-database/team/Indicator_database_team.xlsx in the repository. Replace it with the updated file and rebuild (npx tsx scripts/indicator-database/build.ts); the build stops on any row with a problem.', 'text'],
    ['', 'text'],
    ['Rules', 'head'],
    ['Every value needs a source with a locator (table, page, article). If you cannot source a value, leave the row out.', 'text'],
    ['Do not change or delete an ID that others may already use; add a new row instead.', 'text'],
    ['Rows whose ID starts with "example" (grey) are skipped; you may delete them.', 'text'],
    ['Column order does not matter and you may add your own columns; the reader matches the header names.', 'text'],
  ];
  lines.forEach(([t, kind], i) => {
    const c = rm.getCell(i + 1, 1);
    c.value = t;
    c.alignment = { wrapText: true, vertical: 'top' };
    if (kind === 'title') c.font = { bold: true, size: 14, color: { argb: BLUE } };
    if (kind === 'head') c.font = { bold: true, color: { argb: BLUE } };
    if (kind === 'note') c.fill = ORANGE_FILL;
  });
  let r = lines.length + 2;
  rm.getCell(r++, 1).value = 'Columns';
  rm.getCell(r - 1, 1).font = { bold: true, color: { argb: BLUE } };
  for (const spec of Object.values(TEAM_SHEETS)) {
    for (const c of spec.columns) {
      rm.getCell(r++, 1).value = `${spec.name} › ${c.header}${c.required ? ' (required)' : ''} — ${c.help}`;
    }
  }

  (Object.keys(TEAM_SHEETS) as (keyof typeof TEAM_SHEETS)[]).forEach((k) => inputSheet(wb, k));

  const ls = wb.addWorksheet('Lists');
  Object.entries(LISTS).forEach(([name, values], i) => {
    ls.getCell(1, i + 1).value = name;
    ls.getCell(1, i + 1).font = { bold: true };
    ls.getColumn(i + 1).width = 26;
    values.forEach((v, j) => (ls.getCell(j + 2, i + 1).value = v));
  });

  fs.mkdirSync(path.dirname(out), { recursive: true });
  await wb.xlsx.writeFile(out);
}

if (require.main === module) {
  (async () => {
    const root = path.resolve(__dirname, '../..');
    if (process.argv.includes('--init-master')) {
      const master = path.join(root, 'scripts/indicator-database/team/Indicator_database_team.xlsx');
      if (fs.existsSync(master)) {
        console.log(`${path.relative(root, master)} exists — not overwritten.`);
      } else {
        await writeTeamTemplate(master);
        console.log(`Created ${path.relative(root, master)}.`);
      }
    } else {
      const out = path.join(root, 'public/data/indicator-database/Indicator_database_team_template.xlsx');
      await writeTeamTemplate(out);
      console.log(`Wrote ${path.relative(root, out)}.`);
    }
  })().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
