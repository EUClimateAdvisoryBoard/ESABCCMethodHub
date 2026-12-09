"""Export the exact values plotted in the sector figures (f3_industry*.png, f3_total*.png): every pathway of the three
sets, 2020-2050, harmonised exactly as in fig_sector.py, plus WEM/WAM and the inventory trend, with set ranges as formulas.
AI-compiled - pending Secretariat verification."""
import json
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter as CL
SD = json.load(open('sector_dump.json')); NEW = json.load(open('new_sector.json')); TR = json.load(open('trend.json'))
ROWS = SD['rows'] + NEW; IA = SD['IA']; WW = SD['WW']; ECIN = {'S2': 'red', 'LIFE': 'esabcc'}
F = 'Arial'; B = Font(name=F, bold=True); N = Font(name=F); H = Font(name=F, bold=True, color='FFFFFF'); HF = PatternFill('solid', fgColor='608C95'); BL = Font(name=F, color='0000FF')
SETS = [('ecl', 'ECL (85-90 %, net <= 0 Mt in 2050)'), ('red', 'ECL +10 % (85-90 %, net <= 50 Mt)'), ('esabcc', 'ESABCC 2040 (90-95 %, net <= 0 Mt)')]
wb = Workbook(); first = True
for sk, title, unit in (('industry', 'Industry', 'Mt CO2e'), ('total', 'EU net GHG', 'Mt CO2e')):
    ws = wb.active if first else wb.create_sheet(); first = False; ws.title = title
    ws.cell(1, 1, f'{title}: values as plotted in the deck sector figure ({unit}, harmonised: model value x inventory(base year) / model(base year))').font = B
    ws.cell(2, 1, 'Source: sector_dump.json + new_sector.json (built from the screening workbook EU_pathway_screening_three_sets.xlsx, sheet Sector values). Blank = pathway does not report the sector. Agora (ID 2000) has no 2020 value: its base year is 2018 (665.7 Mt, equal to the 2018 inventory). AI-compiled - pending Secretariat verification.').font = Font(name=F, italic=True, color='6A6A6A')
    hdr = ['Set', 'ID', 'Model', 'Scenario', '2020', '2030', '2040', '2050']
    for j, h in enumerate(hdr, 1): c = ws.cell(4, j, h); c.font = H; c.fill = HF
    r = 5; spans = {}
    for key, lab in SETS:
        r0 = r
        mem = [x for x in ROWS if x[key]]
        for x in mem:
            vals = [x.get(f'{sk}_{y}') for y in (2020, 2030, 2040, 2050)]
            if x['id'] == 2000: vals[0] = None   # Agora: the stored value is its 2018 base year, not 2020 (see note)
            for j, v in enumerate([lab, x['id'], x['model'], x['scenario']] + vals, 1):
                c = ws.cell(r, j, round(v, 1) if isinstance(v, float) else v); c.font = BL if j >= 5 and v is not None else N
            r += 1
        for s, k_ in ECIN.items():
            if k_ == key and s in IA[sk]:
                v = IA[sk][s]
                for j, val in enumerate([lab, f'EC IA {s}', 'PRIMES-GAINS-GLOBIOM', f'SWD(2024) 63, {s}', None, v[0], v[1], v[2]], 1):
                    c = ws.cell(r, j, val); c.font = BL if j >= 5 and val is not None else N
                r += 1
        spans[key] = (lab, r0, r - 1); r += 1
    r += 1; ws.cell(r, 1, 'Set ranges (formulas)').font = B; r += 1
    for j, h in enumerate(['Set', 'Statistic', '', '', '2020', '2030', '2040', '2050'], 1):
        if h: c = ws.cell(r, j, h); c.font = H; c.fill = HF
    r += 1
    for key, (lab, a, b) in spans.items():
        for st in ('MIN', 'MEDIAN', 'MAX', 'COUNT'):
            ws.cell(r, 1, lab).font = N; ws.cell(r, 2, st.title()).font = N
            for j in range(5, 9):
                col = CL(j); c = ws.cell(r, j, f'=IF(COUNT({col}{a}:{col}{b})=0,"",{st}({col}{a}:{col}{b}))'); c.font = N; c.number_format = '0' if st == 'COUNT' else '#,##0'
            r += 1
    r += 1; ws.cell(r, 1, 'Reference lines').font = B; r += 1
    if sk in WW['WEM']:
        for sc, lab in (('WEM', 'WEM: Member State projections, existing measures'), ('WAM', 'WAM: with additional measures')):
            ws.cell(r, 1, lab).font = N
            for j, y in zip(range(6, 9), ('2030', '2040', '2050')): c = ws.cell(r, j, round(WW[sc][sk][y], 1)); c.font = BL
            r += 1
    if sk in TR:
        ws.cell(r, 1, 'Trend: linear fit to inventory 2005-2024').font = N
        for j, y in zip(range(7, 9), ('2040', '2050')): c = ws.cell(r, j, round(TR[sk][y], 1)); c.font = BL
        r += 1
    ws.column_dimensions['A'].width = 38; ws.column_dimensions['B'].width = 12; ws.column_dimensions['C'].width = 30; ws.column_dimensions['D'].width = 44
    for j in range(5, 9): ws.column_dimensions[CL(j)].width = 10
    ws.freeze_panes = 'E5'
wb.save('Sector_values_by_scenario.xlsx'); print('ok')
