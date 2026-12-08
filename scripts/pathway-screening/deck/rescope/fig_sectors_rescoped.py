"""Six sector charts on the new system boundaries (relative to PGR 1.0), for the 85-90% and 90-95% pathway sets with the
10% tolerance pathways included and flagged. AI-compiled - pending Secretariat verification.

Boundary changes and how they are applied
  Energy supply  BECCS included: model supply CO2 is already reported net of BECCS (REMIND) -> no change.
  Industry       waste and industrial carbon management (BECCS, DACCS) included:
                 inventory  = old industry + CRF 5 (waste, GHG);
                 pathways   = industry net of the removals the model books to industry (REMIND-EU: the gross add-back of
                              remind_gross.json is removed again) + waste GHG harmonised to CRF 5 in 2020 (ratio) + DACCS as reported.
  Buildings      no change.
  Mobility       energy emissions from agriculture/fisheries excluded: the deck's mobility is CRF 1.A.3 only -> no change.
  Agrifood       + agricultural soils (CRF 4.B cropland, 4.C grassland, CO2) + agriculture/fisheries energy (CRF 1.A.4.c, GHG):
                 inventory re-scoped; the pathways do not report these components separately -> shown on the old scope.
  Ecosystems     - agricultural soils (CRF 4.B, 4.C CO2): inventory re-scoped; pathways not split -> old scope.
Pathway sector values: sector_dump.json (harmonised per sector to the 2020 inventory). Components: components.json
(REMIND 3.2 from the IIASA eu-climate-advisory-board database; REMIND-EU from Schreyer et al. 2024, 2025 .mif files;
REMIND 2.1 from the ECEMF csv). Inventory: ../sector_dump.json (old scopes) + inventory_extra.json (Eurostat env_air_gge)."""
import json, os
import matplotlib.pyplot as plt, numpy as np
from matplotlib.lines import Line2D
H = os.path.dirname(os.path.abspath(__file__)); DK = os.path.dirname(H); os.chdir(DK)
exec(open('segoe.py').read()); plt.rcParams.update({'font.family': ['Selawik', 'DejaVu Sans'], 'font.size': 9})
SD = json.load(open('sector_dump.json')); ROWS = SD['rows'] + json.load(open('new_sector.json'))
GROSS = json.load(open('remind_gross.json'))['rows']; COMP = json.load(open(os.path.join(H, 'components.json')))
INVX = json.load(open(os.path.join(H, 'inventory_extra.json')))
HIST = {int(k): v for k, v in SD['H'].items()}; YRS = range(2005, 2025)
inv = lambda k: {y: HIST[y][k] for y in YRS if y in HIST}
X = lambda k: {int(y): v for y, v in INVX[k].items()}
INV_OLD = {k: inv(k) for k in ('supply', 'industry', 'mobility', 'buildings', 'agri', 'eco')}
INV_NEW = dict(INV_OLD)
INV_NEW['industry'] = {y: INV_OLD['industry'][y] + X('CRF5_GHG')[y] for y in INV_OLD['industry']}
INV_NEW['agri'] = {y: INV_OLD['agri'][y] + X('CRF1A4C_GHG')[y] + X('CRF4B_CO2')[y] + X('CRF4C_CO2')[y] for y in INV_OLD['agri']}
INV_NEW['eco'] = {y: INV_OLD['eco'][y] - X('CRF4B_CO2')[y] - X('CRF4C_CO2')[y] for y in INV_OLD['eco']}
W20 = X('CRF5_GHG')[2020]

def industry_new(r, y):
    v = r.get(f'industry_{y}')
    if v is None: return None
    c = COMP.get(str(r['id']))
    if c is None: return None
    g = GROSS.get(str(r['id']))
    net = v - (g['add_back'][str(y)] if g and str(y) in g['add_back'] else 0.0)
    w20, wy = c['2020'].get('waste'), c[str(y)].get('waste')
    waste = wy * W20 / w20 if (w20 and wy is not None) else 0.0
    return net + waste + c[str(y)].get('daccs', 0.0)

SECT = [('supply', 'Energy supply', 'CO₂; BECCS included (as reported by the models): no change', False),
        ('industry', 'Industry', 'GHG; now incl. waste and industrial carbon management (BECCS, DACCS)', True),
        ('buildings', 'Built environment', 'CO₂; no change', False),
        ('mobility', 'Mobility', 'CO₂; agriculture/fisheries energy excluded (already the case)', False),
        ('agri', 'Agrifood', 'now incl. agricultural soils and agriculture/fisheries energy', True),
        ('eco', 'Ecosystems', 'CO₂; now excl. agricultural soils', True)]
COL = {'g1': '#2f8ca3', 'g2': '#5a9a3a'}; FLAGC = '#d0473c'; INK = '#2c2d2d'

def pts(sk, y, grp):
    out = []
    for r in ROWS:
        if grp == 'g1' and not r['red']: continue
        if grp == 'g2' and not r['esabcc']: continue
        v = industry_new(r, y) if sk == 'industry' else r.get(f'{sk}_{y}')
        if v is not None: out.append((v, grp == 'g1' and not r['ecl']))
    return out

def draw(sk, title, out, size=(7.9, 3.95)):
    f, ax = plt.subplots(figsize=size)
    new = INV_NEW[sk]; old = INV_OLD[sk]; changed = sk in ('industry', 'agri', 'eco')
    ys = sorted(new); ax.plot(ys, [new[y] for y in ys], color=INK, lw=2.0, zorder=5)
    if changed: ax.plot(ys, [old[y] for y in ys], color='#9a9a9a', lw=1.3, ls=(0, (4, 2)), zorder=4)
    allv = [v for y in (2030, 2040, 2050) for g in ('g1', 'g2') for v, _ in pts(sk, y, g)] + list(new.values()) + list(old.values())
    lo, hi = min(allv + [0]), max(allv); span = hi - lo
    ax.set_ylim(lo - 0.06 * span, hi + 0.08 * span)
    sc = (ax.get_ylim()[1] - ax.get_ylim()[0]) / 1030
    DX, DY = 0.34 * 7.9 / size[0], 17 * sc * 3.95 / size[1]
    for lev, g in enumerate(('g1', 'g2')):
        sd = -1 if lev == 0 else 1
        cands = sorted({sd * (0.12 + DX * (0.5 + k * 0.5)) for k in range(14)}, key=abs)
        for y in (2030, 2040, 2050):
            placed = []
            for v, fl in sorted(pts(sk, y, g)):
                for d in cands:
                    if all(abs(d - dd) >= DX or abs(v - vv) >= DY for vv, dd in placed): break
                placed.append((v, d))
                ax.scatter(y + d, v, s=12, facecolor=COL[g], edgecolor=(FLAGC if fl else 'white'), lw=(0.9 if fl else 0.3), zorder=7 if fl else 6, clip_on=False)
    ax.axhline(0, color=INK, lw=0.6); ax.set_xlim(2004, 2052.5); ax.set_xticks(range(2005, 2051, 5)); ax.set_ylabel('Mt CO₂e')
    for s in ('top', 'right'): ax.spines[s].set_visible(False)
    ax.grid(axis='y', color='#ececec'); ax.set_axisbelow(True)
    n1 = len(pts(sk, 2050, 'g1')); n2 = len(pts(sk, 2050, 'g2'))
    h = [Line2D([], [], color=INK, lw=2, label='EU inventory, new boundary' if changed else 'EU inventory')]
    if changed: h.append(Line2D([], [], color='#9a9a9a', lw=1.3, ls=(0, (4, 2)), label='EU inventory, PGR 1.0 boundary'))
    tag = ' – PGR 1.0 boundary' if sk in ('agri', 'eco') else ''
    h += [Line2D([], [], marker='o', ls='', ms=4.5, mfc=COL['g1'], mec='white', label=f'85–90% cut in 2040 ({n1} pathways{tag})'),
          Line2D([], [], marker='o', ls='', ms=4.5, mfc=COL['g2'], mec='white', label=f'90–95% cut in 2040 ({n2} pathways{tag})'),
          Line2D([], [], marker='o', ls='', ms=5, mfc='white', mec=FLAGC, mew=1.2, label='Flagged: passes only with the 10% tolerance')]
    f.legend(handles=h, loc='lower left', bbox_to_anchor=(0.06, 0.0), ncol=2, frameon=False, fontsize=7.4)
    f.subplots_adjust(left=0.09, right=0.98, top=0.96, bottom=0.25)
    f.savefig(out, dpi=300, facecolor='white'); plt.close(f)

os.makedirs(os.path.join(H, 'png'), exist_ok=True)
for sk, t, _, _ in SECT: draw(sk, t, os.path.join(H, 'png', f'sector_{sk}.png'))
STATS = {sk: {'inv2024_new': round(INV_NEW[sk][2024], 1), 'inv2024_old': round(INV_OLD[sk][2024], 1),
              **{f'{g}_{y}': [round(min(v for v, _ in pts(sk, y, g)), 0), round(max(v for v, _ in pts(sk, y, g)), 0)] for g in ('g1', 'g2') for y in (2040, 2050)}}
         for sk, _, _, _ in SECT}
json.dump(STATS, open(os.path.join(H, 'stats.json'), 'w'), indent=1); print(json.dumps(STATS))
