"""Six small sector charts for the one-pager: 2024 inventory, then each pathway of the
85-90 % and 90-95 % sets as dots in 2040 and 2050, with a median tick per set.

AI-compiled — pending Secretariat verification.

Values: deck/rescope/values.json (sector deck, new system boundaries), restricted to the
pathways with in_ecl / in_esabcc2040 in screen-result-2026-11-24.csv (6 and 9, no tolerance).
Inventory 2024: deck/rescope/stats.json (inv2024_new). Output: onepager/fig_sectors_mini.png.
"""
import csv, glob, json, os, statistics
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager
from matplotlib.lines import Line2D
HERE = os.path.dirname(os.path.abspath(__file__)); PS = os.path.join(HERE, '..')
for p in glob.glob('/root/.fonts/Selawik*.ttf'): font_manager.fontManager.addfont(p)
plt.rcParams.update({'font.family': ['Selawik', 'DejaVu Sans'], 'font.size': 7})
rows = list(csv.DictReader(open(os.path.join(PS, 'screen-result-2026-11-24.csv'))))
SETS = [('85–90% set', '#004B7F', [r['ID'] for r in rows if r['in_ecl'] == 'True']),
        ('90–95% set', '#00928F', [r['ID'] for r in rows if r['in_esabcc2040'] == 'True'])]
assert [len(s[2]) for s in SETS] == [6, 9]
VAL = json.load(open(os.path.join(PS, 'deck/rescope/values.json')))
STA = json.load(open(os.path.join(PS, 'deck/rescope/stats.json')))
SECTORS = [('supply', 'Energy supply', 'Mt CO₂'), ('industry', 'Industry', 'Mt CO₂e'), ('buildings', 'Built environment', 'Mt CO₂'),
           ('mobility', 'Mobility', 'Mt CO₂'), ('agri', 'Agrifood', 'Mt CO₂e'), ('eco', 'Ecosystems', 'Mt CO₂')]
INK = '#2c2d2d'
f, axs = plt.subplots(1, 6, figsize=(10.9, 1.6))
for ax, (sk, name, unit) in zip(axs.flat, SECTORS):
    inv = STA[sk]['inv2024_new']
    ax.bar(0, inv, width=0.55, color='#C9CED3', zorder=2)
    ax.text(0, inv, f'{inv:,.0f}', ha='center', va='bottom' if inv >= 0 else 'top', fontsize=6, color='#5B6B7B')
    for xi, y in ((1.4, 2040), (2.6, 2050)):
        for k, (lab, col, ids) in enumerate(SETS):
            xs = sorted(VAL[i][f'{sk}_{y}'] for i in ids if VAL[i].get(f'{sk}_{y}') is not None)
            x0 = xi + (-0.2 if k == 0 else 0.2)
            ax.scatter([x0] * len(xs), xs, s=9, color=col, edgecolor='white', lw=0.3, zorder=4)
            if xs: ax.plot([x0 - 0.15, x0 + 0.15], [statistics.median(xs)] * 2, color=col, lw=1.6, zorder=5)
    lo = min(0, inv, *[VAL[i].get(f'{sk}_{y}') or 0 for _, _, ids in SETS for i in ids for y in (2040, 2050)])
    hi = max(0, inv, *[VAL[i].get(f'{sk}_{y}') or 0 for _, _, ids in SETS for i in ids for y in (2040, 2050)])
    pad = 0.12 * (hi - lo); ax.set_ylim(lo - (pad if lo < 0 else 0), hi + pad)
    ax.axhline(0, color=INK, lw=0.6, zorder=3)
    ax.set_xticks([0, 1.4, 2.6], ['2024', '2040', '2050']); ax.set_xlim(-0.5, 3.0)
    ax.set_title(f'{name}  ', loc='left', fontsize=7.6, fontweight='bold', color=INK, pad=3)
    ax.text(1.0, 1.02, unit, transform=ax.transAxes, ha='right', va='bottom', fontsize=6, color='#6B7785')
    for s_ in ('top', 'right'): ax.spines[s_].set_visible(False)
    ax.spines['bottom'].set_visible(False); ax.tick_params(length=0, labelsize=6.3, colors='#3D5265')
    ax.grid(axis='y', color='#E6E7E8', lw=0.5, zorder=0)
h = [plt.Rectangle((0, 0), 1, 1, color='#C9CED3', label='EU inventory 2024')] + \
    [Line2D([], [], marker='o', ls='', ms=3.5, mfc=c, mec='white', label=f'{l}: pathways') for l, c, _ in SETS] + \
    [Line2D([], [], color='#555', lw=1.6, label='median of each set')]
f.legend(handles=h, loc='lower center', ncol=4, frameon=False, fontsize=6.5, bbox_to_anchor=(0.5, -0.03), handlelength=1.4)
f.subplots_adjust(left=0.035, right=0.995, top=0.85, bottom=0.27, wspace=0.38)
f.savefig(os.path.join(HERE, 'fig_sectors_mini.png'), dpi=300)
print('written fig_sectors_mini.png')
