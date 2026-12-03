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
TEAL, LIGHT, DARK = '#608c95', '#a9c4c9', '#2c2d2d'   # ESABCC teal palette (as in the chapter figures)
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
    xs = sorted(v for _, v in vals); md = xs[len(xs) // 2] if len(xs) % 2 else (xs[len(xs) // 2 - 1] * xs[len(xs) // 2]) ** 0.5
    ax.plot([xs[0], xs[-1]], [y, y], color=TEAL, lw=9, solid_capstyle='butt', zorder=2)          # range across the ECL pathways
    ax.plot([md, md], [y - 0.16, y + 0.16], color=DARK, lw=1.6, zorder=3)                       # median
    rng = f"×{xs[0]:.1f}–{xs[-1]:.1f}" if xs[-1] < 20 else f"×{xs[0]:.0f}–{xs[-1]:.0f}"
    ax.text(xs[-1] * 1.25, y, rng, va='center', fontsize=8, color=DARK)
    ax.text(-0.03, y, f'{lab}\n{today:,g} {unit} today ({src})', va='center', ha='right', fontsize=7.6, transform=ax.get_yaxis_transform())
ax.axvline(1, color=DARK, lw=0.9); ax.text(1.08, len(ROWS) - 0.35, 'today = 1', ha='left', fontsize=7.5)
ax.set_xlim(0.8, 6000); ax.set_ylim(-0.6, len(ROWS) - 0.2); ax.set_yticks([])
ax.set_xticks([1, 2, 5, 10, 100, 1000]); ax.set_xticklabels(['1', '2', '5', '10', '100', '1,000'])
ax.set_xlabel('2040 value as a multiple of today (log scale)', fontsize=8)
for s in ('top', 'right', 'left'): ax.spines[s].set_visible(False)
ax.legend(handles=[Line2D([], [], color=TEAL, lw=7, label='Range across the selected scenario pathways, 2040'), Line2D([], [], color=DARK, lw=1.6, marker='|', ls='', ms=9, label='Median')], loc='upper center', bbox_to_anchor=(0.5, -0.17), ncol=2, frameon=False, fontsize=7.5, handlelength=2.2, columnspacing=2.0)
f.subplots_adjust(left=0.40, right=0.97, top=0.97, bottom=0.24)
f.savefig(os.path.join(H, 'Fig_scaleup_2040.png'), dpi=300, facecolor='white'); print('ok')
