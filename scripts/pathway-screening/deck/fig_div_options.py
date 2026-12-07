"""Illustrations of the five options for the limited model diversity (meeting deck, question 3). Industry emissions in 2040
of the 85-90% and 90-95% sets, as in the main chart (harmonised; REMIND-EU gross). Options 1-4 use the pathway values;
option 5 (cross-check) is schematic: the external study marker has no value. AI-compiled - pending Secretariat verification."""
import os, numpy as np, pandas as pd
import matplotlib.pyplot as plt
H0 = os.path.dirname(os.path.abspath(__file__)); os.chdir(H0)
exec(compile(open('fig_industry_v2.py').read().split('def draw')[0], os.path.join(H0, 'fig_industry_v2.py'), 'exec'))
plt.rcParams.update({'font.size': 12})
SCR = pd.read_csv(os.path.join(os.path.dirname(H0), 'screen-result-2026-11-24.csv')).set_index('ID')
fam = lambda m: ('REMIND' if str(m).startswith('REMIND') else 'POTEnCIA' if str(m).startswith('POTEnCIA') else 'PRIMES' if str(m).startswith('PRIMES')
                 else 'TIMES' if 'TIMES' in str(m) else 'Agora' if str(m).startswith('Agora') else str(m))
FC = {'REMIND': '#2f8ca3', 'POTEnCIA': '#e7b33a', 'PRIMES': '#d0473c', 'TIMES': '#8a5fa0', 'Agora': '#5a9a3a'}
IAI = SD['IA']['industry']; IAID = {2421: 'S2', 2423: 'LIFE'}
def val(i):
    if i in IAID: return IAI[IAID[i]][1]
    r = [x for x in ROWS if x['id'] == i]; return r[0]['industry_2040'] if r else None
T = lambda c: SCR[c].astype(str) == 'True'
MAIN = [(i, fam(SCR.loc[i, 'model']), str(SCR.loc[i, 'src'])) for i in SCR.index[T('in_ecl') | T('in_esabcc2040')]]
ADD = [(i, fam(SCR.loc[i, 'model'])) for i in SCR.index[T('in_ecl_plus10') & ~T('in_ecl')]]
MAIN = [(i, f, s, val(i)) for i, f, s in MAIN if val(i) is not None]; ADD = [(i, f, val(i)) for i, f in ADD if val(i) is not None]
def frame(ax, title):
    ax.set_title(title, fontsize=15, fontweight='bold', loc='left', color='#2c2d2d'); ax.set_ylim(0, 280)
    for s in ('top', 'right'): ax.spines[s].set_visible(False)
    ax.grid(axis='y', color='#ececec'); ax.set_axisbelow(True)
def jit(n, w=0.18): return np.linspace(-w, w, n) if n > 1 else np.zeros(1)
f, axs = plt.subplots(1, 5, figsize=(17, 5.2), sharey=True)
# 1 label by family
ax = axs[0]; fams = [k for k in FC if any(m[1] == k for m in MAIN)]
for x, k in enumerate(fams):
    v = [m[3] for m in MAIN if m[1] == k]; ax.scatter(x + jit(len(v)), v, s=46, color=FC[k], edgecolor='white', lw=0.5, zorder=3)
ax.set_xticks(range(len(fams))); ax.set_xticklabels(fams, rotation=35, ha='right'); frame(ax, '1 · Label by model'); ax.set_ylabel('Industry 2040, Mt CO₂e')
# 2 widen with the tolerance set
ax = axs[1]; v = [m[3] for m in MAIN]; a = [m[2] for m in ADD]
ax.scatter(np.zeros(len(v)) + jit(len(v)), v, s=40, color='#608c95', edgecolor='white', lw=0.5, zorder=3)
ax.scatter(np.ones(len(a)) + jit(len(a)), a, s=40, color=[FC[m[1]] for m in ADD], edgecolor='white', lw=0.5, zorder=3)
ax.set_xticks([0, 1]); ax.set_xticklabels(['main sets', '+ added by\n10% tolerance']); ax.set_xlim(-0.6, 1.6); frame(ax, '2 · Widen')
# 3 balance: one value (median) per family
ax = axs[2]
for x, k in enumerate(fams):
    vv = [m[3] for m in MAIN if m[1] == k]
    ax.scatter([x] * len(vv), vv, s=26, color=FC[k], alpha=0.25, zorder=2); ax.scatter(x, np.median(vv), s=170, marker='D', color=FC[k], edgecolor='white', zorder=3)
ax.set_xticks(range(len(fams))); ax.set_xticklabels(fams, rotation=35, ha='right'); frame(ax, '3 · Balance')
ax.text(0.02, 0.98, '◆ one value per model', transform=ax.transAxes, va='top', fontsize=11, color='#3b3b3b')
# 4 test without the REMIND 3.2 runs of the 2023 advice
ax = axs[3]; allv = [m[3] for m in MAIN]; wo = [m[3] for m in MAIN if m[2] != 'ESABCC']
for x, (vv, lab) in enumerate(((allv, f'all\n({len(allv)})'), (wo, f'without 2023\nadvice runs ({len(wo)})'))):
    ax.plot([x, x], [min(vv), max(vv)], color='#608c95', lw=10, solid_capstyle='butt', alpha=0.45); ax.scatter(x, np.median(vv), s=120, color='#2c2d2d', zorder=3)
ax.set_xticks([0, 1]); ax.set_xticklabels([f'all ({len(allv)})', f'without 2023\nadvice runs ({len(wo)})']); ax.set_xlim(-0.6, 1.6); frame(ax, '4 · Test')
ax.text(0.02, 0.98, 'bar: range · dot: median', transform=ax.transAxes, va='top', fontsize=11, color='#3b3b3b')
# 5 cross-check (schematic)
ax = axs[4]; ax.plot([0, 0], [min(allv), max(allv)], color='#608c95', lw=10, solid_capstyle='butt', alpha=0.45)
ax.scatter([0.8], [np.median(allv) * 1.25], s=160, marker='D', facecolor='white', edgecolor='#f26119', lw=2, zorder=3)
ax.text(0.95, np.median(allv) * 1.25, 'industry study\noutside the set\n(schematic)', va='center', fontsize=11, color='#f26119')
ax.set_xticks([0]); ax.set_xticklabels(['main sets']); ax.set_xlim(-0.6, 2.2); frame(ax, '5 · Cross-check')
f.subplots_adjust(left=0.05, right=0.99, top=0.9, bottom=0.2, wspace=0.18)
f.savefig('deck_v2/meet_div_options.png', dpi=300, facecolor='white'); plt.close(f)
print('ok', len(MAIN), len(ADD), len(wo))
