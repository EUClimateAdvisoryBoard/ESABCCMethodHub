"""Alternative illustration for the Table 3 indicators: how much bigger each quantity is in 2040 than today, one dot per
ECL pathway (log scale, today = 1). Today = latest statistic (Eurostat 2024 unless noted). Pathway values from *_tiles.csv.
AI-compiled - pending Secretariat verification."""
import csv, os
import matplotlib.pyplot as plt
from matplotlib.lines import Line2D
plt.rcParams.update({'font.family': ['Inter', 'DejaVu Sans'], 'font.size': 9})
H = os.path.dirname(os.path.abspath(__file__))
V = {}
for f in ('remind_tiles.csv', 'jrc_tiles.csv', 'ecagora_tiles.csv'):
    for r in csv.DictReader(open(os.path.join(H, f), encoding='utf-8')):
        try: V[(r['item'], r['ID'], r['year'])] = float(r['value'])
        except ValueError: pass
FAM = {'779': 'REMIND', '1266': 'REMIND', '1275': 'REMIND', '3162': 'REMIND', '2400': 'CETO (JRC)', '2000': 'Agora'}
COL = {'REMIND': '#2f6f7e', 'CETO (JRC)': '#d08a2e', 'Agora': '#7b5ea7'}   # CVD note: teal / orange / purple differ in lightness; also marker shape
MK = {'REMIND': 'o', 'CETO (JRC)': 's', 'Agora': 'D'}
EXCL = {('bio_primary', '2000')}   # Agora includes waste: different quantity
# (need, label, tile key, today value, unit, today source)
ROWS = [('(1) Demand', 'Final electricity use', 'elec_use', 2394, 'TWh', 'Eurostat 2024'),
        ('(3) Industrial facilities', 'Solar capacity', 'solar_cap', 307, 'GW', 'Eurostat 2024'),
        ('(3) Industrial facilities', 'Wind capacity', 'wind_cap', 231, 'GW', 'Eurostat 2024'),
        ('(3) Industrial facilities', 'Electrolyser capacity', 'electrolyser_cap', 0.3, 'GW', 'ACER 2025'),
        ('(3) Industrial facilities', 'Secondary (scrap) steel', 'scrap_steel', 57, 'Mt', 'EUROFER 2023'),
        ('(5) Low-carbon electricity', 'Electricity generation', 'elec_gen', 2829, 'TWh', 'Eurostat 2024'),
        ('(6) Raw materials', 'Primary bioenergy', 'bio_primary', 6.0, 'EJ', 'Eurostat 2024')]
f, ax = plt.subplots(figsize=(6.3, 3.9)); ax.set_xscale('log')
for i, (need, lab, key, today, unit, src) in enumerate(ROWS):
    y = len(ROWS) - 1 - i
    vals = [(FAM[p], V[(key, p, '2040')] / today) for p in FAM if (key, p, '2040') in V and (key, p) not in EXCL]
    xs = [v for _, v in vals]
    ax.plot([min(xs), max(xs)], [y, y], color='#c9d6d9', lw=6, solid_capstyle='round', zorder=1)
    for fam, x in vals: ax.scatter(x, y, s=34, marker=MK[fam], color=COL[fam], edgecolor='white', lw=0.6, zorder=3)
    rng = f"×{min(xs):.1f}–{max(xs):.1f}" if max(xs) < 20 else f"×{min(xs):.0f}–{max(xs):.0f}"
    ax.text(max(xs) * 1.25, y, f'{rng}  (n={len(xs)})', va='center', fontsize=8)
    ax.text(-0.03, y, f'{lab}\n{today:,g} {unit} today ({src})', va='center', ha='right', fontsize=7.6, transform=ax.get_yaxis_transform())
ax.axvline(1, color='#2c2d2d', lw=0.9); ax.text(1.08, len(ROWS) - 0.35, 'today = 1', ha='left', fontsize=7.5)
ax.set_xlim(0.8, 6000); ax.set_ylim(-0.6, len(ROWS) - 0.2); ax.set_yticks([])
ax.set_xticks([1, 2, 5, 10, 100, 1000]); ax.set_xticklabels(['1', '2', '5', '10', '100', '1,000'])
ax.set_xlabel('2040 value as a multiple of today (log scale); one marker per ECL pathway', fontsize=8)
for s in ('top', 'right', 'left'): ax.spines[s].set_visible(False)
ax.legend(handles=[Line2D([], [], marker=MK[k], color=COL[k], ls='', ms=6, label=k) for k in COL], loc='lower right', frameon=False, fontsize=7.5)
f.subplots_adjust(left=0.40, right=0.97, top=0.97, bottom=0.14)
f.savefig(os.path.join(H, 'Fig_scaleup_2040.png'), dpi=300, facecolor='white'); print('ok')
