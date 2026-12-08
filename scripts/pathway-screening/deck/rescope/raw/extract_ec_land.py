"""Cropland and grassland of the EC 2040 impact assessment, for the correction pass after the fact-check of the non-REMIND
pathways (finding G-1 of docs-internal/sectors-new-boundaries-nonremind-factcheck-2026-12-08.md). The first extraction
recorded only the LULUCF total of Fig 95; the figure also prints the land categories. This script copies the rows
'Cropland' and 'Grassland' (Annex 8 figures workbook, sheet 'Fig 95', rows 7 and 8) for S2, S3 and LIFE into
sectors_nonremind.csv as eco.of_which.cropland and eco.of_which.grassland, one source cell per row with its locator.
It asserts the row labels, the year header and the scenario header, and replaces rows it wrote before (idempotent).
Usage: <python with openpyxl> -I extract_ec_land.py <scratchpad>   (the session scratchpad that holds the downloaded workbook)
AI-compiled - pending Secretariat verification."""
import csv, os, sys
import openpyxl
S = sys.argv[1].rstrip('/') + '/'; HERE = os.path.dirname(os.path.abspath(__file__)); REL = 'scenario-research/raw_eu/annex8_graphs.xlsx'
ws = openpyxl.load_workbook(S + REL, data_only=True, read_only=True)['Fig 95']
G = {(c.row, c.column_letter): c.value for row in ws.iter_rows(min_row=1, max_row=18, max_col=12) for c in row if c.value is not None}
assert G[(7, 'A')] == 'Cropland' and G[(8, 'A')] == 'Grassland', 'row labels moved'
assert (G[(3, 'B')], G[(3, 'C')], G[(3, 'D')], G[(3, 'H')]) == (2015, 2030, 2040, 2050), 'year header moved'
assert [G[(4, c)] for c in 'DEFGHIJK'] == ['S1', 'S2', 'S3', 'LIFE'] * 2, 'scenario header moved'
COL = {'2421': {'2015': 'B', '2030': 'C', '2040': 'E', '2050': 'I'}, '2422': {'2015': 'B', '2030': 'C', '2040': 'F', '2050': 'J'},
       '2423': {'2015': 'B', '2030': 'C', '2040': 'G', '2050': 'K'}}
SC = {'2421': 'S2', '2422': 'S3', '2423': 'LIFE'}
NOTE = ('Land category of Fig 95 "LULUCF net removal emissions and removals"; part of the "net removals" total (eco). Positive = net source, '
        'negative = net sink. "Emissions and removals include all GHG-emissions from the LULUCF sector and are reported in MtCO2-eq" '
        '(figure note), so GHG of the land category, not CO2 only.')
new = []
for i, cols in COL.items():
    for row, lab, key in ((7, 'Cropland', 'cropland'), (8, 'Grassland', 'grassland')):
        for y, c in cols.items():
            who = 'all scenarios' if y in ('2015', '2030') else 'scenario ' + SC[i]
            new.append({'ID': i, 'sector': 'eco.of_which.' + key, 'year': y, 'value': repr(float(G[(row, c)])), 'unit': 'MtCO2-eq', 'gas_scope': 'LULUCF land category (all GHG)',
                        'variable_as_published': lab, 'file': REL,
                        'locator': f'sheet Fig 95, cell {c}{row} (row label A{row} = "{lab}"; column {c} = year {y}, {who}, header rows 3-4)',
                        'note': ('Published once for all scenarios; repeated here under each ID. ' if y in ('2015', '2030') else '') + NOTE})
p = os.path.join(HERE, 'sectors_nonremind.csv')
rows = list(csv.DictReader(open(p, newline=''))); fields = list(rows[0].keys())
rows = [r for r in rows if r['sector'] not in ('eco.of_which.cropland', 'eco.of_which.grassland')]
out = rows + new                    # published order kept, the new rows at the end
w = csv.DictWriter(open(p, 'w', newline=''), fieldnames=fields, lineterminator='\n'); w.writeheader(); w.writerows(out)
print('rows written', len(new), 'total', len(out))
