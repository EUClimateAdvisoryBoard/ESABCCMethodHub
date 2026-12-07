"""Mini illustrations for the three options on the second Board slide (zoomed in on 2024-2050, no legend):
A only the 85-90% set; B both sets side by side; C 85-90% in the chapter, 90-95% in an annex (two small panels).
Data and harmonisation exactly as in fig_industry_v2.py (imported, not copied). AI-compiled - pending Secretariat verification."""
import os, numpy as np
import matplotlib.pyplot as plt
H0 = os.path.dirname(os.path.abspath(__file__)); os.chdir(H0)
exec(compile(open('fig_industry_v2.py').read().split('def draw')[0], os.path.join(H0, 'fig_industry_v2.py'), 'exec'))
plt.rcParams.update({'font.size': 10})
HI = HISTS['industry']; IAI = SD['IA']['industry']; TRI = TRA['industry']
SEL = {'ecl': lambda r: r['ecl'], 'esabcc': lambda r: r['esabcc']}
def vals(key, y):
    v = [r[f'industry_{y}'] for r in ROWS if SEL[key](r) and r.get(f'industry_{y}') is not None]
    return v + [IAI[s][(y - 2030) // 10] for s, k in IAMAP.items() if k == key and s in IAI]
def panel(ax, keys, title=None):
    hy = [y for y in sorted(HI) if y >= 2015]; ax.plot(hy, [HI[y] for y in hy], color=INK, lw=1.6)
    ax.plot([2024, 2050], [TRI['slope'] * 2024 + TRI['intercept'], TRI['2050']], color=TRC, lw=1.0)
    for sc, ls in (('WEM', (0, (4, 2))), ('WAM', (0, (1, 1.5)))):
        ys = [2024, 2030, 2040, 2050]; ax.plot(ys, [WW[sc]['industry'][str(y)] for y in ys], color=GREY, lw=0.8, ls=ls)
    for lev, k in enumerate(keys):
        off = (lev - (len(keys) - 1) / 2) * 1.6
        for y in (2030, 2040, 2050):
            v = sorted(vals(k, y)); ax.scatter([y + off] * len(v), v, s=16, color=BCOL[k], edgecolor='white', lw=0.3, zorder=4, clip_on=False)
    ax.set_xlim(2015, 2052); ax.set_ylim(0, 700); ax.set_xticks([2020, 2030, 2040, 2050]); ax.set_yticks([0, 300, 600])
    for s in ('top', 'right'): ax.spines[s].set_visible(False)
    ax.tick_params(length=2, pad=1); ax.grid(axis='y', color='#ececec'); ax.set_axisbelow(True)
    if title: ax.set_title(title, fontsize=10, loc='left', pad=2, color='#3b3b3b')
for name, keys in (('mini_A_ecl_only', ['ecl']), ('mini_B_side_by_side', ['ecl', 'esabcc'])):
    f, ax = plt.subplots(figsize=(3.6, 4.7)); panel(ax, keys)
    f.subplots_adjust(left=0.11, right=0.98, top=0.95, bottom=0.08); f.savefig(f'deck_v2/{name}.png', dpi=300, facecolor='white'); plt.close(f)
f, (a1, a2) = plt.subplots(1, 2, figsize=(3.6, 4.7), gridspec_kw={'width_ratios': [1.6, 1]})
panel(a1, ['ecl'], 'Chapter'); panel(a2, ['esabcc'], 'Annex'); a2.set_xlim(2025, 2052); a2.set_xticks([2030, 2050]); a2.set_yticklabels([])
f.subplots_adjust(left=0.11, right=0.98, top=0.94, bottom=0.08, wspace=0.12); f.savefig('deck_v2/mini_C_chapter_annex.png', dpi=300, facecolor='white'); plt.close(f)
print('ok')
