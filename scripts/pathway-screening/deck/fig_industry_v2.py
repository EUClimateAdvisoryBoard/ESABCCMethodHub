"""Industry figure, version 2 (reviewer comments of 1 Dec 2026): evenly spaced time axis 2005-2050; 'EU inventory';
'With existing measures' / 'With additional measures' instead of WEM/WAM; sets spelled out, 'Advisory Board' instead of
ESABCC; ECL +10 % shows only the pathways NOT already in the ECL set; no '2024: 528' label.
Two variants: lines (one line per pathway through its reported years) and dots (values at 2030, 2040, 2050).
Data and harmonisation exactly as in fig_sector.py (sector_dump.json + new_sector.json). AI-compiled - pending Secretariat verification."""
import json, os, numpy as np
import matplotlib.pyplot as plt
from matplotlib.lines import Line2D
H0 = os.path.dirname(os.path.abspath(__file__)); os.chdir(H0)
exec(open('segoe.py').read()); plt.rcParams.update({'font.family': ['Selawik', 'DejaVu Sans'], 'font.size': 9})
SD = json.load(open('sector_dump.json')); NEW = json.load(open('new_sector.json')); TRA = json.load(open('trend.json'))
ROWS = SD['rows'] + NEW; WW = SD['WW']
# REMIND-EU runs on a gross basis for industry: the removals the model books to industry (BECCS, CCS on synthetic fuels,
# carbon stored in plastics) are added back, see remind_gross.py. Other models already report industry gross.
GROSS = json.load(open('remind_gross.json'))['rows']
for r in ROWS:
    g = GROSS.get(str(r['id']))
    if g:
        for y, a_ in g['add_back'].items():
            if r.get(f'industry_{y}') is not None: r[f'industry_{y}'] += a_
HISTS = {'industry': {int(k): v['industry'] for k, v in SD['H'].items()}, 'total': {int(k): v for k, v in SD['HN'].items() if int(k) >= 2005}}
# Member States' projections (WEM/WAM) harmonised to the 2024 inventory, as the pathways are to their base year:
# value(y) x inventory(2024) / projection(2024). This covers both the scope difference (the projections report all of 1.A.2,
# the figure excludes mining, construction and off-road machinery, 18 Mt in 2024) and the projections' older starting data
# (submitted March 2025, so 2024 is a projected year for most Member States).
WWHARM = {}
for _sc in ('WEM', 'WAM'):
    WWHARM[_sc] = HISTS['industry'][2024] / WW[_sc]['industry']['2024']   # WEM 527.5 / 575.6 = 0.916; WAM 527.5 / 572.2 = 0.922
    WW[_sc]['industry'] = {y: v * WWHARM[_sc] for y, v in WW[_sc]['industry'].items()}
YL = {'industry': (0, 950),   # industry axis from 0: all plotted values are positive (REMIND-EU gross)
      'industry_': None, 'total': (-450, 4300)}; UNIT = 'Mt CO₂e'
INK = '#2c2d2d'; TRC = '#f59e2d'; GREY = '#5a5a5a'; ETSC = '#1f4e79'   # ETS cap lines: dark blue, three dash styles
# neutral set names (reviewer comment of 2 Dec 2026: avoid implying legal compliance); in the dots/lines variants the red set
# shows only the pathways not already in the first set
SETS = [('ecl', '#608c95', 'Net zero by 2050, 85–90% cut in 2040, within feasibility limits (6 pathways)', lambda r: r['ecl']),
        ('red', '#b04545', 'Additional pathways with a 10% tolerance on the limits and net GHG ≤ 50 Mt in 2050 (8 pathways)', lambda r: r['red'] and not r['ecl']),
        ('esabcc', '#2e422f', "Net zero by 2050, 90–95% cut in 2040, the Advisory Board's recommended range (9 pathways)", lambda r: r['esabcc'])]
IAMAP = {'S2': 'red', 'LIFE': 'esabcc'}
# neutral set names (reviewer comment: avoid implying legal compliance); criteria are economy-wide
BLAB = {'ecl': 'Net zero by 2050, 85–90% cut in 2040, within feasibility limits (6 pathways)',
        'red': 'As above with a 10% tolerance on the limits and net GHG ≤ 50 Mt in 2050 (14 pathways)',
        'esabcc': "Net zero by 2050, 90–95% cut in 2040, the Advisory Board's recommended range (9 pathways)"}
YRS = (2020, 2030, 2040, 2050)
BOFF = 0.8      # distance between the two sets' dot columns, years
INV_LEGEND = True   # 'EU inventory' in the legend instead of a label on the line (2 Dec 2026)
MEDIAN = False   # median line per dot column (tried and removed, 2 Dec 2026)
BOXES = False   # 'box' mode: True = box-and-whiskers with dots; False = narrow dot columns only (reviewer choice, 2 Dec 2026)
# band variant colours (ESABCC hues, brighter so overlapping areas do not blend to grey); red/teal/green are distinguishable
# for most colour-vision deficiencies by lightness as well as hue, and each area also has its own outline
# full-set names for the range variant (each set shown on its own, so no 'as above'); the 10% set includes the first set
RLAB = {'comb': 'Net zero by 2050, 85–95% cut in 2040, within feasibility limits (15 pathways: 6 + 9)',
        'redx': 'Added by a 10% tolerance on the bioenergy and CO₂ capture limits, net GHG ≤ 50 Mt in 2050 (8 pathways)',
        'ecl': 'Net zero by 2050, 85–90% cut in 2040, within feasibility limits (6 pathways)',
        'red': '85–90% cut in 2040, net GHG ≤ 50 Mt in 2050, feasibility limits with a 10% tolerance (14 pathways)',
        'esabcc': "Net zero by 2050, 90–95% cut in 2040, the Advisory Board's recommended range (9 pathways)"}
BCOL = {'comb': '#3d6f8a', 'redx': '#d0473c', 'ecl': '#2f8ca3', 'red': '#d0473c', 'esabcc': '#5a9a3a'}
TREND2 = False   # average-pace trend line: dropped on 2 Dec 2026 (reviewers agreed to show the regression only)
BASEYR = {2000: 2018}   # Agora publishes 2018 as its base year; sector_dump stores it in the 2020 slot

def draw(mode, ets=False, sk='industry', size=(6.3, 3.9), out=None, rsets=('ecl',), boff=None):
    BOFF_ = BOFF if boff is None else boff
    TR = TRA[sk]; IA = SD['IA'][sk]; HIST = HISTS[sk]; sc_ = (YL[sk][1] - YL[sk][0]) / 1030   # scale of the y range relative to the industry chart
    f, ax = plt.subplots(figsize=size)
    hy = sorted(HIST); ax.plot(hy, [HIST[y] for y in hy], color=INK, lw=2.0, zorder=5, solid_capstyle='round')
    if not INV_LEGEND: ax.text(2010.6, HIST[2011] + 40 * sc_, 'EU inventory', fontsize=8, fontweight='bold', color=INK)
    off = {'ecl': -1.0, 'red': 0.0, 'esabcc': 1.0}; DOTS = {}
    if mode == 'range':   # one or two full sets as a shaded range with its outline only, no individual pathways
        from matplotlib.colors import to_rgba
        RSEL = {'ecl': lambda r: r['ecl'], 'red': lambda r: r['red'], 'esabcc': lambda r: r['esabcc']}   # red = all 14 pathways here
        for lev, key in enumerate(rsets):
            mem = [r for r in ROWS if RSEL[key](r)]
            series = [[(BASEYR.get(r['id'], 2020) if y == 2020 else y, r.get(f'{sk}_{y}')) for y in YRS if r.get(f'{sk}_{y}') is not None] for r in mem]
            series += [[(2020, HIST[2020])] + list(zip((2030, 2040, 2050), IA[s_])) for s_, k in IAMAP.items() if s_ in IA and (k == key or (key == 'red' and k == 'ecl'))]
            series = [p for p in series if len(p) >= 2]
            grid = np.arange(2018, 2051)
            A = np.array([np.interp(grid, [p[0] for p in pts], [p[1] for p in pts], left=np.nan, right=np.nan) for pts in series])
            lo = np.nanmin(A, axis=0); hi = np.nanmax(A, axis=0)
            ax.fill_between(grid, lo, hi, color=tuple(0.70 + 0.30 * x for x in to_rgba(BCOL[key])[:3]), lw=0, zorder=2 + 0.1 * lev)   # opaque tint; later set on top, no colour mixing
            for b_ in (lo, hi): ax.plot(grid, b_, color=BCOL[key], lw=1.1, zorder=3.5)
    if mode == 'band':   # IPCC-style: shaded range across each set (min to max at the reported years), with very fine pathway lines
        # widest set first; each band also gets a thin outline so the three ranges stay readable where they overlap
        # one area per set, each set its own pathways (red = the additional pathways only, as in the dots variant); brighter
        # colours so the overlaps stay readable instead of blending to grey
        # opaque light tints (no alpha blending, which turned the teal/red overlap grey); each set's outline is drawn on top of
        # all fills, so every range stays readable where the areas overlap
        from matplotlib.colors import to_rgb
        tint = lambda c, w: tuple(w + (1 - w) * x for x in to_rgb(c))
        BSETS = [('ecl', BCOL['ecl'], lambda r: r['ecl'], 0), ('red', BCOL['red'], lambda r: r['red'] and not r['ecl'], 1), ('esabcc', BCOL['esabcc'], lambda r: r['esabcc'], 2)]
        for key, col, sel, lev in BSETS:
            mem = [r for r in ROWS if sel(r)]
            series = [[(BASEYR.get(r['id'], 2020) if y == 2020 else y, r.get(f'{sk}_{y}')) for y in YRS if r.get(f'{sk}_{y}') is not None] for r in mem]
            # the EC impact-assessment scenarios report from 2030 only; they are harmonised to the inventory, so they start from the 2020 inventory
            # value here (otherwise the band would jump where they enter in 2030)
            series += [[(2020, HIST[2020])] + list(zip((2030, 2040, 2050), IA[s_])) for s_, k in IAMAP.items() if k == key and s_ in IA]
            series = [p for p in series if len(p) >= 2]   # a pathway needs two reported years to be interpolated
            if not series: continue
            grid = np.arange(2018, 2051)
            interp = [np.interp(grid, [p[0] for p in pts], [p[1] for p in pts], left=np.nan, right=np.nan) for pts in series]
            A = np.array(interp); lo = np.nanmin(A, axis=0); hi = np.nanmax(A, axis=0)
            ax.fill_between(grid, lo, hi, color=tint(col, 0.72), lw=0, zorder=2 + 0.1 * lev)
            for pts in series: ax.plot([p[0] for p in pts], [p[1] for p in pts], color=col, lw=0.3, alpha=0.9, zorder=2.05 + 0.1 * lev)
            for b_ in (lo, hi): ax.plot(grid, b_, color=col, lw=1.0, zorder=3.5)
    if mode == 'box':   # narrow transparent box-and-whiskers side by side per set at 2030/2040/2050 (box 25-75th, whiskers min-max, line median)
        from matplotlib.colors import to_rgba
        RSEL = {'ecl': lambda r: r['ecl'], 'red': lambda r: r['red'], 'esabcc': lambda r: r['esabcc'], 'redx': lambda r: r['red'] and not r['ecl'], 'comb': lambda r: r['ecl'] or r['esabcc']}
        for lev, key in enumerate(rsets):
            mem = [r for r in ROWS if RSEL[key](r)]
            for y in (2030, 2040, 2050):
                v = [r[f'{sk}_{y}'] for r in mem if r.get(f'{sk}_{y}') is not None]
                v += [IA[s_][(y - 2030) // 10] for s_, k in IAMAP.items() if s_ in IA and (k == key or (key == 'red' and k == 'ecl') or (key == 'redx' and k == 'red') or (key == 'comb' and k in ('ecl', 'esabcc')))]
                c = BCOL[key]
                if not BOXES: b = {'boxes': [], 'whiskers': [], 'caps': [], 'medians': []}
                else: b = ax.boxplot([v], positions=[y + (lev - (len(rsets) - 1) / 2) * BOFF_], widths=1.0, whis=(0, 100), patch_artist=True, showfliers=False, manage_ticks=False, zorder=3 + lev)
                for e in b['boxes']: e.set(facecolor=to_rgba(c, 0.35), edgecolor=c, lw=1.2)
                for e in b['whiskers'] + b['caps']: e.set(color=c, lw=1.2)
                for e in b['medians']: e.set(color=c, lw=2.2)
                # individual pathways as small dots, spread narrowly within the box width
                xb = y + (lev - (len(rsets) - 1) / 2) * BOFF_; vs = sorted(v)
                # vertical column; a dot within 10 Mt of the previous one is nudged sideways (alternating), so none is hidden
                dx = []; side = 1; prev = None
                for v_ in vs:
                    if prev is not None and abs(v_ - prev) < 10 * sc_ and (not dx or dx[-1] == 0): side = -side; dx.append(0.22 * side)
                    else: dx.append(0.0)
                    prev = v_
                ax.scatter([xb + d for d in dx], vs, s=(7 if BOXES else 13), facecolor=c, edgecolor='white', lw=0.35, zorder=6 + lev, clip_on=False)
                if MEDIAN and not BOXES: ax.plot([xb - 0.36, xb + 0.36], [np.median(v)] * 2, color=tuple(0.55 * q for q in to_rgba(c)[:3]), lw=1.8, solid_capstyle='butt', zorder=9, clip_on=False)   # median
    if mode == 'flag':   # two groups incl. the tolerance pathways; tolerance pathways shown with a red outline (flagged)
        FLAGC = '#d0473c'
        G = [('ecl', [(r, not r['ecl']) for r in ROWS if r['red']], [('S2', True)]),
             ('esabcc', [(r, False) for r in ROWS if r['esabcc']], [('LIFE', False), ('S3', True)])]
        for lev, (key, mem, ias) in enumerate(G):
            c = BCOL[key]
            for y in (2030, 2040, 2050):
                pts = [(r[f'{sk}_{y}'], fl) for r, fl in mem if r.get(f'{sk}_{y}') is not None]
                pts += [(IA[s_][(y - 2030) // 10], fl) for s_, fl in ias if s_ in IA]
                xb = y + (lev - 0.5) * 2.0
                # non-overlapping placement: dot diameter is about 0.34 years wide and 17 Mt tall at this size; each dot takes the
                # first offset (0, +s, -s, +2s, ...) where it touches no dot already placed
                DX, DY = 0.34 * 7.9 / size[0], 17 * sc_ * 3.95 / size[1]
                placed = []
                for flg, xo in ((False, -0.42), (True, 0.42)):   # unflagged column left, flagged column right
                    for v_ in sorted(v for v, fl in pts if fl == flg):
                        for k in range(0, 9):
                            d = xo + (0 if k == 0 else ((k + 1) // 2) * DX * (1 if k % 2 else -1))
                            if all(abs((xb + d) - (xb + dd)) >= DX or abs(v_ - vv) >= DY for (vv, _), dd in placed): break
                        placed.append(((v_, flg), d))
                for (v_, fl), d in placed:
                    ax.scatter(xb + d, v_, s=12, facecolor=c, edgecolor=(FLAGC if fl else 'white'), lw=(0.9 if fl else 0.3), zorder=7 if fl else 6, clip_on=False)
    if mode == 'dsets':   # dots for chosen full sets (red = all 14 pathways), offsets centred on the year
        RSEL = {'ecl': lambda r: r['ecl'], 'red': lambda r: r['red'], 'esabcc': lambda r: r['esabcc']}
        DCOL = {k: c for k, c, _, _ in SETS}
        offs = {1: [0.0], 2: [-0.6, 0.6]}[len(rsets)]
        for key, o in zip(rsets, offs):
            mem = [r for r in ROWS if RSEL[key](r)]
            pts = [(y, r[f'{sk}_{y}']) for r in mem for y in (2030, 2040, 2050) if r.get(f'{sk}_{y}') is not None]
            pts += [(y, IA[s_][(y - 2030) // 10]) for s_, k in IAMAP.items() if s_ in IA and (k == key or (key == 'red' and k == 'ecl')) for y in (2030, 2040, 2050)]
            for y in (2030, 2040, 2050):
                vals = sorted(v for (yy, v) in pts if yy == y); prev = None; side = 1
                for v in vals:
                    if prev is not None and abs(v - prev) < 12 * sc_: side = -side; dx = 0.3 * side
                    else: dx = 0.0
                    prev = v
                    ax.scatter(y + o + dx, v, s=14, facecolor=DCOL[key], edgecolor='white', lw=0.4, alpha=0.95, zorder=4, clip_on=False)
    for key, col, lab, sel in (SETS if mode not in ('band', 'range', 'dsets', 'box') else []):
        mem = [r for r in ROWS if sel(r)]
        # the first value is the pathway's base year, harmonised to the inventory: 2020 for all except Agora (2000), whose base year is 2018
        series = [[(BASEYR.get(r['id'], 2020) if y == 2020 else y, r.get(f'{sk}_{y}')) for y in YRS if r.get(f'{sk}_{y}') is not None] for r in mem]
        series += [list(zip((2030, 2040, 2050), IA[s])) for s, k in IAMAP.items() if k == key and s in IA]
        for pts in series:
            if mode == 'lines':
                ax.plot([p[0] for p in pts], [p[1] for p in pts], color=col, lw=1.0, alpha=0.85, zorder=3)
            else:
                DOTS.setdefault(key, []).extend(p for p in pts if p[0] >= 2030)
        if mode == 'dots':   # dots closer than 12 Mt in the same set and year alternate left/right by 0.35 yr, so none is hidden
            for y in (2030, 2040, 2050):
                vals = sorted(v for (yy, v) in DOTS.get(key, []) if yy == y); prev = None; side = 1
                for v in vals:
                    if prev is not None and abs(v - prev[0]) < 12 * sc_: side = -prev[1] if prev[1] else 1; dx = 0.35 * side
                    else: dx = 0.0
                    prev = (v, (dx > 0) - (dx < 0) if dx else (1 if prev is None or prev[1] <= 0 else -1) * 0)
                    ax.scatter(y + off[key] + dx, v, s=13, facecolor=col, edgecolor='white', lw=0.4, alpha=0.95, zorder=4, clip_on=False)
    # reference lines: Member States' projections (points at 2024, 2030, 2040, 2050 joined) and the inventory trend
    if ets:   # EU ETS cap cases, part attributed to industry (ETS scope), from ets/ets_industry_cap.json
        EC = json.load(open('ets/ets_industry_cap.json'))['industry_cap']
        for (k, ls) in zip(EC, ('-', (0, (5, 2)), (0, (2, 1.5)))):
            ys = list(range(2030, 2051)); ax.plot(ys, [EC[k][str(y)] for y in ys], color=ETSC, lw=1.3, ls=ls, zorder=3)
        ax.text(2024.6, 20, 'Industry part of\nthe ETS cap\n(ETS installations\nonly: about 55–75%\nof the industry\nemissions shown)', fontsize=6.0, color=ETSC, va='bottom', ha='left', linespacing=1.05)
    for sc, ls in (('WEM', (0, (5, 3))), ('WAM', (0, (1.5, 2)))):
        ys = [2024, 2030, 2040, 2050]; ax.plot(ys, [WW[sc][sk][str(y)] for y in ys], color=GREY, lw=1.2, ls=ls, zorder=3.6)
    th = np.array([2005, 2024]); ax.plot(th, TR['slope'] * th + TR['intercept'], color=TRC, lw=1.1, ls=(0, (3, 2)), zorder=4)   # fit over the inventory years
    ty = np.array([2024, 2050]); ax.plot(ty, TR['slope'] * ty + TR['intercept'], color=TRC, lw=1.4, zorder=2)                     # extrapolation
    # second trend: interpolation between the first and last inventory years (2005, 2024), i.e. the average annual pace, extended to 2050
    IPC = '#8c5a2b'; sl = (HIST[2024] - HIST[2005]) / (2024 - 2005); ip = lambda y: HIST[2024] + sl * (y - 2024)
    if TREND2:
        ax.plot([2005, 2024], [HIST[2005], HIST[2024]], color=IPC, lw=1.0, ls=(0, (3, 2)), zorder=4)
        ax.plot([2024, 2050], [HIST[2024], ip(2050)], color=IPC, lw=1.4, zorder=2)
    lab = [(WW['WEM'][sk]['2050'], 'With existing\nmeasures', GREY), (WW['WAM'][sk]['2050'], 'With additional\nmeasures', GREY), (TR['2050'], 'Trend 2005–2024\n(linear regression)', TRC), (HIST[2024] + (HIST[2024] - HIST[2005]) / 19 * 26, 'Trend: average\npace 2005–2024', '#8c5a2b')][:4 if TREND2 else 3]
    lab.sort()
    for q in range(1, len(lab)):
        gap = 0.068 * (YL[sk][1] - YL[sk][0]) * 3.9 / size[1]
        if lab[q][0] - lab[q - 1][0] < gap: lab[q] = (lab[q - 1][0] + gap, lab[q][1], lab[q][2])
    for v, t, c in lab: ax.text(2052.0, v, t, fontsize=7, color=c, va='center', fontweight='bold', linespacing=1.0)
    ax.axhline(0, color=INK, lw=0.7); ax.set_xlim(2004, 2051.8); ax.set_ylim(*YL[sk])
    ax.set_xticks([2005, 2010, 2015, 2020, 2025, 2030, 2035, 2040, 2045, 2050]); ax.set_ylabel('Mt CO₂e', fontsize=8.5)
    ax.grid(axis='y', color='#ececec'); ax.set_axisbelow(True)
    for s in ('top', 'right'): ax.spines[s].set_visible(False)
    if mode == 'flag':
        h = [Line2D([], [], marker='o', ls='', ms=4.5, mfc=BCOL['ecl'], mec='white', label='85–90% cut in 2040, net zero by 2050 (6 + 8 flagged = 14 pathways)'),
             Line2D([], [], marker='o', ls='', ms=4.5, mfc=BCOL['esabcc'], mec='white', label="90–95% cut in 2040, net zero by 2050 (9 + 1 flagged = 10 pathways)"),
             Line2D([], [], marker='o', ls='', ms=5.5, mfc='white', mec='#d0473c', mew=1.3, label='Flagged: passes only with a 10% tolerance on the limits (net GHG 2050 ≤ 50 Mt)')]
    elif mode == 'box':
        from matplotlib.patches import Patch
        from matplotlib.colors import to_rgba
        h = ([Patch(facecolor=to_rgba(BCOL[k], 0.35), edgecolor=BCOL[k], label=RLAB[k]) for k in rsets] if BOXES else
             [Line2D([], [], marker='o', ls='', ms=4.5, mfc=BCOL[k], mec='white', label=RLAB[k]) for k in rsets] + ([Line2D([], [], color='#444', lw=1.8, label='median of each set (darker line)')] if MEDIAN else []))
        if BOXES: f.text(0.06 + 0.012, 0.012, 'Dots: pathways · box: 25th–75th percentile · line: median · whiskers: lowest and highest pathway', fontsize=6.3, color='#6b6b6b')
    elif mode == 'dsets':
        DCOL = {k: c for k, c, _, _ in SETS}
        h = [Line2D([], [], marker='o', ls='', ms=5, mfc=DCOL[k], mec='white', label=RLAB[k]) for k in rsets]
    elif mode == 'range':
        from matplotlib.patches import Patch
        from matplotlib.colors import to_rgba
        h = [Patch(facecolor=tuple(0.70 + 0.30 * x for x in to_rgba(BCOL[k])[:3]), edgecolor=BCOL[k], label=RLAB[k]) for k in rsets]
    elif mode == 'band':
        from matplotlib.patches import Patch
        from matplotlib.colors import to_rgba
        h = [Patch(facecolor=tuple(0.72 + 0.28 * x for x in to_rgba(BCOL[k])[:3]), edgecolor=BCOL[k], label=l) for k, (_, _, l, _) in zip(('ecl', 'red', 'esabcc'), SETS)]
    else:
        h = [Line2D([], [], color=c, lw=1.6, label=l) if mode == 'lines' else Line2D([], [], marker='o', ls='', ms=5, mfc=c, mec='white', label=l) for _, c, l, _ in SETS]
    if INV_LEGEND: h = [Line2D([], [], color=INK, lw=2.0, label='EU inventory')] + h
    f.legend(handles=h, loc='lower left', bbox_to_anchor=(0.06, 0.035 if mode == 'box' and BOXES else 0.0), ncol=1, frameon=False, fontsize=7.2, handlelength=1.6)
    if ets:
        h2 = [Line2D([], [], color=ETSC, lw=1.3, ls=ls, label=f'ETS cap, industry part: {k}') for k, ls in zip(('Current Directive', 'EC proposal', 'EP compromise'), ('-', (0, (5, 2)), (0, (2, 1.5))))]
        f.legend(handles=h2, loc='lower left', bbox_to_anchor=(0.60, 0.0), ncol=1, frameon=False, fontsize=7.2, handlelength=2.4)
    f.subplots_adjust(left=0.10 * 6.3 / size[0], right=1 - 0.14 * 6.3 / size[0], top=0.97, bottom=(0.04 if INV_LEGEND else 0) + (0.22 if mode == 'flag' else 0.26 if mode not in ('range', 'dsets', 'box', 'flag') else 0.14 + 0.04 * len(rsets) + (0.03 if mode == 'box' else 0)))
    f.savefig(out or (f'f3_industry_v2_{mode}' + ('_ets' if ets else '') + '.png'), dpi=300, facecolor='white'); plt.close(f)
for m in ('lines', 'dots'): draw(m)
draw('dots', ets=True)
draw('band', out='f3_industry_v2_band.png'); draw('band', sk='total', out='f3_total_v2_band.png')
# deck versions (slide aspect about 2:1)
os.makedirs('deck_v2', exist_ok=True)
draw('dots', sk='total', size=(7.9, 3.95), out='deck_v2/f3_total_v2.png')
draw('dots', sk='industry', size=(7.9, 3.95), out='deck_v2/f3_industry_v2.png')
draw('dots', ets=True, sk='industry', size=(7.9, 3.95), out='deck_v2/f3_industry_v2_ets.png')
draw('band', sk='total', size=(7.9, 3.95), out='deck_v2/f3_total_v2_band.png')
draw('band', sk='industry', size=(7.9, 3.95), out='deck_v2/f3_industry_v2_band.png')
for rs in (('ecl',), ('red',), ('esabcc',), ('ecl', 'esabcc')):
    draw('range', rsets=rs, out='f3_industry_v2_range_' + '_'.join(rs) + '.png')
    draw('dsets', rsets=rs, out='f3_industry_v2_dots_' + '_'.join(rs) + '.png')
    draw('range', rsets=rs, size=(7.9, 3.95), out='deck_v2/annex_range_' + '_'.join(rs) + '.png')
    draw('dsets', rsets=rs, size=(7.9, 3.95), out='deck_v2/annex_dots_' + '_'.join(rs) + '.png')
draw('box', rsets=('ecl', 'esabcc'), out='f3_industry_v2_box.png')
draw('box', rsets=('ecl', 'esabcc'), size=(7.9, 3.95), out='deck_v2/f3_industry_v2_box.png')
draw('box', sk='total', rsets=('ecl', 'esabcc'), size=(7.9, 3.95), out='deck_v2/f3_total_v2_box.png')
draw('box', sk='total', rsets=('ecl', 'esabcc'), out='f3_total_v2_box.png')
# decision slides: option A ECL only, B side by side, C together (same column); decision 2: ECL and the 8 added by the tolerance
DS = (7.9, 3.95)
draw('box', rsets=('ecl',), size=(5.4, 5.0), out='deck_v2/dec1_a_ecl_only.png')
draw('box', rsets=('ecl', 'esabcc'), size=(5.4, 5.0), out='deck_v2/dec1_b_side_by_side.png')
draw('box', rsets=('ecl', 'esabcc'), size=(5.4, 5.0), boff=0.0, out='deck_v2/dec1_c_together.png')
draw('box', rsets=('comb',), size=(5.4, 5.0), out='deck_v2/dec1_d_one_set.png')
draw('box', rsets=('ecl', 'redx'), size=DS, out='deck_v2/dec2_tolerance.png')
draw('flag', out='f3_industry_v2_flag.png'); draw('flag', size=(7.9, 3.95), out='deck_v2/f3_industry_v2_flag.png')
print('ok')
