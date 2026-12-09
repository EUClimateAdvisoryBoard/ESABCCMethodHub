"""What the EU ETS cap cases would leave for industry: annual cap (Mt CO2e) x industry's share of ETS emissions in the
selected scenario pathways. Writes ets_industry_cap.json (used by fig_industry_v2.py) and ets_industry_cap.xlsx.

AI-compiled - pending Secretariat verification.

Cap paths (APPROXIMATION, read off the Secretariat's 'ETS cap' chart and scaled to its cumulative budgets):
  all cases: 840 Mt in 2030 (chart).
  Current Directive: linear -90 Mt/yr to 30 Mt in 2039, 10 Mt in 2040, 2 Mt/yr 2041-2045, then 0
                     -> 2031-2040 = 3,520 (table 3,521); 2041-2050 = 10 (table 10).
  EC proposal (default): linear to 460 Mt in 2035 (chart), then linear to e in 2040 and to 0 in the year z;
                     e and z solved so that 2031-2040 = 4,870 and 2041-2050 = 1,039 (table) -> e = 296.7, z = 2048.
  EP compromise: as EC to 2035, then e = 195.0, z = 2047 (2031-2040 = 4,565; 2041-2050 = 592).
Industry share: ets_industry_share.json (Schreyer CCS180 and CCS350, CETO 2024), median of the pathways whose industry ETS
emissions are positive in that year, linear between the 5-year points.
"""
import json, os, statistics as st
H = os.path.dirname(os.path.abspath(__file__))
Y = list(range(2030, 2051))

def path(e2035, e2040, zero, tail=None):
    v = {2030: 840.0}
    for y in range(2031, 2036): v[y] = 840 + (e2035 - 840) * (y - 2030) / 5
    for y in range(2036, 2041): v[y] = e2035 + (e2040 - e2035) * (y - 2035) / 5
    for y in range(2041, 2051): v[y] = max(e2040 * (zero - y) / (zero - 2040), 0.0)
    return v

def solve(b10, b20):
    # 2031-2035 sum is fixed by 840 -> 460; 2036-2040 sum = 2300 - 3 (460 - e) => e; 2041-2050 sum = e (n - 1) / 2 => n
    e = (b10 - 3060 - 920) / 3; n = 2 * b20 / e + 1
    return e, 2040 + n

cur = {y: max(840 - 90 * (y - 2030), 0.0) for y in range(2030, 2040)}; cur[2040] = 10.0
cur.update({y: (2.0 if y <= 2045 else 0.0) for y in range(2041, 2051)})
eEC, zEC = solve(4870, 1039); eEP, zEP = solve(4565, 592)
CAPS = {'Current Directive': cur, 'EC proposal (default)': path(460, eEC, zEC), 'EP compromise': path(460, eEP, zEP)}
TABLE = {'Current Directive': (3521, 10), 'EC proposal (default)': (4870, 1039), 'EP compromise': (4565, 592)}

SH = json.load(open(os.path.join(H, 'ets_industry_share.json')))['share']
pts = {}
for y in (2030, 2035, 2040, 2045, 2050):
    pos = [s[str(y)] if str(y) in s else s[y] for s in SH.values()]
    pos = [x for x in pos if x > 0]
    pts[y] = st.median(pos)
share = {}
for y in Y:
    a = 2030 + 5 * ((y - 2030) // 5); b = min(a + 5, 2050)
    share[y] = pts[a] if a == b else pts[a] + (pts[b] - pts[a]) * (y - a) / 5
OUT = {'cap': {k: {y: round(v[y], 1) for y in Y} for k, v in CAPS.items()}, 'industry_share': {y: round(share[y], 4) for y in Y},
       'industry_cap': {k: {y: round(v[y] * share[y], 1) for y in Y} for k, v in CAPS.items()},
       'check_budgets': {k: {'2031-2040': round(sum(v[y] for y in range(2031, 2041))), '2041-2050': round(sum(v[y] for y in range(2041, 2051))), 'table': TABLE[k]} for k, v in CAPS.items()},
       'industry_budget': {k: {'2031-2040': round(sum(v[y] * share[y] for y in range(2031, 2041))), '2041-2050': round(sum(v[y] * share[y] for y in range(2041, 2051)))} for k, v in CAPS.items()},
       '_note': __doc__.strip()}
json.dump(OUT, open(os.path.join(H, 'ets_industry_cap.json'), 'w'), indent=1)

from openpyxl import Workbook
from openpyxl.styles import Font
wb = Workbook(); ws = wb.active; ws.title = 'ETS cap and industry'
F = 'Arial'; B = Font(name=F, bold=True); N = Font(name=F); BL = Font(name=F, color='0000FF')
ws.cell(1, 1, 'EU ETS cap cases and the part attributed to industry (Mt CO2e). AI-compiled - pending Secretariat verification.').font = B
ws.cell(2, 1, 'Cap: approximation read off the Secretariat ETS-cap chart, scaled to its cumulative budgets (row 30 check). Industry share: median of the selected pathways reporting an ETS split (Schreyer CCS180, CCS350, CETO 2024).').font = Font(name=F, italic=True)
ws.cell(4, 1, 'Year').font = B
for j, y in enumerate(Y): ws.cell(4, 2 + j, y).font = B
r = 5
for k in CAPS:
    ws.cell(r, 1, f'Cap: {k}').font = N
    for j, y in enumerate(Y): c = ws.cell(r, 2 + j, round(CAPS[k][y], 1)); c.font = BL
    r += 1
ws.cell(r, 1, 'Industry share of ETS emissions').font = N
for j, y in enumerate(Y): c = ws.cell(r, 2 + j, round(share[y], 4)); c.font = BL; c.number_format = '0.0%'
sr = r; r += 1
for i, k in enumerate(CAPS):
    ws.cell(r, 1, f'Industry part: {k}').font = B
    for j, y in enumerate(Y):
        col = ws.cell(5 + i, 2 + j).column_letter; c = ws.cell(r, 2 + j, f'={col}{5 + i}*{col}{sr}'); c.font = N; c.number_format = '#,##0'
    r += 1
r += 1; ws.cell(r, 1, 'Cumulative (Mt)').font = B; ws.cell(r, 2, '2031-2040').font = B; ws.cell(r, 3, '2041-2050').font = B; ws.cell(r, 4, 'table 2031-2040').font = B; ws.cell(r, 5, 'table 2041-2050').font = B; r += 1
for i, k in enumerate(CAPS):
    ws.cell(r, 1, f'Cap: {k}').font = N
    ws.cell(r, 2, f'=SUM(C{5 + i}:L{5 + i})').font = N; ws.cell(r, 3, f'=SUM(M{5 + i}:V{5 + i})').font = N
    ws.cell(r, 4, TABLE[k][0]).font = BL; ws.cell(r, 5, TABLE[k][1]).font = BL; r += 1
for i, k in enumerate(CAPS):
    ws.cell(r, 1, f'Industry part: {k}').font = N
    ws.cell(r, 2, f'=SUM(C{sr + 1 + i}:L{sr + 1 + i})').font = N; ws.cell(r, 3, f'=SUM(M{sr + 1 + i}:V{sr + 1 + i})').font = N; r += 1
ws.column_dimensions['A'].width = 40
wb.save(os.path.join(H, 'ets_industry_cap.xlsx'))
print(json.dumps({k: OUT[k] for k in ('check_budgets', 'industry_budget')}, indent=0)); print('share', {y: OUT['industry_share'][y] for y in (2030, 2035, 2040, 2045, 2050)})
print({k: {y: OUT['industry_cap'][k][y] for y in (2030, 2035, 2040, 2045, 2050)} for k in CAPS})
