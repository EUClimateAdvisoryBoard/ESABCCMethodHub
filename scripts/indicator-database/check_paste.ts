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
import { canonical, inferDecimal, readBlock, readCell, yearOf, type PastedBlock } from '../../src/lib/indicator-database/paste';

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
    series: b.series.map((s) => ({ label: s.label, values: s.cells.map((c) => num(c, dec?.decimal)) })),
  };
};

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

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
