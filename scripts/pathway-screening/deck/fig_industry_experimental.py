"""Five experimental views of the industry emissions chart (deck annex), using exactly the data of fig_industry_v2.py:
harmonised pathways (REMIND-EU on a gross basis), the EU inventory, Member States' projections harmonised to the 2024
inventory, and the 2005-2024 regression trend.

  E1 pct      reduction below 2005 per pathway at 2030/2040/2050, with the projections and the trend as markers
  E2 pace     average annual reduction each pathway needs per period, against the historical pace
  E3 ladder   one row per pathway: 2030, 2040 and 2050 on one line, sorted by 2040
  E4 budget   cumulative industry emissions 2025-2050 per pathway against the projections and the trend
  E5 fan      percentile fan across all 23 pathways, with the median of each set

Annual values between reported years are linear interpolations (the sources report 5- or 10-year steps; see the
annex table). AI-compiled - pending Secretariat verification."""
import json, os, numpy as np
import matplotlib.pyplot as plt
from matplotlib.lines import Line2D
H0 = os.path.dirname(os.path.abspath(__file__)); os.chdir(H0)
_src = open('fig_industry_v2.py').read().split('def draw')[0]
exec(compile(_src, os.path.join(H0, 'fig_industry_v2.py'), 'exec'))   # ROWS, SD, IA, WW (harmonised), HISTS, TRA, SETS, BCOL, ...
plt.rcParams.update({'font.size': 8.5})
HIST = HISTS['industry']; TR = TRA['industry']; IAI = SD['IA']['industry']; INV05, INV24 = HIST[2005], HIST[2024]
COL = {'ecl': SETS[0][1], 'red': SETS[1][1], 'esabcc': SETS[2][1]}
LAB = {'ecl': '85–90% set (6)', 'red': 'added by the 10% tolerance (8)', 'esabcc': 'Advisory Board 90–95% set (9)'}

def short(r):
    m, s = r['model'], r['scenario']
    s = s.replace('_withICEPhOP', '').replace('bioLim7p5_', '').replace('07_NZ_', '').replace(' [Pre-Release 2023-11-14]', '')
    s = s.replace('Clean Energy Technology Observatory 2025 Scenario', 'CETO 2025').replace('EU Gas Exit Pathway', 'Gas Exit')
    return f'{m.replace("REMIND-EU", "REMIND-EU").split(" (")[0]} · {s}'

# one record per pathway: category (the set that colours it), points {year: value}
P = []
for r in ROWS:
    if not (r['ecl'] or r['red'] or r['esabcc']): continue
    cat = 'ecl' if r['ecl'] else ('red' if r['red'] else 'esabcc')
    pts = {(BASEYR.get(r['id'], 2020) if y == 2020 else y): r[f'industry_{y}'] for y in YRS if r.get(f'industry_{y}') is not None}
    P.append({'name': short(r), 'cat': cat, 'pts': pts})
for s_, cat in (('S2', 'red'), ('LIFE', 'esabcc')):
    P.append({'name': f'EC impact assessment · {s_}', 'cat': cat, 'pts': {2020: HIST[2020], **dict(zip((2030, 2040, 2050), IAI[s_]))}})
assert len(P) == 23, len(P)
GRID = np.arange(2020, 2051)
def annual(pts):
    ys = sorted(pts); return np.interp(GRID, ys, [pts[y] for y in ys], left=np.nan)
for p in P: p['ann'] = annual(p['pts'])
REF = {'With existing measures': {int(y): v for y, v in WW['WEM']['industry'].items()},
       'With additional measures*': {int(y): v for y, v in WW['WAM']['industry'].items()}}
trend = lambda y: TR['slope'] * y + TR['intercept']
def style(ax):
    for s in ('top', 'right'): ax.spines[s].set_visible(False)
    ax.grid(axis='y', color='#ececec'); ax.set_axisbelow(True)
def legend_sets(f, extra=(), y=0.0):
    h = [Line2D([], [], marker='o', ls='', ms=5, mfc=COL[k], mec='white', label=LAB[k]) for k in ('ecl', 'red', 'esabcc')] + list(extra)
    f.legend(handles=h, loc='lower center', bbox_to_anchor=(0.5, y), ncol=min(len(h), 4), frameon=False, fontsize=7.2, handletextpad=0.3, columnspacing=1.2)
def jitter(vals, base, w=0.32):
    order = np.argsort(vals); xs = np.empty(len(vals)); n = len(vals)
    for i, j in enumerate(order): xs[j] = base + (i - (n - 1) / 2) * (2 * w / max(n - 1, 1))
    return xs
def box(ax, v, x, c):
    # box-and-whisker: box 25-75th percentile, whiskers to the lowest and highest pathway, line at the median
    from matplotlib.colors import to_rgb
    b = ax.boxplot([v], positions=[x], widths=0.62, whis=(0, 100), patch_artist=True, showfliers=False, manage_ticks=False)
    for e in b['boxes']: e.set(facecolor=tuple(0.68 + 0.32 * q for q in to_rgb(c)), edgecolor=c, lw=1.1)
    for e in b['whiskers'] + b['caps']: e.set(color=c, lw=1.1)
    for e in b['medians']: e.set(color=c, lw=2.4)
def legend_box(f, extra=()):
    from matplotlib.patches import Patch
    from matplotlib.colors import to_rgb
    h = [Patch(facecolor=tuple(0.68 + 0.32 * q for q in to_rgb(COL[k])), edgecolor=COL[k], label=LAB[k]) for k in ('ecl', 'red', 'esabcc')] + list(extra)
    f.legend(handles=h, loc='lower center', bbox_to_anchor=(0.5, 0.0), ncol=min(len(h), 4), frameon=False, fontsize=7.2, handletextpad=0.4, columnspacing=1.2)
    f.text(0.5, 0.025 + 0.05 * (1 + (len(h) - 1) // 4), 'Box: 25th–75th percentile · line: median · whiskers: lowest and highest pathway', ha='center', fontsize=6.5, color='#6b6b6b')
SIZE = (7.9, 3.95); OUT = 'deck_v2/annex_exp_{}.png'

# ---- E1: % below 2005
f, ax = plt.subplots(figsize=SIZE)
for i, y in enumerate((2030, 2040, 2050)):
    for j, cat in enumerate(('ecl', 'red', 'esabcc')):
        v = [100 * (1 - p['pts'][y] / INV05) for p in P if p['cat'] == cat]
        x0 = i * 4 + j; box(ax, v, x0, COL[cat])
    for (nm, d), mk in zip(REF.items(), ('s', 'D')):
        r = 100 * (1 - d[y] / INV05); ax.scatter(i * 4 + 1, r, marker=mk, s=26, facecolor='white', edgecolor=GREY, lw=1.2, zorder=5)
    ax.scatter(i * 4 + 1, 100 * (1 - trend(y) / INV05), marker='_', s=420, color=TRC, lw=2, zorder=5)
ax.axhline(100 * (1 - INV24 / INV05), color=INK, lw=0.9, ls=(0, (4, 2)))
ax.text(10.9, 100 * (1 - INV24 / INV05) + 1.5, f'2024: {100 * (1 - INV24 / INV05):.0f}% below 2005', ha='right', fontsize=7, color=INK)
ax.set_xticks([1, 5, 9]); ax.set_xticklabels(['2030', '2040', '2050']); ax.set_xlim(-0.8, 10.8); ax.set_ylim(30, 102)
ax.set_ylabel('% below 2005 industry emissions'); style(ax)
legend_box(f, [Line2D([], [], marker='s', ls='', mfc='white', mec=GREY, label='existing measures'),
                Line2D([], [], marker='D', ls='', mfc='white', mec=GREY, label='additional measures*'), Line2D([], [], color=TRC, lw=2, label='trend')])
f.subplots_adjust(left=0.08, right=0.98, top=0.96, bottom=0.25); f.savefig(OUT.format('pct'), dpi=300, facecolor='white'); plt.close(f)

# ---- E2: required annual pace
f, ax = plt.subplots(figsize=SIZE)
PER = [(2024, 2030), (2030, 2040), (2040, 2050)]
for i, (a, b) in enumerate(PER):
    for j, cat in enumerate(('ecl', 'red', 'esabcc')):
        v = [((INV24 if a == 2024 else p['pts'][a]) - p['pts'][b]) / (b - a) for p in P if p['cat'] == cat]
        x0 = i * 4 + j; box(ax, v, x0, COL[cat])
hp = (INV05 - INV24) / 19
ax.axhspan(0, hp, color='#f2f2f2', zorder=0); ax.axhline(hp, color=INK, lw=1.0, ls=(0, (4, 2)))
ax.text(10.9, hp + 0.8, f'average pace 2005–2024: {hp:.0f} Mt per year', ha='right', fontsize=7, color=INK)
ax.set_xticks([1, 5, 9]); ax.set_xticklabels(['2024–2030', '2030–2040', '2040–2050']); ax.set_xlim(-0.8, 10.8)
ax.set_ylabel('Average reduction, Mt CO₂e per year'); style(ax)
ax.text(-0.6, ax.get_ylim()[1] * 0.97, '2024–2030 starts from the 2024 inventory (528 Mt)', fontsize=6.5, color='#6b6b6b', va='top')
legend_box(f)
f.subplots_adjust(left=0.08, right=0.98, top=0.96, bottom=0.21); f.savefig(OUT.format('pace'), dpi=300, facecolor='white'); plt.close(f)

# ---- E3: ladder
f, ax = plt.subplots(figsize=SIZE)
Q = sorted(P, key=lambda p: p['pts'][2040])
for k, p in enumerate(Q):
    v = [p['pts'][y] for y in (2030, 2040, 2050)]; c = COL[p['cat']]
    ax.plot(v, [k] * 3, color=c, lw=0.9, alpha=0.6, zorder=2)
    for vv, a_ in zip(v, (0.35, 0.7, 1.0)): ax.scatter(vv, k, s=15, color=c, alpha=a_, edgecolor='white', lw=0.3, zorder=3)
ax.set_yticks(range(len(Q))); ax.set_yticklabels([p['name'] for p in Q], fontsize=5.6)
for y_, a_ in zip((2030, 2040, 2050), (0.5, 0.8, 1.0)):   # year labels on the top row
    ax.text(Q[-1]['pts'][y_], len(Q) - 1 + 0.45, str(y_), ha='center', va='bottom', fontsize=6, color=COL[Q[-1]['cat']], alpha=a_, fontweight='bold')
for t, p in zip(ax.get_yticklabels(), Q): t.set_color(COL[p['cat']])
for (nm, d), ls in zip(REF.items(), ((0, (5, 3)), (0, (1.5, 2)))): ax.axvline(d[2040], color=GREY, lw=0.9, ls=ls)
ax.axvline(trend(2040), color=TRC, lw=1.1)
ax.text(trend(2040), len(Q) + 0.1, ' trend 2040', color=TRC, fontsize=6.5, va='bottom'); ax.text(REF['With existing measures'][2040], len(Q) + 0.1, ' existing measures 2040', color=GREY, fontsize=6.5, va='bottom')
ax.set_xlabel('Mt CO₂e   (light dot 2030 · mid 2040 · dark 2050; rows sorted by 2040)'); ax.set_xlim(-10, 520); ax.set_ylim(-0.8, len(Q) + 1.0)
for s in ('top', 'right'): ax.spines[s].set_visible(False)
ax.grid(axis='x', color='#ececec'); ax.set_axisbelow(True)
legend_sets(f)
f.subplots_adjust(left=0.30, right=0.98, top=0.95, bottom=0.2); f.savefig(OUT.format('ladder'), dpi=300, facecolor='white'); plt.close(f)

# ---- E4: cumulative 2025-2050
f, ax = plt.subplots(figsize=SIZE)
yrs = np.arange(2025, 2051); sel = (GRID >= 2025)
cum = sorted(((float(np.nansum(p['ann'][sel])) / 1000, p) for p in P), key=lambda t: t[0])
ax.barh(range(len(cum)), [c for c, _ in cum], color=[COL[p['cat']] for _, p in cum], height=0.7)
ax.set_yticks(range(len(cum))); ax.set_yticklabels([p['name'] for _, p in cum], fontsize=5.6)
for t, (_, p) in zip(ax.get_yticklabels(), cum): t.set_color(COL[p['cat']])
def cum_ref(d):
    ys = sorted(d); return float(np.interp(yrs, ys, [d[y] for y in ys]).sum()) / 1000
refs = [('existing measures', cum_ref(REF['With existing measures']), GREY, (0, (5, 3))), ('additional measures*', cum_ref(REF['With additional measures*']), GREY, (0, (1.5, 2))),
        ('trend', float(sum(trend(y) for y in yrs)) / 1000, TRC, '-')]
for k, (nm, v, c, ls) in enumerate(refs):
    ax.axvline(v, color=c, lw=1.1, ls=ls, ymax=0.93); ax.text(v + 0.08, 3.5 + 3.2 * k, f'{nm}: {v:.1f} Gt', color=c, fontsize=6.5, va='center', ha='left',
                                                           bbox=dict(facecolor='white', edgecolor='none', pad=0.6))
ax.set_xlabel('Cumulative industry emissions 2025–2050, Gt CO₂e (annual values interpolated between reported years)')
ax.set_xlim(0, 13.6); ax.set_ylim(-0.8, len(cum) - 0.2); style(ax); ax.grid(axis='x', color='#ececec'); ax.grid(axis='y', visible=False)
legend_sets(f)
f.subplots_adjust(left=0.30, right=0.98, top=0.97, bottom=0.2); f.savefig(OUT.format('budget'), dpi=300, facecolor='white'); plt.close(f)

# ---- E5: percentile fan, all 23 pathways, plus set medians
f, ax = plt.subplots(figsize=SIZE)
A = np.array([p['ann'] for p in P]); m = GRID >= 2020
qs = {q: np.nanpercentile(A, q, axis=0) for q in (0, 10, 25, 50, 75, 90, 100)}
FC = '#6f8f99'
ax.fill_between(GRID, qs[0], qs[100], color=FC, alpha=0.12, lw=0); ax.fill_between(GRID, qs[10], qs[90], color=FC, alpha=0.18, lw=0)
ax.fill_between(GRID, qs[25], qs[75], color=FC, alpha=0.30, lw=0); ax.plot(GRID, qs[50], color='#3a5a63', lw=1.6)
SEL = {'ecl': lambda r: r['ecl'], 'red': lambda r: r['red'], 'esabcc': lambda r: r['esabcc']}
MEMB = {'ecl': [p for p in P if p['cat'] == 'ecl'], 'red': [p for p in P if p['cat'] in ('ecl', 'red')], 'esabcc': [p for p in P if p['cat'] == 'esabcc']}
for k, ls in (('ecl', '-'), ('red', (0, (4, 2))), ('esabcc', '-')):
    ax.plot(GRID, np.nanmedian(np.array([p['ann'] for p in MEMB[k]]), axis=0), color=COL[k], lw=1.3, ls=ls)
hy = sorted(HIST); ax.plot(hy, [HIST[y] for y in hy], color=INK, lw=2.0)
for (nm, d), ls in zip(REF.items(), ((0, (5, 3)), (0, (1.5, 2)))):
    ys = sorted(d); ax.plot(ys, [d[y] for y in ys], color=GREY, lw=1.1, ls=ls)
ax.plot([2005, 2050], [trend(2005), trend(2050)], color=TRC, lw=1.0, alpha=0.8)
ax.set_xlim(2004, 2051); ax.set_ylim(-20, 950); ax.set_ylabel('Mt CO₂e'); style(ax); ax.axhline(0, color=INK, lw=0.6)
from matplotlib.patches import Patch
h = [Patch(color=FC, alpha=0.12, label='all 23: min–max'), Patch(color=FC, alpha=0.30, label='10–90th'), Patch(color=FC, alpha=0.55, label='25–75th'),
     Line2D([], [], color='#3a5a63', lw=1.6, label='median of all'), Line2D([], [], color=COL['ecl'], lw=1.3, label='median 85–90% set'),
     Line2D([], [], color=COL['red'], lw=1.3, ls=(0, (4, 2)), label='median 10% set (14)'), Line2D([], [], color=COL['esabcc'], lw=1.3, label='median Advisory Board set')]
f.legend(handles=h, loc='lower center', ncol=4, frameon=False, fontsize=6.8, bbox_to_anchor=(0.5, 0.0))
ax.text(2010.6, HIST[2011] + 40, 'EU inventory', fontsize=7.5, fontweight='bold', color=INK)
f.subplots_adjust(left=0.08, right=0.98, top=0.96, bottom=0.22); f.savefig(OUT.format('fan'), dpi=300, facecolor='white'); plt.close(f)
print('ok', {p['name']: round(float(np.nansum(p['ann'][sel])) / 1000, 2) for p in P[:3]})
# numbers for the slide headlines (printed, not typed by hand)
pace = {pr: [((INV24 if pr[0] == 2024 else p['pts'][pr[0]]) - p['pts'][pr[1]]) / (pr[1] - pr[0]) for p in P] for pr in PER}
print('STATS', json.dumps({'hist_pace': round(hp, 1), 'pace': {f'{a}-{b}': [round(min(v), 1), round(max(v), 1), round(float(np.median(v)), 1)] for (a, b), v in pace.items()},
      'cum_pathways': [round(cum[0][0], 1), round(cum[-1][0], 1)], 'cum_refs': {nm: round(v, 1) for nm, v, _, _ in refs},
      'pct2040': [round(100 * (1 - max(p['pts'][2040] for p in P) / INV05)), round(100 * (1 - min(p['pts'][2040] for p in P) / INV05))],
      'pct2040_refs': {nm: round(100 * (1 - d[2040] / INV05)) for nm, d in REF.items()}, 'trend2040': round(100 * (1 - trend(2040) / INV05))}))
