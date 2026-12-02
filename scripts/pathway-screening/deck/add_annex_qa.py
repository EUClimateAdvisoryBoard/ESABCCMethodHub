"""Annex of the three-pathway-sets deck (settings3.html, repo root): background slides that answer likely questions,
each built from a data file in this repository, plus the time-resolution table (kept as the last slide).

Idempotent: removes every slide marked data-annex="1" and adds the annex again; slide counters are renumbered.
Run after fig_industry_v2.py and fig_industry_experimental.py (it embeds deck_v2/annex_exp_*.png).

Sources per slide are named on the slide. Values "as reported" are the models' own numbers; values "in the chart"
are harmonised to the EU inventory (REMIND-EU on a gross basis), as in fig_industry_v2.py.
AI-compiled - pending Secretariat verification."""
import base64, json, os, re, statistics as st
import pandas as pd
H = os.path.dirname(os.path.abspath(__file__)); PS = os.path.dirname(H); ROOT = os.path.dirname(os.path.dirname(PS))
DECK = os.path.join(ROOT, 'settings3.html')
img = lambda f: 'data:image/png;base64,' + base64.b64encode(open(os.path.join(H, 'deck_v2', f), 'rb').read()).decode()
J = lambda f: json.load(open(os.path.join(H, f)))
def fmt(v, d=0):
    if v is None or (isinstance(v, float) and v != v): return '–'
    t = f'{v:,.{d}f}'
    if t.lstrip('-').replace('0', '').replace('.', '').replace(',', '') == '': t = t.lstrip('-')   # no '−0'
    return t.replace('-', '−')

# ---------------- data
SCR = pd.read_csv(os.path.join(PS, 'screen-result-2026-11-24.csv')); T = lambda c: SCR[c].astype(str) == 'True'
SD = J('sector_dump.json'); NEW = J('new_sector.json'); GROSS = J('remind_gross.json')['rows']; IND = {r['id']: r for r in J('ind_detail.json')}
ROWS = {r['id']: dict(r) for r in SD['rows'] + NEW}
for i, g in GROSS.items():
    for y, a in g['add_back'].items():
        if ROWS.get(int(i), {}).get(f'industry_{y}') is not None: ROWS[int(i)][f'industry_{y}'] += a
IA = SD['IA']['industry']; IAID = {2421: 'S2', 2423: 'LIFE'}
HI = {int(k): v['industry'] for k, v in SD['H'].items()}; INV05, INV24 = HI[2005], HI[2024]
S = SCR[T('in_ecl') | T('in_ecl_plus10') | T('in_esabcc2040')].copy()
def ind(i, y):
    if i in IAID: return IA[IAID[i]][(y - 2030) // 10]
    return ROWS.get(i, {}).get(f'industry_{y}')
def short(r):
    s = str(r.scenario).replace('_withICEPhOP', '').replace('bioLim7p5_', '').replace('07_NZ_', '').replace(' [Pre-Release 2023-11-14]', '')
    s = s.replace('Clean Energy Technology Observatory 2025 Scenario', 'CETO 2025').replace('EU Gas Exit Pathway (Central Scenario)', 'Gas Exit').replace('CETO 2024 scenario', 'CETO 2024')
    m = str(r.model).split(' (')[0].replace('PRIMES-GAINS-GLOBIOM', 'PRIMES (EC IA)')
    return f'{m} · {s}'
S['name'] = [short(r) for r in S.itertuples()]
S['sets'] = [' · '.join(k for k, c in (('6', r.in_ecl), ('14', r.in_ecl_plus10), ('9', r.in_esabcc2040)) if str(c) == 'True') for r in S.itertuples()]
S['grp'] = [0 if str(r.in_ecl) == 'True' else (1 if str(r.in_ecl_plus10) == 'True' else 2) for r in S.itertuples()]
S = S.sort_values(['grp', 'cut2040'])
SETS = {'85–90% set (6)': T('in_ecl'), '10% tolerance set (14)': T('in_ecl_plus10'), 'Advisory Board set (9)': T('in_esabcc2040')}

# ---------------- slide helpers
CSS = ('<style>.qa{border-collapse:collapse;width:100%;margin-top:14px}.qa td,.qa th{padding:5px 8px;border-bottom:1px solid #dfe5e7;'
       'text-align:left!important;white-space:normal!important;vertical-align:top}.qa th{background:#608c95;color:#fff;font-weight:600}'
       '.qa tr.g td{background:#eef3f4;font-weight:700;color:#3f6670}.nt{font-size:15px;color:#5b5b5b;margin-top:10px;line-height:1.4}'
       '.two{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:6px}.ans{font-size:19px;color:#3d3d3d;line-height:1.45;margin-top:8px}</style>')
def slide(q, title, body, note=''):
    n = f'<p class="nt">{note}</p>' if note else ''
    return (f'<section class="slide " data-annex="1">{CSS}<p class="kicker">Annex · {q}</p><h2 class="m" style="font-size:34px">{title}</h2>'
            f'{body}{n}<div class="ctr">N</div></section>')
def table(head, rows, fs=15, widths=None):
    w = widths or [''] * len(head)
    th = ''.join(f'<th style="width:{x}">{h}</th>' if x else f'<th>{h}</th>' for h, x in zip(head, w))
    tr = ''.join((f'<tr class="g"><td colspan="{len(head)}">{r[1]}</td></tr>' if r and r[0] == '__group__' else
                  '<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>') for r in rows)
    return f'<table class="qa" style="font-size:{fs}px"><tr>{th}</tr>{tr}</table>'
def rng(v):
    v = [x for x in v if x is not None]
    if not v: return '–'
    sep = ' to ' if min(v) < 0 else '–'
    return f'{fmt(min(v))}{sep}{fmt(max(v))} (median {fmt(st.median(v))})'
OUT = []

# 1 divider
OUT.append('<section class="slide div" data-annex="1"><h1>Annex</h1><p>Background for questions: the pathways and how they were '
           'selected, what the industry chart shows from other angles, and the assumptions behind it.</p><div class="ctr">N</div></section>')

# 2 pathways in the sets
rows, last = [], None
GN = {0: 'In the 85–90% set (6; all also in the 14)', 1: 'Added by the 10% tolerance (8)', 2: 'Advisory Board 90–95% set (9)'}
for r in S.itertuples():
    if r.grp != last: rows.append(('__group__', GN[r.grp])); last = r.grp
    rows.append((r.name, r.src, fmt(r.cut2030, 1) + '%', fmt(r.cut2040, 1) + '%', fmt(r.net2050), fmt(ind(r.ID, 2040)), fmt(ind(r.ID, 2050))))
OUT.append(slide('pathways', 'Which pathways are in the sets?', table(['Pathway (model · scenario)', 'Source', '2030 cut', '2040 cut', 'Net GHG 2050, Mt',
           'Industry 2040, Mt', 'Industry 2050, Mt'], rows, fs=13.5, widths=['30%', '13%', '', '', '', '', '']),
           'Cuts against 1990 and net GHG as in the screening (screen-result-2026-11-24.csv). Industry as in the chart: harmonised to the inventory, REMIND-EU gross.'))

# 3 funnel
def funnel(w, n, f, r, fin):
    m = T('industry_reported') & T('rule_2030'); a = [int(m.sum())]
    for c in (w, n, f, r): m = m & T(c); a.append(int(m.sum()))
    return a, int(T(fin).sum())
fe, fe_ = funnel('window_85_90', 'net_ecl', 'filters_ok', 'risk_ok', 'in_ecl')
fr, fr_ = funnel('window_85_90', 'net_ecl_plus10', 'filters_plus10_ok', 'risk_plus10_ok', 'in_ecl_plus10')
fa, fa_ = funnel('window_90_95', 'net_esabcc2040', 'filters_ok', 'risk_ok', 'esabcc2040_passes')
rows = [('All pathways in the database', fmt(len(SCR)), fmt(len(SCR)), fmt(len(SCR))),
        ('with EU industry emissions reported', *[fmt(int(T('industry_reported').sum()))] * 3),
        ('2030 cut of at least 55%', fmt(fe[0]), fmt(fr[0]), fmt(fa[0])),
        ('2040 cut in the window', '85–90%: ' + fmt(fe[1]), '85–90%: ' + fmt(fr[1]), '90–95%: ' + fmt(fa[1])),
        ('EU net GHG 2050 rule', '≤ 0: ' + fmt(fe[2]), '≤ 50 Mt: ' + fmt(fr[2]), '≤ 0: ' + fmt(fa[2])),
        ('Feasibility filters', fmt(fe[3]), '+10% on capture, bioenergy, storage: ' + fmt(fr[3]), fmt(fa[3])),
        ('Risk levels', fmt(fe[4]), '+10% on capture, bioenergy: ' + fmt(fr[4]), fmt(fa[4])),
        ('<b>In the set</b>', f'<b>{fe_}</b>', f'<b>{fr_}</b>', f'<b>{int(T("in_esabcc2040").sum())}</b> (main runs of the {fa_} that pass)')]
OUT.append(slide('screening', 'How did 2,161 pathways become 6, 14 and 9?', table(['Step (cumulative)', '85–90% set', '10% tolerance set', 'Advisory Board set'],
           rows, fs=17, widths=['34%', '', '', '']), 'Counts recomputed from screen-result-2026-11-24.csv (output of screen_three_sets.py on '
           'EU_pathway_screening_three_sets.xlsx). The Advisory Board set keeps one main run per model variant, as in the 2023 advice.'))

# 4 limits used
L = pd.read_excel(os.path.join(ROOT, 'EU_pathway_screening_three_sets.xlsx'), sheet_name='Limits', header=2)
L = L[L['Item'].astype(str).str.startswith(('Filter', 'Risk level', 'ECL', 'ESABCC 2040', '2030'))]
rows = [(str(r.Item), f'{r.Value:,.4g}', str(r.Unit), str(r.Rule) if str(r.Rule) != 'nan' else '', str(r.Source)) for r in L.itertuples()]
OUT.append(slide('screening', 'Which rules and limits were applied?', table(['Rule or limit', 'Value', 'Unit', 'How it is applied', 'Source'], rows, fs=13.5,
           widths=['34%', '7%', '9%', '30%', '']), 'From sheet Limits of EU_pathway_screening_three_sets.xlsx; filters and risk levels from the '
           "Advisory Board's 2023 advice (Tables 5 and 6)."))

# 5 which limits bind
B = SCR[T('industry_reported') & T('rule_2030') & (SCR.cut2040 >= 84.95) & (SCR.cut2040 < 95.5) & (SCR.net2050 <= 1)]
rows = []
for c, lim, nm in (('capture', 500, 'CO₂ capture 2050, filter 500 Mt'), ('capture', 425, 'CO₂ capture 2050, risk level 425 Mt'),
                   ('bioenergy', 20, 'Primary bioenergy 2050, filter 20 EJ'), ('bioenergy', 9, 'Primary bioenergy 2050, risk level 9 EJ'),
                   ('land_sink', 400, 'Land sink 2050, risk level 400 Mt'), ('h2_2030', 1.89, 'Hydrogen production 2030, filter 1.89 EJ'),
                   ('fe_decline', 20, 'Final energy decline 2020–2030, filter 20%')):
    v = B[c].dropna(); rows.append((nm, fmt(len(v)), fmt(int((v > lim).sum())), fmt(int(((v > lim) & (v <= lim * 1.1)).sum())), fmt(v.max(), 1)))
OUT.append(slide('screening', 'Which limits rule out most pathways?', table(['Limit', 'Pathways reporting it', 'Above the limit',
           'of which within +10%', 'Highest value'], rows, fs=17, widths=['36%', '', '', '', '']),
           f'Pathways with EU industry data, a 2030 cut of at least 55%, a 2040 cut of 85–95% and net zero by 2050: {len(B)} (screen-result-2026-11-24.csv). '
           'A pathway can be above more than one limit.'))

# 6 above 95%
X = SCR[T('industry_reported') & T('rule_2030') & (SCR.cut2040 >= 95)]
xs = X[(X.cut2040 <= 100) & T('filters_ok')[X.index]]
rows = [(short(r), fmt(r.cut2040, 1) + '%', fmt(r.net2050), fmt(r.capture), fmt(r.bioenergy, 1), 'above' if str(r.risk_ok) != 'True' else 'within') for r in xs.itertuples()]
body = (f'<p class="ans">{len(X)} pathways with EU industry data and a 55% cut in 2030 cut net emissions by 95% or more by 2040; '
        f'{int((X.cut2040 <= 100).sum())} of them by 95–100%. Of those, {len(xs)} pass the feasibility filters, and none stays within the risk levels:</p>'
        + table(['Pathway', '2040 cut', 'Net GHG 2050, Mt', 'CO₂ capture 2050, Mt', 'Bioenergy 2050, EJ', 'Risk levels'], rows, fs=16))
OUT.append(slide('screening', 'Are there pathways that cut 95–100% by 2040?', body, 'screen-result-2026-11-24.csv. The other 95–100% pathways '
           'fail a filter or the 2050 net-zero rule.'))

# 7 per cent below 2005 / 2024
def pct(i, y, base): v = ind(i, y); return None if v is None else 100 * (1 - v / base)
rows = []
for nm, m in SETS.items():
    ids = S[m[S.index]].ID.tolist()
    rows.append((nm, *[rng([pct(i, y, INV05) for i in ids]) for y in (2030, 2040, 2050)], rng([pct(i, 2040, INV24) for i in ids])))
WW = SD['WW']; tr = J('trend.json')['industry']
for sc, nm in (('WEM', 'With existing measures*'), ('WAM', 'With additional measures*')):
    f_ = INV24 / WW[sc]['industry']['2024']
    rows.append((nm, *[fmt(100 * (1 - WW[sc]['industry'][str(y)] * f_ / INV05)) for y in (2030, 2040, 2050)], fmt(100 * (1 - WW[sc]['industry']['2040'] * f_ / INV24))))
rows.append(('Trend 2005–2024 (regression)', *[fmt(100 * (1 - tr[str(y)] / INV05)) for y in (2030, 2040, 2050)], fmt(100 * (1 - tr['2040'] / INV24))))
OUT.append(slide('industry', 'How far below 2005 are industry emissions in each set?', table(['%', '2030 vs 2005', '2040 vs 2005', '2050 vs 2005', '2040 vs 2024'],
           rows, fs=16.5, widths=['27%', '', '', '', '']), f'Industry as in the chart (harmonised; REMIND-EU gross). Inventory: 2005 {fmt(INV05)} Mt, '
           f'2024 {fmt(INV24)} Mt (41% below 2005). * Member States\' projections harmonised to the 2024 inventory.'))

# 8-10 experimental views (images)
for k, q, t in (('pace', 'industry', 'How fast do industry emissions have to fall?'), ('budget', 'industry', 'How much does industry emit in total, 2025–2050?'),
                ('ladder', 'industry', 'Where does each pathway sit in 2030, 2040 and 2050?')):
    OUT.append(slide(q, t, f'<div class="fig" style="margin-top:4px"><img src="{img(f"annex_exp_{k}.png")}"></div>',
               'fig_industry_experimental.py; annual values between reported years are linear interpolations.'))

# 11 sub-sectors 2050
SEC = pd.concat([pd.read_csv(os.path.join(PS, 'chapter1-industry', f'{f}_sectors.csv')) for f in ('remind', 'jrc', 'ecagora')])
SEC = SEC[SEC.value.notna() & SEC.year.astype(str).isin(['2040', '2050'])]
nm = {int(r.ID): r.name for r in S.itertuples()}
rows = []
for (i, y), g in SEC.groupby(['ID', 'year']):
    if str(y) != '2050': continue
    v = {c: float(x) for c, x in zip(g.component, g.value)}
    rows.append((nm.get(int(i), str(i)), *[fmt(v.get(c)) for c in ('steel', 'cement', 'chemicals', 'non_ferrous', 'other', 'total')]))
OUT.append(slide('industry', 'Which industrial sectors still emit in 2050?', table(['Pathway', 'Steel', 'Cement', 'Chemicals', 'Non-ferrous', 'Other',
           'Total'], rows, fs=16, widths=['34%', '', '', '', '', '', '']), 'Mt CO₂ in 2050, as reported (not harmonised). REMIND-EU: energy CO₂ only for steel, '
           'net of removals booked to the sector (hence negative chemicals); POTEnCIA: energy + process. Only the pathways that report a sector split are '
           'shown (chapter1-industry/*_sectors.csv).'))

# 12 energy vs process CO2, as reported, and harmonisation effect
rows = []
for r in S.itertuples():
    d = IND.get(int(r.ID))
    if not d or d.get('co2e_2050') is None: continue
    e20, p20, e50, p50 = d['co2e_2020'], d['co2p_2020'], d['co2e_2050'], d['co2p_2050']
    rows.append((r.name, fmt(e20 + p20), fmt(e50), fmt(p50), fmt(e50 + p50), fmt(ind(r.ID, 2050))))
OUT.append(slide('method', 'How do the models report industry, and what does harmonisation change?', table(['Pathway', '2020 as reported (energy + process)',
           'Energy CO₂ 2050', 'Process CO₂ 2050', 'Total 2050 as reported', '2050 in the chart'], rows, fs=14, widths=['32%', '', '', '', '', '']),
           'Mt CO₂, ind_detail.json. The chart scales each pathway so that its base year equals the inventory (607.5 Mt in 2020; Agora: 665.7 Mt in 2018) '
           'and puts REMIND-EU on a gross basis.'))

# 13 REMIND-EU gross
rows = [(nm.get(int(i), g['scenario']), fmt(g['factor'], 3), *[fmt(g['add_back'][y]) for y in ('2030', '2040', '2050')]) for i, g in GROSS.items()]
body = ('<div class="two"><div>' + table(['REMIND-EU pathway', 'Harmonisation factor', 'Added back 2030', '2040', '2050'], rows, fs=15) + '</div>'
        '<div><p class="ans">REMIND-EU reports industry energy CO₂ <b>net</b> of removals it books to industry. For 07_NZ_CCS180_highImp in 2050 '
        '(Schreyer et al. 2025): gross +15 Mt, BECCS −18 Mt, CCS on synthetic fuels −16 Mt, carbon stored in plastics −28 Mt, net −47 Mt.</p>'
        '<p class="ans">The EC impact assessment and Agora report industry gross with removals separately, so REMIND-EU is put on the same basis: '
        'the removals are added back, scaled by each run\'s harmonisation factor. Fossil and process CCS stay netted, as in the inventory.</p>'
        '<p class="ans">Open point: the Advisory Board\'s REMIND 3.2 runs publish only net industry CO₂ (six of seven are negative in 2050 as reported) '
        'and cannot be put on a gross basis.</p></div></div>')
OUT.append(slide('method', 'Why are REMIND-EU pathways shown gross?', body, 'remind_gross.py, remind_gross.json; Mt CO₂ added back to the chart values.'))

# 14 scope of the inventory line
E = J('decomp_data/emis_eurostat.json'); G = J('decomp_data/crt_1A2g_subcategories.json')
rows = []
for y in ('2005', '2020', '2024'):
    full = sum(E[c][y] for c in ('CRF1A2', 'CRF2A', 'CRF2B', 'CRF2C', 'CRF2E', 'CRF2H')); ex = sum(G[c][y] for c in ('1.A.2.g.iii.', '1.A.2.g.v.', '1.A.2.g.vii.'))
    rows.append((y, fmt(full, 1), fmt(ex, 1), fmt(full - ex, 1)))
body = ('<div class="two"><div>' + table(['Year', '1.A.2 + 2.A, 2.B, 2.C, 2.E, 2.H', 'minus mining, construction, off-road (1.A.2.g.iii, v, vii)',
        'EU inventory line in the chart'], rows, fs=16) + '</div><div><p class="ans">The chart\'s industry is manufacturing energy use and industrial '
        'processes, without mining, construction and off-road machinery, to match what the models call industry.</p><p class="ans">Not included: '
        'product use and F-gases (2.D, 2.F, 2.G), refineries and blast-furnace gas burnt in power plants (energy supply). EEA\'s Trends and projections '
        'uses all of 1.A.2 and 2, so its industry numbers are higher.</p></div></div>')
OUT.append(slide('method', 'What exactly does "industry" cover?', body, 'Mt CO₂e, Eurostat env_air_gge (EU27, 2026 inventory submission) and EU CRT 2026 '
           'Table 1.A(a)s2 (decomp_data/).'))

# 15 projections
rows = []
for sc, nm_ in (('WEM', 'With existing measures'), ('WAM', 'With additional measures')):
    f_ = INV24 / WW[sc]['industry']['2024']
    rows.append((nm_, 'as reported', *[fmt(WW[sc]['industry'][str(y)]) for y in (2024, 2030, 2040, 2050)]))
    rows.append(('', f'in the chart (× {f_:.3f})', *[fmt(WW[sc]['industry'][str(y)] * f_) for y in (2024, 2030, 2040, 2050)]))
body = (table(['Member States\' projections, industry', '', '2024', '2030', '2040', '2050'], rows, fs=17) +
        '<p class="ans">Source: EEA, Member States\' GHG projections (submitted March 2025; eight Member States updated in March 2026), EU27, '
        'gap-filled, AR5. The 2024 value is a projection for most Member States, and the projections cover all of 1.A.2; scaling each line to the 2024 '
        'inventory removes both differences. The projections do not include the post-2030 framework for the 2040 target (EEA Trends and projections 2026).</p>')
OUT.append(slide('method', 'Where do the "existing / additional measures" lines come from?', body, 'wemwam.py, wemwam.json; Mt CO₂e.'))

# 16 trend
hp = (INV05 - INV24) / 19
rows = [('Linear regression on the inventory, 2005–2024', f'{tr["slope"]:.1f} Mt per year', fmt(tr['2030']), fmt(tr['2040']), fmt(tr['2050'])),
        ('Average pace 2005–2024 (first to last year)', f'{-hp:.1f} Mt per year', fmt(INV24 - hp * 6), fmt(INV24 - hp * 16), fmt(INV24 - hp * 26))]
OUT.append(slide('method', 'What is the trend line, and what would the average pace give?', table(['Trend', 'Slope', '2030', '2040', '2050'], rows, fs=18,
           widths=['40%', '', '', '', '']) + '<p class="ans">The chart shows the regression only (reviewers\' choice). The regression is fitted to all '
           'inventory years and is less sensitive to the 2005 and 2024 end points than the average pace.</p>', 'trend.json; Mt CO₂e.'))

# 17 decomposition
DC = J('decomp_results.json')
rows = [(k.replace('R ', ''), fmt(v['production']), fmt(v['intensity']), fmt(v['total']), fmt(v['output_share_pct'], 1) + '%')
        for k, v in DC['variants'].items() if k.startswith('R ')]
OUT.append(slide('history', 'Was the 2005–2024 decline lower output or cleaner production?', table(['Period', 'Production effect, Mt', 'Intensity effect, Mt',
           'Total change, Mt', 'Share from lower output'], rows, fs=18) + '<p class="ans">About 45% of the 2005–2024 decline came from lower output '
           'and 55% from lower emissions per unit of output. The split depends on the start year: from 2007 (pre-crisis peak) output explains more.</p>',
           'decomp_results.json (method R: sector-level index decomposition, docs-internal/industry-decomposition-audit-2026-11-26.md).'))

# 18 ETS
EC = J('ets/ets_industry_cap.json'); YS = ('2030', '2035', '2040', '2045', '2050')
rows = [(k, *[fmt(EC['cap'][k][y]) for y in YS]) for k in EC['cap']] + [('Industry share of ETS emissions', *[f'{100 * EC["industry_share"][y]:.0f}%' for y in YS])] + \
       [(f'Industry part: {k}', *[fmt(EC['industry_cap'][k][y]) for y in YS]) for k in EC['industry_cap']]
OUT.append(slide('policy', 'What would the ETS cap leave for industry?', table(['Mt CO₂e', *YS], rows, fs=16, widths=['40%', '', '', '', '', '']) +
           '<p class="ans">Caps approximated from the Secretariat\'s ETS chart and scaled to its cumulative budgets; industry share is the median of the '
           'pathways that report an ETS split (Schreyer CCS180, CCS350, CETO 2024). ETS installations cover about 55–75% of the industry emissions in the chart.</p>',
           'ets/ets_industry_cap.py, ets_industry_cap.json. Approximation, not an official cap path.'))

# 19a electricity and hydrogen in industry (as reported)
rows = []
for r in S.itertuples():
    d = IND.get(int(r.ID))
    if not d or d.get('fe_2050') is None: continue
    sh = lambda y: None if not d.get(f'fe_{y}') or d.get(f'el_{y}') is None else 100 * d[f'el_{y}'] / d[f'fe_{y}']
    rows.append((r.name, fmt(d['fe_2020'], 1), fmt(d['fe_2050'], 1), fmt(sh(2020)) + '%', fmt(sh(2040)) + '%', fmt(sh(2050)) + '%',
                 fmt(d.get('h2_2040'), 2), fmt(d.get('h2_2050'), 2)))
OUT.append(slide('industry', 'How much do the pathways electrify industry, and how much hydrogen does it use?', table(['Pathway', 'Final energy 2020, EJ',
           'Final energy 2050, EJ', 'Electricity share 2020', '2040', '2050', 'Hydrogen 2040, EJ', 'Hydrogen 2050, EJ'], rows, fs=13.5,
           widths=['30%', '', '', '', '', '', '', '']), 'As reported (ind_detail.json). Definitions differ: REMIND final energy includes feedstocks; '
           'POTEnCIA excludes non-energy use. Electricity excludes electrolysis in all models.'))

# 19b all sectors, 2040 and 2050, per set (chart basis)
SECN = [('supply', 'Energy supply (CO₂)'), ('industry', 'Industry (CO₂e; REMIND-EU gross)'), ('mobility', 'Transport (CO₂)'), ('buildings', 'Buildings (CO₂)'),
        ('agri', 'Agriculture (CH₄, N₂O)'), ('eco', 'LULUCF (CO₂)'), ('total', 'EU net GHG')]
rows = []
for k, lab in SECN:
    row = [lab]
    for m in (T('in_ecl'), T('in_esabcc2040')):
        ids = [i for i in S[m[S.index]].ID.tolist() if i in ROWS]
        for y in (2040, 2050): row.append(rng([ROWS[i].get(f'{k}_{y}') for i in ids]))
    rows.append(tuple(row))
OUT.append(slide('all sectors', 'Where do the residual emissions sit in 2040 and 2050?', table(['Mt, lowest–highest (median)', '85–90% set 2040', '2050',
           'Advisory Board set 2040', '2050'], rows, fs=15.5, widths=['24%', '', '', '', '']), 'Harmonised to the 2020 inventory per sector (sector_dump.json, '
           'as in the deck\'s sector charts). EC impact-assessment pathways not included (no comparable sector split); LULUCF negative = net removals.'))

# 19c steel and cement: output or intensity, 2025-2040
SC = J('scenario_steel_cement.json')['pathways']
rows = [(f'{v["model"]} · {v["scenario"].replace("07_NZ_", "")}', fmt(v['steel']['production'], 1), fmt(v['steel']['intensity'], 1), fmt(v['cement']['production'], 1),
         fmt(v['cement']['intensity'], 1), fmt(v['production'] + v['intensity'], 1)) for v in SC.values()]
OUT.append(slide('industry', 'In the pathways, do steel and cement emissions fall through lower output or cleaner production?', table(['Pathway (85–90% set)',
           'Steel: output effect', 'Steel: intensity effect', 'Cement: output effect', 'Cement: intensity effect', 'Total change'], rows, fs=17,
           widths=['28%', '', '', '', '', '']) + '<p class="ans">In all three pathways that report physical output, almost the entire 2025–2040 '
           'reduction in steel and cement comes from lower emissions per tonne; output changes little.</p>',
           'Mt CO₂, 2025–2040, LMDI-I additive per sub-sector (scenario_steel_cement.json). Only 3 of the 6 pathways report production; REMIND steel is energy CO₂ only.'))

# 19 investment
CO = pd.concat([pd.read_csv(os.path.join(PS, 'chapter1-industry', f'{f}_costs.csv')) for f in ('remind', 'jrc', 'ecagora')])
CO = CO[CO.value.notna() & CO.component.isin(['capex_industry', 'opex_industry', 'capex_ccs_industry'])]
rows = [(nm.get(int(r.ID), str(r.ID)), str(r.component).replace('_', ' '), str(r.year), str(r.value), str(r.unit)) for r in CO.itertuples()]
OUT.append(slide('costs', 'What do the pathways say about industrial investment?', table(['Pathway', 'Item', 'Year', 'Value', 'Unit'], rows, fs=15.5,
           widths=['30%', '', '', '', '']) + '<p class="ans">Only POTEnCIA (JRC) and the EC impact assessment publish industrial investment; REMIND '
           'publishes only total system cost. Price bases and definitions differ, so the numbers are not comparable across sources.</p>',
           'chapter1-industry/*_costs.csv (locators inside).'))

# ---------------- assemble: drop old annex, add the new one, keep the time-resolution table last
h = open(DECK).read()
olds = re.findall(r'<section class="slide[^"]*" data-annex="1">.*?</section>', h, flags=re.S)
keep = [s for s in olds if 'Time resolution of the scenario data' in s]
assert len(keep) == 1, 'time-resolution slide not found'
h = re.sub(r'<section class="slide[^"]*" data-annex="1">.*?</section>', '', h, flags=re.S)
secs = list(re.finditer(r'<section[^>]*>.*?</section>', h, flags=re.S)); end = secs[-1].end()
h = h[:end] + ''.join(OUT) + keep[0] + h[end:]
tot = len(re.findall(r'<section class="slide', h)); k = [0]
def num(m):
    k[0] += 1; return f'<div class="ctr">{k[0]} / {tot}</div>'
h = re.sub(r'<div class="ctr">[^<]*</div>', num, h)
open(DECK, 'w').write(h); print('annex slides', len(OUT) + 1, 'total', tot)
