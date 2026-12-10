"""Sector charts on the new system boundaries (relative to PGR 1.0), with removals shown as a separate category outside
all sectors, for the 85-90% and 90-95% pathway sets with the 10% tolerance pathways included and flagged.
AI-compiled - pending Secretariat verification.

How each chart is built (h = harmonised to the 2020 inventory, as stored in ../sector_dump.json; components.json holds the
removal terms per pathway as reported, positive magnitudes)
  Energy supply  gross of BECCS:  supply_h(y) + beccs_sup(y) * 786.8 / supply_net(2020)
                 (the models report supply CO2 net of BECCS; the add-back is scaled with the run's own harmonisation factor).
  Industry       gross of removals, plus waste:
                 industry_h(y) + add_back(y) + waste(y) * CRF5(2020) / waste(2020)
                 add_back: REMIND-EU = (gross - net industry energy CO2) * factor, from ../remind_gross.json (BECCS in industry,
                 CCS on synthetic fuels, carbon stored in plastics and, in single runs, further stored carbon - see
                 'not_counted' in build_components.py); REMIND 2.1 = (gross - net industry energy CO2) * factor from
                 components.json; REMIND 3.2 = derived industry BECCS * factor (no gross variable in the database);
                 factor = 607.5 / (industry energy + process CO2 in 2020), from ../ind_detail.json.
                 Inventory = old industry scope + CRF 5 (waste, GHG).
  Buildings      no change.     Mobility   no change (CRF 1.A.3 only).
  Agrifood       inventory + CRF 4.B and 4.C (CO2, agricultural soils) + CRF 1.A.4.c (agriculture/fisheries energy, GHG).
                 Pathways, APPROXIMATION (REMIND reports neither component; of the pathways shown only the EC impact
                 assessment does, see below):
                 agri_h(y) + SOILS_2020 + CRF1A4C(2020) * buildings_h(y) / 418.2
                 i.e. agricultural soils held at the 2020 inventory level, and agriculture/fisheries energy assumed to fall
                 at the same rate as the pathway's buildings CO2.
  Ecosystems     inventory - CRF 4.B and 4.C (CO2). Pathways: eco_h(y) - SOILS_2020 (same assumption).
  Removals       -(beccs_sup + beccs_ind + daccs + synfuel), as reported by the models, NOT harmonised. Carbon stored in
                 plastics (REMIND-EU only) is not counted as a removal. No inventory line.
Rodrigues et al. 2026 (3162) has industry only in ../new_sector.json; its other sectors are harmonised here from
components.json with the same rules (ratio to the 2020 inventory; ecosystems by offset). The same applies to mobility and
ecosystems of runs 1322 and 1325, which ../sector_dump.json does not hold (fact-check finding F-1).
Units: supply, buildings, mobility, ecosystems and removals are CO2 only; industry and agrifood are GHG (CO2e).
Non-REMIND pathways (nonremind.json, built by build_nonremind.py from raw/sectors_nonremind.csv): harmonised with the same
rules at the pathway's own base year b (2015 EC impact assessment, 2018 Agora, 2020 others): ratio to the inventory of year b
for supply, industry, waste, buildings, mobility and agrifood; offset for ecosystems. Their supply series are already gross of
removals. The EC industry row is net of 1-2 Mt of biogenic carbon stored in materials in 2050, which is added back like the
stored carbon of the REMIND rows (fact-check G-4). For the EC impact assessment the agriculture energy term is the reported
one (harmonised to CRF 1.A.4.c), not the buildings proxy, and cropland and grassland are the reported series (Fig 95; the
change since the base year added to the inventory level of the base year), not the 2020 constant (fact-check G-1; set
SOILS_REPORTED = False to reproduce the constant). Its ecosystems offset is set in 2020. Only sectors that the source
publishes at a usable boundary are shown (see build_nonremind.py).
Inventory: ../sector_dump.json (old scopes) + inventory_extra.json (Eurostat env_air_gge, EU27)."""
import json, os
import matplotlib.pyplot as plt, numpy as np
from matplotlib.lines import Line2D
H = os.path.dirname(os.path.abspath(__file__)); DK = os.path.dirname(H); os.chdir(DK)
exec(open('segoe.py').read()); plt.rcParams.update({'font.family': ['Selawik', 'DejaVu Sans'], 'font.size': 9})
SD = json.load(open('sector_dump.json')); ROWS = SD['rows'] + json.load(open('new_sector.json'))
GROSS = json.load(open('remind_gross.json'))['rows']; COMP = json.load(open(os.path.join(H, 'components.json')))
DET = {str(d['id']): d for d in json.load(open('ind_detail.json'))}
INVX = json.load(open(os.path.join(H, 'inventory_extra.json')))
NR = {k: v for k, v in json.load(open(os.path.join(H, 'nonremind.json'))).items() if k[0] != '_'}
HIST = {int(k): v for k, v in SD['H'].items()}; YRS = range(2005, 2025)
inv = lambda k: {y: HIST[y][k] for y in YRS if y in HIST}
X = lambda k: {int(y): v for y, v in INVX[k].items()}
INV_OLD = {k: inv(k) for k in ('supply', 'industry', 'mobility', 'buildings', 'agri', 'eco')}
INV_NEW = dict(INV_OLD)
INV_NEW['industry'] = {y: INV_OLD['industry'][y] + X('CRF5_GHG')[y] for y in INV_OLD['industry']}
INV_NEW['agri'] = {y: INV_OLD['agri'][y] + X('CRF1A4C_GHG')[y] + X('CRF4B_CO2')[y] + X('CRF4C_CO2')[y] for y in INV_OLD['agri']}
INV_NEW['eco'] = {y: INV_OLD['eco'][y] - X('CRF4B_CO2')[y] - X('CRF4C_CO2')[y] for y in INV_OLD['eco']}
I20 = HIST[2020]; W20 = X('CRF5_GHG')[2020]; SOILS20 = X('CRF4B_CO2')[2020] + X('CRF4C_CO2')[2020]; AFE20 = X('CRF1A4C_GHG')[2020]
nz = lambda v: 0.0 if v is None else v
# Reference lines, as in the earlier industry figure (fig_industry_v2.py):
#  Trend  = least-squares linear regression of the inventory 2005-2024, here on the NEW boundary, extended to 2050.
#  WEM/WAM = Member States' projections (sector_dump.json 'WW', points at 2024, 2030, 2040, 2050), harmonised by ratio to the
#            2024 inventory. Shown only where the new boundary equals the old one (supply, buildings, mobility): the projection
#            series we hold have no CRF 5, 1.A.4.c or 4.B/4.C detail, so they cannot be put on the new industry, agrifood or
#            ecosystems boundary.
TREND = {}
for _k, _v in INV_NEW.items():
    _y = np.array(sorted(_v)); _sl, _ic = np.polyfit(_y, [_v[t] for t in _y], 1); TREND[_k] = (float(_sl), float(_ic))
WWS = ('supply', 'buildings', 'mobility')
WWH = {sc: {k: {int(y): v * INV_NEW[k][2024] / SD['WW'][sc][k]['2024'] for y, v in SD['WW'][sc][k].items()} for k in WWS} for sc in ('WEM', 'WAM')}
TRC = '#f59e2d'; GREY = '#5a5a5a'

def base(r, sk, y):
    """Stored harmonised sector value; for 3162 the non-industry sectors are harmonised here from components.json."""
    v = r.get(f'{sk}_{y}')
    if v is not None or sk == 'industry': return v
    c = COMP.get(str(r['id']))
    if c is None: return None
    key = 'supply_net' if sk == 'supply' else sk
    if key not in c[str(y)]: return None
    if sk == 'eco': return c[str(y)][key] - c['2020'][key] + I20['eco']
    return c[str(y)][key] * I20[sk] / c['2020'][key]

def value(r, sk, y):
    i = str(r['id']); c = COMP.get(i)
    if sk == 'removals':
        if c is None: return None
        cy = c[str(y)]; return -(cy['beccs_sup'] + cy['beccs_ind'] + nz(cy['daccs']) + nz(cy['synfuel']))
    v = base(r, sk, y)
    if v is None or c is None: return None          # only pathways with the components are re-scoped
    cy, c0 = c[str(y)], c['2020']
    if sk == 'supply': return v + cy['beccs_sup'] * I20['supply'] / c0['supply_net']
    if sk == 'industry':
        if i in GROSS: ab = GROSS[i]['add_back'][str(y)]
        else: ab = cy.get('ind_addback', cy['beccs_ind']) * I20['industry'] / (DET[i]['co2e_2020'] + DET[i]['co2p_2020'])
        return v + ab + cy['waste'] * W20 / c0['waste']
    if sk == 'agri':
        b = base(r, 'buildings', y)
        return None if b is None else v + SOILS20 + AFE20 * b / I20['buildings']
    if sk == 'eco': return v - SOILS20
    return v

SOILS_REPORTED = True     # use the reported cropland and grassland series where a pathway publishes it (EC impact assessment)
def soils_nr(p, y):
    """Net emissions of cropland and grassland of a non-REMIND pathway: the reported change since the base year, added to the
    inventory level of the base year (CRF 4.B + 4.C CO2), where the source prints the land categories; else the 2020 level."""
    s = p['raw'].get('soils'); b = p['base']
    if not SOILS_REPORTED or not s or s.get(str(y)) is None: return SOILS20
    return X('CRF4B_CO2')[b] + X('CRF4C_CO2')[b] + s[str(y)] - s[str(b)]

def value_nr(p, sk, y):
    """Non-REMIND pathway p on the new boundary, harmonised at its own base year."""
    b = p['base']; R = p['raw']; g = lambda k: R.get(k, {}).get(str(y)); g0 = lambda k: R[k][str(b)]; ratio = lambda k, inv: None if g(k) is None else g(k) * inv / g0(k)
    if sk == 'removals':
        c = p['removals'].get(str(y)); return None if not c else -sum(v for k, v in c.items() if k != 'not_counted')
    if sk == 'supply': return ratio('supply_gross', HIST[b]['supply'])
    if sk == 'industry':
        return None if g('industry') is None or g('waste') is None else (g('industry') + nz(g('industry_stored'))) * HIST[b]['industry'] / g0('industry') + ratio('waste', X('CRF5_GHG')[b])
    if sk in ('buildings', 'mobility'): return ratio(sk, HIST[b][sk])
    if sk == 'agri':
        return None if g('agri') is None or g('agri_energy') is None else ratio('agri', HIST[b]['agri']) + soils_nr(p, y) + ratio('agri_energy', X('CRF1A4C_GHG')[b])
    if sk == 'eco':
        if g('eco') is None: return None
        a = R.get('eco_anchor')          # EC impact assessment: offset set in 2020 (see build_nonremind.py)
        off = HIST[2020]['eco'] - a['2020'] if a else HIST[b]['eco'] - g0('eco')
        return g('eco') + off - soils_nr(p, y)

SECT = [('supply', 'Energy supply'), ('industry', 'Industry'), ('buildings', 'Built environment'), ('mobility', 'Mobility'),
        ('agri', 'Agrifood'), ('eco', 'Ecosystems'), ('removals', 'Removals')]
COL = {'g1': '#2f8ca3', 'g2': '#5a9a3a'}; MED = {'g1': '#1b5f70', 'g2': '#356b1e'}; FLAGC = '#d0473c'; INK = '#2c2d2d'; BAND = '#eef2f4'   # teal / green differ in lightness (CVD-safe), red is outline only; MED = darker shade of the set colour for the median lines
TAG = {'agri': ', approximated', 'eco': ', approximated', 'removals': ', as reported'}

def pts(sk, y, grp):
    out = []
    for r in ROWS:
        if grp == 'g1' and not r['red']: continue
        if grp == 'g2' and not r['esabcc']: continue
        v = value(r, sk, y)
        if v is not None: out.append((v, grp == 'g1' and not r['ecl'], r['id']))
    for i, p in NR.items():
        if not p[grp]: continue
        v = value_nr(p, sk, y)
        if v is not None: out.append((v, p['flag'] if grp == 'g1' else p['flag2'], int(i)))
    return out

def draw(sk, out, size=(7.9, 3.95)):
    f, ax = plt.subplots(figsize=size)
    new = INV_NEW.get(sk, {}); old = INV_OLD.get(sk, {}); changed = sk in ('industry', 'agri', 'eco')
    ys = sorted(new)
    if ys: ax.plot(ys, [new[y] for y in ys], color=INK, lw=2.0, zorder=5)
    if changed: ax.plot(ys, [old[y] for y in ys], color='#9a9a9a', lw=1.3, ls=(0, (4, 2)), zorder=4)
    allv = [p[0] for y in (2030, 2040, 2050) for g in ('g1', 'g2') for p in pts(sk, y, g)] + list(new.values()) + list(old.values())
    ref = []                                   # (2050 value, label, colour) of the reference lines, labelled at the right
    if sk in TREND:
        sl, ic = TREND[sk]; allv += [sl * 2050 + ic]
    if sk in WWS: allv += [v for sc in ('WEM', 'WAM') for v in WWH[sc][sk].values()]
    lo, hi = min(allv + [0]), max(allv + [0]); span = hi - lo
    ax.set_ylim(lo - 0.06 * span, hi + 0.08 * span)
    sc = (ax.get_ylim()[1] - ax.get_ylim()[0]) / 1030
    XL = (2025, 2054) if sk == 'removals' else (2004, 2052.5)
    DX, DY = 0.34 * 7.9 / size[0] * (XL[1] - XL[0]) / 48.5, 17 * sc * 3.95 / size[1]
    place = []                    # the pathways have values for 2030, 2040 and 2050 only; dots are spread sideways so that they do not overlap
    for lev, g in enumerate(('g1', 'g2')):
        sd = -1 if lev == 0 else 1
        cands = sorted({sd * (0.12 * (XL[1] - XL[0]) / 48.5 + DX * (0.5 + k * 0.5)) for k in range(14)}, key=abs)
        for y in (2030, 2040, 2050):
            placed = []
            for v, fl, _ in sorted(pts(sk, y, g)):
                for d in cands:
                    if all(abs(d - dd) >= DX or abs(v - vv) >= DY for vv, dd in placed): break
                placed.append((v, d)); place.append((y, d, v, fl, g))
    # One shaded band per year, as wide as the widest cluster and headed by the year, so that the sideways spread is not
    # read as values for the years in between.
    W = max(abs(d) for _, d, _, _, _ in place) + 0.8 * DX
    for y in (2030, 2040, 2050):
        ax.axvspan(y - W, y + W, color=BAND, lw=0, zorder=0)
        ax.text(y, 1.012, str(y), transform=ax.get_xaxis_transform(), ha='center', va='bottom', fontsize=8.6, fontweight='bold', color=INK)
    for y in (2030, 2040, 2050):                     # median of each set, a line across its cluster
        for g in ('g1', 'g2'):
            q = [(d, v) for yy, d, v, _, gg in place if yy == y and gg == g]
            if not q: continue
            ds = [d for d, _ in q]; m = float(np.median([v for _, v in q]))
            ax.plot([y + min(ds) - 0.45 * DX, y + max(ds) + 0.45 * DX], [m, m], color=MED[g], lw=1.5, solid_capstyle='butt', zorder=8)
    for y, d, v, fl, g in place:
        ax.scatter(y + d, v, s=12, facecolor=COL[g], edgecolor=(FLAGC if fl else 'white'), lw=(0.9 if fl else 0.3), zorder=7 if fl else 6, clip_on=False)
    if sk in TREND:
        sl, ic = TREND[sk]
        t0 = np.array([2005, 2024]); ax.plot(t0, sl * t0 + ic, color=TRC, lw=1.0, ls=(0, (3, 2)), zorder=4)     # fit over the inventory years
        t1 = np.array([2024, 2050]); ax.plot(t1, sl * t1 + ic, color=TRC, lw=1.3, zorder=2)                     # extrapolation
        ref.append([sl * 2050 + ic, 'Trend 2005–2024\n(linear regression)', TRC])
    if sk in WWS:
        for sc, ls_, lab in (('WEM', (0, (5, 3)), 'With existing\nmeasures (WEM)'), ('WAM', (0, (1.5, 1.5)), 'With additional\nmeasures (WAM)')):
            yy = sorted(WWH[sc][sk]); ax.plot(yy, [WWH[sc][sk][t] for t in yy], color=GREY, lw=1.2, ls=ls_, marker='o', ms=2.2, zorder=3)
            ref.append([WWH[sc][sk][2050], lab, GREY])
    ax.axhline(0, color=INK, lw=0.6); x1 = max(XL[1], 2050 + W + 0.3) + (5.2 if ref else 0); ax.set_xlim(XL[0], x1)
    ref.sort(); yl = ax.get_ylim(); mg = 0.075 * (yl[1] - yl[0])
    for q in range(1, len(ref)):
        if ref[q][0] - ref[q - 1][0] < mg: ref[q][0] = ref[q - 1][0] + mg
    for v, t, c_ in ref: ax.text(2050 + W + 0.6, v, t, fontsize=6.4, color=c_, fontweight='bold', va='center', ha='left', linespacing=0.95)
    ax.set_xticks((2030, 2040, 2050) if sk == 'removals' else (2005, 2010, 2015, 2020, 2030, 2040, 2050)); ax.set_ylabel('Mt CO₂e' if sk in ('industry', 'agri') else 'Mt CO₂')
    for s in ('top', 'right'): ax.spines[s].set_visible(False)
    ax.grid(axis='y', color='#e3e7e9'); ax.set_axisbelow(True)
    n1 = len(pts(sk, 2050, 'g1')); n2 = len(pts(sk, 2050, 'g2')); tag = TAG.get(sk, '')
    h = []
    if ys: h.append(Line2D([], [], color=INK, lw=2, label='EU inventory, new boundary' if changed else 'EU inventory'))
    if changed: h.append(Line2D([], [], color='#9a9a9a', lw=1.3, ls=(0, (4, 2)), label='EU inventory, PGR 1.0 boundary'))
    h += [Line2D([], [], marker='o', ls='', ms=4.5, mfc=COL['g1'], mec='white', label=f'85–90% cut in 2040 ({n1} pathways{tag})'),
          Line2D([], [], marker='o', ls='', ms=4.5, mfc=COL['g2'], mec='white', label=f'90–95% cut in 2040 ({n2} pathways{tag})'),
          Line2D([], [], marker='o', ls='', ms=5, mfc='white', mec=FLAGC, mew=1.2, label='Flagged: passes only with the 10% tolerance'),
          Line2D([], [], color=MED['g1'], lw=1.5, label='Median, 85–90% set'), Line2D([], [], color=MED['g2'], lw=1.5, label='Median, 90–95% set'),
          plt.Rectangle((0, 0), 1, 1, color=BAND, label='Pathway years only (dots spread sideways)')]
    f.legend(handles=h, loc='lower left', bbox_to_anchor=(0.06, 0.0), ncol=3, frameon=False, fontsize=7.0)
    f.subplots_adjust(left=0.09, right=0.98, top=0.94, bottom=0.25)
    f.savefig(out, dpi=300, facecolor='white'); plt.close(f)

NAME = {'767': 'REMIND 3.2 · NZero', '771': 'REMIND 3.2 · def_300', '772': 'REMIND 3.2 · def_500', '775': 'REMIND 3.2 · flex_300', '776': 'REMIND 3.2 · flex_500',
        '779': 'REMIND 3.2 · rigid_300', '780': 'REMIND 3.2 · rigid_500', '862': 'REMIND 2.1 · NetZero (ECEMF)', '1257': 'REMIND-EU · CCS110_highImp',
        '1260': 'REMIND-EU · CCS180', '1266': 'REMIND-EU · CCS180_highImp', '1268': 'REMIND-EU · CCS350', '1275': 'REMIND-EU · CCS350_highImp',
        '1321': 'REMIND-EU · Elec_imp', '1322': 'REMIND-EU · H2_dom', '1325': 'REMIND-EU · Synf_imp', '3162': 'REMIND-EU · Nzero_57_bio7p5'}
# Removal types: three blues (dark/mid/light) for BECCS, amber, grey - separated by lightness as well as hue (colour-vision-deficiency safe).
RCOL = [('beccs_sup', 'BECCS in energy supply', '#1f5f7a'), ('beccs_ind', 'BECCS in industry', '#7fbfd2'), ('beccs_unsplit', 'BECCS, sector not reported', '#4a8fa8'),
        ('daccs', 'DACCS', '#e0a030'), ('synfuel', 'CCS on synthetic fuels', '#8a8a8a')]

def draw_split(out, y='2050'):
    def rows(grp):
        a = [(NAME[str(r['id'])], COMP[str(r['id'])][y], (grp == 'g1' and not r['ecl'])) for r in ROWS if str(r['id']) in COMP and (r['red'] if grp == 'g1' else r['esabcc'])]
        b = [(p['name'], p['removals'][y], p['flag'] if grp == 'g1' else p['flag2']) for p in NR.values() if p[grp] and p['removals']]
        return a + b
    r1, r2 = rows('g1'), rows('g2'); order = r1 + r2; n1 = len(r1); f, ax = plt.subplots(figsize=(7.9, 4.9)); pos = []
    for k, (nm, c, fl) in enumerate(order):
        p = k + (0.9 if k >= n1 else 0); pos.append(p); left = 0.0
        for key, _, col in RCOL:
            v = nz(c.get(key)); ax.barh(p, v, left=left, color=col, height=0.72, edgecolor='white', lw=0.4); left += v
        ax.text(left + 3, p, f'{left:.0f}', va='center', fontsize=6.6, color=INK)
    ax.set_yticks(pos); ax.set_yticklabels([o[0] for o in order], fontsize=6.6)
    for t, o in zip(ax.get_yticklabels(), order):
        if o[2]: t.set_color(FLAGC)
    ax.invert_yaxis(); ax.set_xlabel(f'Mt CO₂ removed in {y}, as reported'); ax.set_xlim(0, 320); ax.set_ylim(pos[-1] + 0.6, pos[0] - 1.3)
    ax.text(318, pos[0] - 0.8, '85–90% cut in 2040', ha='right', va='center', fontsize=8, color=COL['g1'], fontweight='bold')
    ax.text(318, pos[n1] - 0.8, '90–95% cut in 2040', ha='right', va='center', fontsize=8, color=COL['g2'], fontweight='bold')
    for s in ('top', 'right'): ax.spines[s].set_visible(False)
    ax.grid(axis='x', color='#ececec'); ax.set_axisbelow(True)
    h = [plt.Rectangle((0, 0), 1, 1, color=col, label=lab) for _, lab, col in RCOL] + [Line2D([], [], ls='', marker='s', ms=0, label='Red name: passes only with the 10% tolerance')]
    leg = f.legend(handles=h, loc='lower left', bbox_to_anchor=(0.01, 0.0), ncol=3, frameon=False, fontsize=7.0, handlelength=1.2, columnspacing=1.2)
    leg.get_texts()[-1].set_color(FLAGC)
    f.subplots_adjust(left=0.31, right=0.98, top=0.98, bottom=0.2); f.savefig(out, dpi=300, facecolor='white'); plt.close(f)

# Overview: progress of each sector, scored with the method of the Advisory Board's progress report
# (Advisory Board 2024, 'Towards EU climate neutrality', ch. 3 'Five categories of progress', Table 1).
#   historical rate = (inventory 2024 - inventory 2005) / 19 (Mt per year), on the new boundary;
#   required rate   = linear path to the benchmark: 2024 -> 2030, 2030 -> 2040, 2040 -> 2050;
#   benchmark       = median of the pathway set BENCH (values.json, as in the sector charts);
#   required change = required rate / historical rate:  <= 1 on track, 1-1.5 almost on track, 1.5-2 somewhat off
#                     track, >= 2 considerably off track; history moving away from the benchmark = wrong direction;
#                     no further reduction needed = on track. As in the report, the category of a later period is
#                     limited to the category of the period up to 2030.
#   The number on each tile is the annual change 2005-2024 in % of the 2005 level (relative to |2005| for the sink).
BENCH = 'g1'                     # 85-90% set (ECL-compatible); 'g2' for the 90-95% set
CATS = [('On track', '#3a8f4b'), ('Almost on track', '#a6c64a'), ('Somewhat off track', '#f2b632'), ('Considerably off track', '#e0702e'), ('Wrong direction', '#b0302a')]
def score(sk, grp=BENCH):
    v = INV_NEW[sk]; hr = (v[2024] - v[2005]) / 19
    med = {y: float(np.median([p[0] for p in pts(sk, y, grp)])) for y in (2030, 2040, 2050)}
    legs = {2030: (v[2024], med[2030], 6), 2040: (med[2030], med[2040], 10), 2050: (med[2040], med[2050], 10)}
    out = {}; cap = 0
    for y, (a, b, n) in legs.items():
        rr = (b - a) / n
        if rr >= 0: k, ratio = 0, None                      # no reduction needed on this leg
        elif hr >= 0: k, ratio = 4, None                    # history moves away from the benchmark
        else:
            ratio = rr / hr; k = 0 if ratio <= 1 else 1 if ratio < 1.5 else 2 if ratio < 2 else 3
        if y == 2030: cap = k
        elif k != 4: k = max(k, cap)                        # limited to the 2030 category
        out[str(y)] = {'cat': k, 'ratio': None if ratio is None else round(ratio, 2), 'req_rate': round(rr, 1), 'benchmark': round(b, 1)}
    return {'hist_rate': round(hr, 1), 'hist_pct': round((v[2024] - v[2005]) / abs(v[2005]) / 19 * 100, 1), 'bench_set': grp, **out}
SCORE = {sk: score(sk) for sk in ('supply', 'industry', 'buildings', 'mobility', 'agri', 'eco')}
def draw_overview(out):
    f, axs = plt.subplots(2, 3, figsize=(7.9, 4.0)); NM = dict(SECT)
    for ax, sk in zip(axs.flat, SCORE):
        v = INV_NEW[sk]; ys = sorted(v); sc = SCORE[sk]
        ax.plot(ys, [v[y] for y in ys], color='#4a6b7c', lw=1.4)
        ax.axvline(2005, color='#8a8a8a', lw=0.7, ls=(0, (2, 2))); ax.axvline(2024, color='#8a8a8a', lw=0.7, ls=(0, (2, 2)))
        lo, hi = min(v.values()), max(v.values()); pad = 0.35 * (hi - lo); ax.set_ylim(lo - pad, hi + 0.25 * (hi - lo))
        ax.text(2014.5, lo - 0.2 * pad, f"{sc['hist_pct']:+.1f}".replace('-', '−').replace('+', '+') + ' %/yr', ha='center', va='center', fontsize=8.5, fontweight='bold', color=INK)
        ax.set_xlim(2003, 2035); ax.set_xticks([2005, 2024]); ax.tick_params(labelsize=6.5, length=2); ax.set_yticks([])
        for s_ in ('top', 'right', 'left'): ax.spines[s_].set_visible(False)
        ax.set_title(NM[sk], fontsize=8.5, color=INK, fontweight='bold', pad=3)
        for j, y in enumerate(('2030', '2040', '2050')):
            yy = hi + 0.1 * (hi - lo) - j * 0.42 * (hi - lo)
            ax.scatter(2029.0, yy, s=120, color=CATS[sc[y]['cat']][1], zorder=5, clip_on=False)
            ax.text(2030.6, yy, y, ha='left', va='center', fontsize=7, color=INK, zorder=6, clip_on=False)
        ax.text(2029.0, hi + 0.38 * (hi - lo), 'Progress to', ha='left', va='bottom', fontsize=6.2, color='#6b6b6b', clip_on=False)
    h = [Line2D([], [], marker='o', ls='', ms=7, mfc=c, mec=c, label=l) for l, c in CATS]
    f.legend(handles=h, loc='lower center', ncol=5, frameon=False, fontsize=7, bbox_to_anchor=(0.5, -0.01), handletextpad=0.3, columnspacing=1.2)
    f.subplots_adjust(left=0.02, right=0.98, top=0.93, bottom=0.14, wspace=0.12, hspace=0.45)
    f.savefig(out, dpi=300, facecolor='white'); plt.close(f)

def draw_overview2(out, grp=BENCH):
    """Variant: pace achieved against pace needed. Inventory, the 2005-2024 pace continued, and the median of the set with
    its range; the median dots carry the progress category of the leg that ends there."""
    f, axs = plt.subplots(2, 3, figsize=(7.9, 4.25)); NM = dict(SECT)
    for ax, sk in zip(axs.flat, SCORE):
        v = INV_NEW[sk]; ys = sorted(v); sc = SCORE[sk]; b5 = abs(v[2005])
        med = {y: sc[str(y)]['benchmark'] for y in (2030, 2040, 2050)}
        rg = {y: [p[0] for p in pts(sk, y, grp)] for y in (2030, 2040, 2050)}
        ax.plot(ys, [v[y] for y in ys], color=INK, lw=1.4, zorder=4)
        tx = np.array([2024, 2050]); ax.plot(tx, v[2024] + sc['hist_rate'] * (tx - 2024), color='#8a8a8a', lw=1.0, ls=(0, (3, 2)), zorder=3)
        ax.plot([2024, 2030, 2040, 2050], [v[2024], med[2030], med[2040], med[2050]], color=COL[grp], lw=1.2, zorder=4)
        for y in (2030, 2040, 2050):
            ax.plot([y, y], [min(rg[y]), max(rg[y])], color=COL[grp], lw=3.2, alpha=0.25, solid_capstyle='butt', zorder=2)
            ax.scatter(y, med[y], s=34, color=CATS[sc[str(y)]['cat']][1], edgecolor='white', lw=0.6, zorder=6)
        allv = list(v.values()) + [x for y in rg for x in rg[y]] + [v[2024] + sc['hist_rate'] * 26, 0]
        lo, hi = min(allv), max(allv); ax.set_ylim(lo - 0.08 * (hi - lo), hi + 0.08 * (hi - lo)); ax.axhline(0, color='#bdbdbd', lw=0.5, zorder=1)
        ax.set_xlim(2004, 2052); ax.set_xticks([2005, 2024, 2030, 2040, 2050]); ax.set_xticklabels(['2005', '24', '30', '40', '50']); ax.tick_params(labelsize=6.2, length=2)
        ax.tick_params(axis='y', labelsize=6); ax.grid(axis='y', color='#eeeeee'); ax.set_axisbelow(True)
        for s_ in ('top', 'right'): ax.spines[s_].set_visible(False)
        need = (med[2030] - v[2024]) / 6 / b5 * 100
        ax.set_title(NM[sk], fontsize=8.3, color=INK, fontweight='bold', pad=13)
        ax.text(0.5, 1.015, f"achieved {sc['hist_pct']:+.1f} %/yr · needed {need:+.1f} %/yr to 2030".replace('-', '−'),
                transform=ax.transAxes, ha='center', va='bottom', fontsize=6.3, color='#4a4a4a')
    h = [Line2D([], [], color=INK, lw=1.4, label='EU inventory (new boundary)'), Line2D([], [], color='#8a8a8a', lw=1.0, ls=(0, (3, 2)), label='Pace 2005–2024 continued'),
         Line2D([], [], color=COL[grp], lw=1.2, label=('85–90%' if grp == 'g1' else '90–95%') + ' set: median'), plt.Rectangle((0, 0), 1, 1, color=COL[grp], alpha=0.25, label='range')]
    h += [Line2D([], [], marker='o', ls='', ms=5.5, mfc=c, mec='white', label=l) for l, c in CATS]
    f.legend(handles=h, loc='lower center', ncol=5, frameon=False, fontsize=6.4, bbox_to_anchor=(0.5, -0.01), handletextpad=0.4, columnspacing=1.0)
    f.subplots_adjust(left=0.06, right=0.99, top=0.9, bottom=0.17, wspace=0.22, hspace=0.62)
    f.savefig(out, dpi=300, facecolor='white'); plt.close(f)

os.makedirs(os.path.join(H, 'png'), exist_ok=True)
draw_overview2(os.path.join(H, 'png', 'overview_pace.png'))
for sk, _ in SECT: draw(sk, os.path.join(H, 'png', f'sector_{sk}.png'))
draw_split(os.path.join(H, 'png', 'removals_split.png'))
rg = lambda sk, g, y: [round(min(p[0] for p in pts(sk, y, g)), 0), round(max(p[0] for p in pts(sk, y, g)), 0)]
STATS = {sk: {'inv2024_new': round(INV_NEW[sk][2024], 1) if sk in INV_NEW else None, 'inv2024_old': round(INV_OLD[sk][2024], 1) if sk in INV_OLD else None,
              **{f'med_{g}_{y}': round(float(np.median([p[0] for p in pts(sk, y, g)])), 0) for g in ('g1', 'g2') for y in (2030, 2040, 2050)},
              'n_g1': len(pts(sk, 2050, 'g1')), 'n_g2': len(pts(sk, 2050, 'g2')),
              **{f'{g}_{y}': rg(sk, g, y) for g in ('g1', 'g2') for y in (2030, 2040, 2050)}} for sk, _ in SECT}
STATS['_const'] = {'soils2020': round(SOILS20, 1), 'afe2020': round(AFE20, 1), 'waste2020': round(W20, 1), 'waste2020_exact': W20,
                   'soils2024': round(X('CRF4B_CO2')[2024] + X('CRF4C_CO2')[2024], 1), 'afe2024': round(X('CRF1A4C_GHG')[2024], 1), 'waste2024': round(X('CRF5_GHG')[2024], 1)}
# Sizes quoted on the slides (fact-check findings F-4, F-5, F-8).
IDS = [str(r['id']) for r in ROWS if str(r['id']) in COMP]; RW = {str(r['id']): r for r in ROWS}
gap = [COMP[i]['2050']['beccs_sup'] * (1 - I20['supply'] / COMP[i]['2020']['supply_net']) for i in IDS]          # supply BECCS under removals minus add-back
pct = [(1 - I20['supply'] / COMP[i]['2020']['supply_net']) * 100 for i in IDS]
afe = [AFE20 * (1 - base(RW[i], 'buildings', 2050) / I20['buildings']) for i in IDS]                               # agrifood 2050 if agriculture/fisheries energy stayed at 2020
oth = [COMP[i]['2050']['other_cdr'] for i in IDS if COMP[i]['2050'].get('other_cdr') is not None and COMP[i]['_basis'].startswith('REMIND 3.2')]
STATS['_const'].update(beccs_gap_2050=[round(min(gap), 0), round(max(gap), 0)], beccs_gap_pct=[round(min(pct), 0), round(max(pct), 0)],
                       afe_const_2050=[round(min(afe), 0), round(max(afe), 0)], other_cdr_r32_2050=[round(min(oth), 0), round(max(oth), 0)],
                       afe_hist_pct=round((1 - X('CRF1A4C_GHG')[2024] / X('CRF1A4C_GHG')[2005]) * 100, 0),
                       bld_hist_pct=round((1 - HIST[2024]['buildings'] / HIST[2005]['buildings']) * 100, 0))
# Per-pathway values behind the charts, for the backup tables and the fact-check.
VAL = {str(r['id']): {'name': NAME[str(r['id'])], 'model': r['model'], 'scenario': r['scenario'], 'g1': bool(r['red']), 'g2': bool(r['esabcc']), 'flag': bool(r['red'] and not r['ecl']),
                      **{f'{sk}_{y}': (None if value(r, sk, y) is None else round(value(r, sk, y), 1)) for sk, _ in SECT for y in (2030, 2040, 2050)}}
       for r in ROWS if str(r['id']) in COMP}
for i, p in NR.items():
    VAL[i] = {'name': p['name'], 'model': p['model'], 'scenario': p['scenario'], 'g1': p['g1'], 'g2': p['g2'], 'flag': p['flag'] or p['flag2'], 'nonremind': True,
              **{f'{sk}_{y}': (None if value_nr(p, sk, y) is None else round(value_nr(p, sk, y), 1)) for sk, _ in SECT for y in (2030, 2040, 2050)}}
STATS['_const'].update(n_remind=len(IDS), n_nonremind=len(NR))
STATS['_score'] = SCORE
STATS['_const'].update(trend={k: {'slope': round(a_, 3), **{str(y): round(a_ * y + b_, 1) for y in (2030, 2040, 2050)}} for k, (a_, b_) in TREND.items()},
                       wemwam={sc: {k: {str(y): round(v, 1) for y, v in d.items()} for k, d in WWH[sc].items()} for sc in WWH})
# Sizes quoted on the slides for the EC impact assessment (fact-check findings G-1, G-3, G-10 of the non-REMIND pass).
EC = [p for p in NR.values() if p['raw'].get('soils')]; mm = lambda v: [round(min(v), 0), round(max(v), 0)]
STATS['_const'].update(
    ec_soils_2015=round(EC[0]['raw']['soils']['2015'], 0),
    **{f'ec_soils_{y}': mm([p['raw']['soils'][y] for p in EC]) for y in ('2040', '2050')},                      # as reported (Fig 95)
    **{f'ec_soils_h_{y}': mm([soils_nr(p, y) for p in EC]) for y in ('2040', '2050')},                          # on the inventory level
    **{f'ec_soils_effect_{y}': mm([SOILS20 - soils_nr(p, y) for p in EC]) for y in ('2040', '2050')},           # against the 2020 constant
    eco_offset={i: round((HIST[2020]['eco'] - p['raw']['eco_anchor']['2020']) if p['raw'].get('eco_anchor') else (HIST[p['base']]['eco'] - p['raw']['eco'][str(p['base'])]), 1) for i, p in NR.items() if p['raw'].get('eco')},
    ec_afe_share_2050=mm([p['raw']['agri_energy']['2050'] / p['raw']['agri_energy'][str(p['base'])] * 100 for p in EC]),
    ec_bld_share_2050=mm([p['raw']['buildings']['2050'] / p['raw']['buildings'][str(p['base'])] * 100 for p in EC]),
    ec_ind_stored_2050=mm([p['raw']['industry_stored']['2050'] for p in EC]),
    ec_eco_gap=mm([p['raw']['eco_fig5'][y] - p['raw']['eco'][y] for p in EC for y in ('2015', '2040', '2050')]),   # Fig 5 minus Fig 95
    ec_afe_const_2050=mm([(p['raw']['agri_energy'][str(p['base'])] - p['raw']['agri_energy']['2050']) * X('CRF1A4C_GHG')[p['base']] / p['raw']['agri_energy'][str(p['base'])] for p in EC]))
# Export for the Indicator Database (M·57): the new-boundary inventory, every pathway value per set, the trend and the
# harmonised WEM/WAM, exactly as drawn on the slides. Read by scripts/indicator-database/build.ts.
SYS_EXPORT = {'_note': 'Written by fig_sectors_rescoped.py. Sets: g1 = 85-90 % cut in 2040 with the 10 % tolerance, g2 = 90-95 %. '
                       'Values in Mt CO2e on the new system boundaries; ecosystems and removals negative = net removal.',
              'names': dict(SECT), 'score': SCORE,
              'inventory': {k: {str(y): round(v, 3) for y, v in d.items()} for k, d in INV_NEW.items()},
              'trend': {k: {'slope': a_, 'intercept': b_} for k, (a_, b_) in TREND.items()},
              'wemwam': {sc: {k: {str(y): round(v, 2) for y, v in d.items()} for k, d in WWH[sc].items()} for sc in WWH},
              'points': {sk: {g: {str(y): [{'id': i, 'value': round(v, 2), 'flag': bool(fl), 'name': VAL.get(str(i), {}).get('name', str(i))}
                                            for v, fl, i in pts(sk, y, g)] for y in (2030, 2040, 2050)} for g in ('g1', 'g2')} for sk, _ in SECT}}
json.dump(SYS_EXPORT, open(os.path.join(H, 'systems_export.json'), 'w'), indent=1)
json.dump(STATS, open(os.path.join(H, 'stats.json'), 'w'), indent=1); json.dump(VAL, open(os.path.join(H, 'values.json'), 'w'), indent=1)
print(json.dumps(STATS))
