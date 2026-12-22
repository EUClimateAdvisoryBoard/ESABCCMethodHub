/**
 * Checks for the clipboard reader of the Indicator Database entry table
 * (src/lib/indicator-database/paste.ts).
 *
 * Run from the repository root:  npx tsx scripts/indicator-database/check_paste.ts
 * Exits with code 1 when a case fails.
 *
 * Each case is a block as Excel puts it on the clipboard (tabs between cells,
 * a line break after each row) and what the entry table must make of it.
 * AI-compiled — pending Secretariat verification.
 */
import { canonical, inferDecimal, isSubAnnual, readBlock, readCell, readScenarioTable, yearOf, type PastedBlock } from '../../src/lib/indicator-database/paste';

let failed = 0, passed = 0;
function check(name: string, got: unknown, want: unknown) {
  const a = JSON.stringify(got), b = JSON.stringify(want);
  if (a === b) passed++;
  else {
    failed++;
    console.error(`FAIL  ${name}\n      got  ${a}\n      want ${b}`);
  }
}
const num = (raw: string, d?: '.' | ',') => {
  const r = readCell(raw, d);
  return r.ok ? r.value : r.missing ? 'missing' : 'unreadable';
};
const block = (text: string) => {
  const b = readBlock(text);
  if ('error' in b) return { error: true };
  const dec = b.series[0] ? inferDecimal(b.series[0].cells) : null;
  return {
    layout: b.layout,
    years: b.years,
    // The Year column as text is only spelt out where a year could not be read.
    ...(b.years?.some((y) => y == null) ? { yearCells: b.yearCells } : {}),
    series: b.series.map((s) => ({ label: s.label, values: s.cells.map((c) => num(c, dec?.decimal)) })),
  };
};
const notesOf = (text: string) => (readBlock(text) as PastedBlock).notes ?? [];
const errorOf = (text: string) => (readBlock(text) as { error?: string }).error ?? '';

// ── single cells ─────────────────────────────────────────────────────────
check('plain', num('412.5'), 412.5);
check('decimal comma', num('412,5'), 412.5);
check('point thousands, comma decimal', num('1.234,5'), 1234.5);
check('comma thousands, point decimal', num('1,234.5'), 1234.5);
check('space thousands', num('1 234,5'), 1234.5);
check('non-breaking space thousands', num('1\u00a0234\u202f567,8'), 1234567.8);
check('apostrophe thousands', num("1'234.5"), 1234.5);
check('two comma groups are thousands', num('1,234,567'), 1234567);
check('two point groups are thousands', num('1.234.567'), 1234567);
check('per cent sign', num('45 %'), 45);
check('euro sign', num('€ 1,5'), 1.5);
check('unit after the number', num('412 Mt'), 412);
check('Eurostat flag in brackets', num('49.4 (p)'), 49.4);
check('Eurostat flag letter', num('49.4 e'), 49.4);
check('exponent stays a number', num('1.5e3'), 1500);
check('accounting negative', num('(12.5)'), -12.5);
check('unicode minus', num('−3,2'), -3.2);
check('colon is missing', num(':'), 'missing');
check('colon with flag is missing', num(': c'), 'missing');
check('n/a is missing', num('n/a'), 'missing');
check('empty is missing', num(''), 'missing');
check('text is unreadable, not blanked', num('abc'), 'unreadable');
check('two decimal points are unreadable', num('12..5'), 'unreadable');
check('explicit decimal point: comma is thousands', num('1,234', '.'), 1234);
check('explicit decimal comma: comma is decimal', num('1,234', ','), 1.234);
check('explicit decimal point: misplaced comma is unreadable', num('1,23', '.'), 'unreadable');
check('explicit decimal comma: point is thousands', num('1.234,5', ','), 1234.5);
check('stripped symbols are reported', (readCell('45 %') as { stripped?: string }).stripped, '%');
check('canonical keeps short decimals', canonical(49.4), '49.4');
check('canonical removes float noise', canonical(0.1 + 0.2), '0.3');
check('year', yearOf('2019'), 2019);
check('year with flag', yearOf('2019 (p)'), 2019);
check('not a year: out of range', yearOf('1800'), null);
check('not a year: decimal', yearOf('2019.5'), null);

// ── the decimal separator of a block ─────────────────────────────────────
check('decimal: commas with one or two decimals', inferDecimal(['412,5', '398,12', '405']).decimal, ',');
check('decimal: points', inferDecimal(['412.5', '398.1']).decimal, '.');
check('decimal: no separators', inferDecimal(['412', '398']), { decimal: '.', ambiguous: false });
check('decimal: mixed cell settles it', inferDecimal(['1.234,5', '2.345']).decimal, ',');
check('decimal: one decimal comma makes "1.234" thousands', num('1.234', inferDecimal(['1.234', '12,5']).decimal), 1234);
check('decimal: smoothness reads "1,020" after 950 as 1020', inferDecimal(['950', '1,020', '1,100']), { decimal: '.', ambiguous: false });
check('decimal: only "1,234"-like cells is ambiguous', inferDecimal(['1,234', '1,301', '1,402']).ambiguous, true);
check('decimal: ambiguous example is given', inferDecimal(['1,234', '1,301']).example, '1,234');
check('decimal: leading zero is a decimal', inferDecimal(['0,123', '0,456']), { decimal: ',', ambiguous: false });

// ── whole blocks ─────────────────────────────────────────────────────────
check('two columns: year, value', block('2019\t412,5\r\n2020\t398,1\r\n2021\t405,0\r\n'), {
  layout: 'columns', years: [2019, 2020, 2021], series: [{ label: 'Column B', values: [412.5, 398.1, 405] }],
});
check('two columns with a heading row', block('Year\tShare (%)\n2019\t44.9\n2020\t45.9\n'), {
  layout: 'columns', years: [2019, 2020], series: [{ label: 'Share (%)', values: [44.9, 45.9] }],
});
check('title, heading, data and a footnote', block('Recycling rate\t\nYear\t%\n2019\t47.2\n2020\t48.5\nSource: Eurostat\t\n'), {
  layout: 'columns', years: [2019, 2020], series: [{ label: '%', values: [47.2, 48.5] }],
});
check('two rows: years across, values below', block('2019\t2020\t2021\n412,5\t398,1\t405,0\n'), {
  layout: 'rows', years: [2019, 2020, 2021], series: [{ label: 'Row 2', values: [412.5, 398.1, 405] }],
});
check('Eurostat wide table: label column, several countries', block('TIME\t2019\t2020\t2021\nEuropean Union\t47.2\t48.5\t49.7\nGermany\t66.7\t70.3\t71.1\n'), {
  layout: 'rows', years: [2019, 2020, 2021],
  series: [{ label: 'European Union', values: [47.2, 48.5, 49.7] }, { label: 'Germany', values: [66.7, 70.3, 71.1] }],
});
check('Eurostat wide table: empty label row is dropped', block('TIME\t2019\t2020\nGEO (Labels)\t\t\nEuropean Union\t47.2\t48.5\n'), {
  layout: 'rows', years: [2019, 2020], series: [{ label: 'European Union', values: [47.2, 48.5] }],
});
check('years down, several series', block('Year\tEU\tDE\n2019\t47.2\t66.7\n2020\t48.5\t70.3\n'), {
  layout: 'columns', years: [2019, 2020], series: [{ label: 'EU', values: [47.2, 48.5] }, { label: 'DE', values: [66.7, 70.3] }],
});
check('one column of values', block('412,5\n398,1\n405,0\n'), { layout: 'list', years: null, series: [{ label: 'Values', values: [412.5, 398.1, 405] }] });
check('one row of values', block('412.5\t398.1\t405\n'), { layout: 'list', years: null, series: [{ label: 'Values', values: [412.5, 398.1, 405] }] });
check('one column of values with a heading', block('Mt CO2e\n412.5\n398.1\n'), { layout: 'list', years: null, series: [{ label: 'Mt CO2e', values: [412.5, 398.1] }] });
check('one column, spaces as thousands separators', block('1 234,5\n1 301,0\n'), { layout: 'list', years: null, series: [{ label: 'Values', values: [1234.5, 1301] }] });
check('only years', block('2019\n2020\n2021\n'), { layout: 'years', years: [2019, 2020, 2021], series: [] });
check('year-like values that are not consecutive stay values', block('2050\n2031\n1998\n'), { layout: 'list', years: null, series: [{ label: 'Values', values: [2050, 2031, 1998] }] });
check('one pair', block('2024\t49.4'), { layout: 'columns', years: [2024], series: [{ label: 'Column B', values: [49.4] }] });
check('missing and unreadable cells are kept apart', block('2019\t47.2\n2020\t:\n2021\tabc\n'), {
  layout: 'columns', years: [2019, 2020, 2021], series: [{ label: 'Column B', values: [47.2, 'missing', 'unreadable'] }],
});
check('semicolon-separated text', block('2019;412,5\n2020;398,1\n'), { layout: 'columns', years: [2019, 2020], series: [{ label: 'Column B', values: [412.5, 398.1] }] });
check('comma-separated year,value text', block('2019,412.5\n2020,398.1\n'), { layout: 'columns', years: [2019, 2020], series: [{ label: 'Column B', values: [412.5, 398.1] }] });
check('space-separated row of years and row of values', block('2019 2020 2021\n412.5 398.1 405\n'), {
  layout: 'rows', years: [2019, 2020, 2021], series: [{ label: 'Row 2', values: [412.5, 398.1, 405] }],
});
check('quoted heading with a line break', block('Year\t"Share\n(%)"\n2019\t44.9\n'), { layout: 'columns', years: [2019], series: [{ label: 'Share (%)', values: [44.9] }] });
check('a table without years is refused, not guessed', block('a\tb\n1\t2\n3\t4\n'), { error: true });
check('empty clipboard is refused', block('  \n'), { error: true });

const notes = (readBlock('TIME\t2019\t2020\nEU\t1\t2\n') as PastedBlock).notes;
check('turning a wide block is reported', notes.some((n) => n.includes('years ran across')), true);
const foot = (readBlock('Year\tv\n2019\t1\n2020\t2\nSource: x\t\n') as PastedBlock).notes;
check('a dropped footnote row is reported', foot.some((n) => n.includes('below the data')), true);


// ── rows whose year cannot be read are kept, with the rows after them ────
check('a year out of range in the middle keeps its row and the rows after it', block('2019\t1\n3020\t2\n2021\t3\n'), {
  layout: 'columns', years: [2019, null, 2021], yearCells: ['2019', '3020', '2021'], series: [{ label: 'Column B', values: [1, 2, 3] }],
});
check('four unreadable years among six rows: all six rows are kept', block('2015\t1\n1899\t2\n15\t3\n2017/18\t4\nFY2019\t5\n2020\t6\n'), {
  layout: 'columns', years: [2015, null, null, null, null, 2020], yearCells: ['2015', '1899', '15', '2017/18', 'FY2019', '2020'],
  series: [{ label: 'Column B', values: [1, 2, 3, 4, 5, 6] }],
});
check('unreadable years before the first readable one are data, not headings', block('1899\t1\n15\t2\n2017\t3\n2018\t4\n'), {
  layout: 'columns', years: [null, null, 2017, 2018], yearCells: ['1899', '15', '2017', '2018'], series: [{ label: 'Column B', values: [1, 2, 3, 4] }],
});
check('an unreadable year after the last readable one is kept', block('Year\tv\n2019\t1\n2020\t2\n3020\t3\n'), {
  layout: 'columns', years: [2019, 2020, null], yearCells: ['2019', '2020', '3020'], series: [{ label: 'v', values: [1, 2, 3] }],
});
check('a value without a year between two years is kept', block('2019\t1\n\t2\n2021\t3\n'), {
  layout: 'columns', years: [2019, null, 2021], yearCells: ['2019', '', '2021'], series: [{ label: 'Column B', values: [1, 2, 3] }],
});
check('a total row below the data is not data', block('2019\t1\n2020\t2\nTotal\t3\n'), {
  layout: 'columns', years: [2019, 2020], series: [{ label: 'Column B', values: [1, 2] }],
});
check('the total row is reported', notesOf('2019\t1\n2020\t2\nTotal\t3\n').some((n) => n.includes('below the data') && n.includes('Total')), true);
check('unreadable years are reported with their text', notesOf('2019\t1\n3020\t2\n2021\t3\n').some((n) => n.includes('could not be read') && n.includes('“3020”')), true);
check('a text row without values inside the data is reported', notesOf('2019\t1\nbreak in series\t\n2021\t3\n').some((n) => n.includes('inside the data') && n.includes('break in series')), true);
check('years across: a column with an unreadable year is kept', block('TIME\t2019\t3020\t2021\nEU\t1\t2\t3\n'), {
  layout: 'rows', years: [2019, null, 2021], yearCells: ['2019', '3020', '2021'], series: [{ label: 'EU', values: [1, 2, 3] }],
});

// ── quarterly and monthly data ───────────────────────────────────────────
check('quarter is recognised', [isSubAnnual('2020-Q1'), isSubAnnual('2020Q4'), isSubAnnual('2020M01'), isSubAnnual('2020-12'), isSubAnnual('Q2 2021'), isSubAnnual('Jan 2020')], [true, true, true, true, true, true]);
check('a year or a split year is not a quarter', [isSubAnnual('2020'), isSubAnnual('2017/18'), isSubAnnual('FY2019'), isSubAnnual('2020-13')], [false, false, false, false]);
check('quarterly data are refused with the reason', errorOf('2020-Q1\t5\n2020-Q2\t6\n2020-Q3\t7\n').includes('one value per calendar year'), true);
check('monthly data across are refused with the reason', errorOf('TIME\t2020-01\t2020-02\nEU\t5\t6\n').includes('one value per calendar year'), true);
check('a quarter among years is kept as a row and explained', [
  (block('2019\t1\n2020-Q1\t2\n2021\t3\n') as { yearCells?: string[] | null }).yearCells,
  notesOf('2019\t1\n2020-Q1\t2\n2021\t3\n').some((n) => n.includes('one value per calendar year')),
], [['2019', '2020-Q1', '2021'], true]);
check('the general error says what to copy', errorOf('a\tb\n1\t2\n3\t4\n').startsWith('No years were found'), true);

// ── Eurostat exports with flag columns ───────────────────────────────────
const FLAGGED = 'TIME\t2023\t\t2024\t\t2025\t\nEuropean Union\t47.9\t\t49.4\te\t50.1\t\n';
check('Eurostat wide table with a flag column between the years', block(FLAGGED), {
  layout: 'rows', years: [2023, 2024, 2025], series: [{ label: 'European Union', values: [47.9, 49.4, 50.1] }],
});
check('the flag column is reported, with the flag', notesOf(FLAGGED).some((n) => n.includes('only flags') && n.includes('“e”')), true);
check('Eurostat wide table with a flag after the last year', block('TIME\t2023\t2024\t\nEuropean Union\t47.9\t49.4\tp\n'), {
  layout: 'rows', years: [2023, 2024], series: [{ label: 'European Union', values: [47.9, 49.4] }],
});
check('the flag after the last year is reported too', notesOf('TIME\t2023\t2024\t\nEuropean Union\t47.9\t49.4\tp\n').some((n) => n.includes('only flags')), true);
check('two flag columns, several countries', block('TIME\t2023\t\t2024\t\nEU\t1\tp\t2\t\nDE\t3\t\t4\te\n'), {
  layout: 'rows', years: [2023, 2024], series: [{ label: 'EU', values: [1, 2] }, { label: 'DE', values: [3, 4] }],
});
check('a column without a year that holds numbers is kept, its year to be typed', block('TIME\t2023\t\t2025\nEU\t1\t2\t3\n'), {
  layout: 'rows', years: [2023, null, 2025], yearCells: ['2023', '', '2025'], series: [{ label: 'EU', values: [1, 2, 3] }],
});
check('years down with a flag column: only the values are a series', block('Year\tValue\tFlag\n2019\t1\t\n2020\t2\te\n'), {
  layout: 'columns', years: [2019, 2020], series: [{ label: 'Value', values: [1, 2] }],
});
check('the left-out flag column is reported', notesOf('Year\tValue\tFlag\n2019\t1\t\n2020\t2\te\n').some((n) => n.includes('“Flag”') && n.includes('left out')), true);
check('a column of unreadable text is not taken for flags', block('Year\tValue\n2019\tabout 49\n2020\tabcd\n'), {
  layout: 'columns', years: [2019, 2020], series: [{ label: 'Value', values: ['unreadable', 'unreadable'] }],
});
check('one stray year in a table of text is not a heading of years', block('Name\tSince\nAlpha\t2019\nBeta\t2020\n'), { error: true });

// ── comma-separated text with a heading line ─────────────────────────────
check('comma-separated text with a heading line', block('year,value\n2019,412.5\n2020,398.1\n'), {
  layout: 'columns', years: [2019, 2020], series: [{ label: 'value', values: [412.5, 398.1] }],
});

// ── tables of scenarios (benchmarks from a scenario) ─────────────────────
const table = (text: string) => {
  const r = readScenarioTable(text);
  return 'error' in r ? 'error' : { years: r.years, scenarios: r.scenarios.map((x) => ({ label: x.label, unit: x.unit, values: x.values })) };
};
const twoScenarios = {
  years: [2030, 2040, 2050],
  scenarios: [
    { label: 'Model A · Low', unit: 'Mt CO2/yr', values: { 2030: 1200.5, 2040: 300, 2050: -20 } },
    { label: 'Model B · High', unit: 'Mt CO2/yr', values: { 2030: 1500, 2040: 420, 2050: 15 } },
  ],
};
check('the layout of scenario databases', table('Model\tScenario\tRegion\tVariable\tUnit\t2030\t2040\t2050\nModel A\tLow\tEU27\tEmissions\tMt CO2/yr\t1200.5\t300\t-20\nModel B\tHigh\tEU27\tEmissions\tMt CO2/yr\t1500\t420\t15\n'), twoScenarios);
check('the same table as a .csv file with quoted cells', table('"Model","Scenario","Region","Variable","Unit","2030","2040","2050"\r\n"Model A","Low","EU27","Emissions","Mt CO2/yr",1200.5,300,-20\r\n"Model B","High","EU27","Emissions","Mt CO2/yr",1500,420,15\r\n'), twoScenarios);
check('the same table as a .csv file with semicolons and decimal commas', table('Model;Scenario;Region;Variable;Unit;2030;2040;2050\nModel A;Low;EU27;Emissions;Mt CO2/yr;1200,5;300;-20\nModel B;High;EU27;Emissions;Mt CO2/yr;1500;420;15\n'), twoScenarios);
check('years down, scenarios across', table('Year\tLow\tHigh\n2030\t1200.5\t1500\n2040\t300\t420\n'), {
  years: [2030, 2040], scenarios: [{ label: 'Low', unit: '', values: { 2030: 1200.5, 2040: 300 } }, { label: 'High', unit: '', values: { 2030: 1500, 2040: 420 } }],
});
check('an empty cell stays empty, not zero', table('Scenario\t2030\t2040\nLow\t10\t\n'), { years: [2030, 2040], scenarios: [{ label: 'Low', unit: '', values: { 2030: 10 } }] });
check('a table without years is an error', table('Scenario\tValue\nLow\t10\n'), 'error');

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
