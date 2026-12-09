"""Meeting deck: scenario basis for Chapter I of the industry report. Built for projection: short text, large figures.
Sections: how the pathway sets were obtained; Q1 pathway sets; Q2 model diversity; Q3 outputs (incl. the REMIND-EU
chemicals check); decisions; backup. Counts are computed from the repository's data files; figures come from
fig_industry_v2.py, fig_board_minis.py, fig_meeting.py and fig_chem_schreyer.py (run those first).
Writes Meeting_scenario_basis.html at the repo root. AI-compiled - pending Secretariat verification."""
import base64, json, os, re
import pandas as pd
H = os.path.dirname(os.path.abspath(__file__)); PS = os.path.dirname(H); ROOT = os.path.dirname(os.path.dirname(PS))
src = open(os.path.join(ROOT, 'settings3.html')).read()
head = src[:src.index('<section')]; secs = list(re.finditer(r'<section[^>]*>.*?</section>', src, flags=re.S)); tail = src[secs[-1].end():]
tol = [m.group(0) for m in secs if 'For decision · 2' in m.group(0)][0]
img = lambda f: 'data:image/png;base64,' + base64.b64encode(open(os.path.join(H, 'deck_v2', f), 'rb').read()).decode()

SCR = pd.read_csv(os.path.join(PS, 'screen-result-2026-11-24.csv')); T = lambda c: SCR[c].astype(str) == 'True'
CH = json.load(open(os.path.join(H, 'chem_values.json')))

CSS = ('<style>.bt{border-collapse:collapse;width:100%;font-size:29px;margin-top:22px}.bt td,.bt th{padding:15px 16px;border-bottom:1px solid #dfe5e7;'
       'text-align:left;vertical-align:top}.bt th{background:#608c95;color:#fff;font-weight:700}.bt td.n{font-weight:700;color:#2c2d2d}'
       '.big{width:100%;max-height:800px;object-fit:contain;display:block;margin:6px auto 0}.cap{font-size:15px;color:#6b6b6b;margin-top:8px}'
       '.pts{font-size:28px;line-height:1.45;color:#2c2d2d;margin-top:18px}.pts li{margin:0 0 14px 30px}'
       '.g2{display:grid;grid-template-columns:3.2fr 1fr;gap:36px;align-items:center;margin-top:6px}.g2e{display:grid;grid-template-columns:1fr 1fr;gap:30px;margin-top:10px}'
       '.box{background:#f6f8f9;border-top:8px solid #608c95;padding:26px 32px;min-height:560px}.box h3{font-size:38px;margin-bottom:12px}'
       '.box li{font-size:34px;line-height:1.4;margin:0 0 12px 28px;color:#2c2d2d}.kpi{font-size:26px;line-height:1.35;color:#2c2d2d}'
       '.kpi b{display:block;font-size:38px;white-space:nowrap;color:#3f6670;margin-top:16px}.o3{display:grid;grid-template-columns:repeat(3,1fr);gap:26px;margin-top:20px}'
       '.o3 div{background:#f6f8f9;border-top:8px solid #608c95;padding:14px 16px}.o3 img{width:100%;display:block}.o3 p{font-size:30px;font-weight:700;margin-top:12px;color:#2c2d2d}'
       '.dec td.d{background:#fff4ec;width:26%}</style>')
def slide(kicker, title, body, cap=''):
    return f'{CSS}<p class="kicker">{kicker}</p><h2 class="m" style="font-size:44px">{title}</h2>{body}' + (f'<p class="cap">{cap}</p>' if cap else '')
OUT = []
DECBAR = lambda opts: ('<div style="display:grid;grid-template-columns:auto 1fr;gap:26px;align-items:center;margin-top:22px;background:#fff4ec;'
    'border-left:8px solid #f26119;padding:18px 26px"><span style="font-size:30px;font-weight:800;color:#2c2d2d">Discussion and decision</span>'
    f'<span style="font-size:28px;color:#474747">{opts}&nbsp;&nbsp;&nbsp;Decision: ____________________________</span></div>')

# title, agenda
OUT.append(('div', '<h1>Scenario basis for Chapter I</h1><p>Industry report · December 2026</p>'))
OUT.append(('', slide('Purpose', 'How we use the scenarios in the report', '<div style="display:grid;grid-template-columns:1fr 1fr;gap:34px;margin-top:34px">''<div class="box" style="min-height:0;padding:28px 34px"><div style="font-size:22px;font-weight:800;color:#f26119;letter-spacing:.08em">USE 1</div><h3 style="color:#3f6670;font-size:36px;margin-top:6px">Introductory part</h3><p style="font-size:27px;line-height:1.4;color:#2c2d2d;margin-top:10px">How much GHG reduction (X–Y%) is expected in industry to reach the EU climate objectives: what is needed, and what is feasible.</p><p style="font-size:22px;color:#5b5b5b;margin-top:22px">Depends on: Q1 pathway sets · Q2 tolerance · Q3 model diversity</p></div>''<div class="box" style="min-height:0;padding:28px 34px"><div style="font-size:22px;font-weight:800;color:#f26119;letter-spacing:.08em">USE 2</div><h3 style="color:#3f6670;font-size:36px;margin-top:6px">Analysis of needs for mitigation options</h3><p style="font-size:27px;line-height:1.4;color:#2c2d2d;margin-top:10px">Selected parameters from the more granular scenarios to illustrate the scale of technologies and resources (e.g. biomass), alongside other data points from the literature.</p><p style="font-size:22px;color:#5b5b5b;margin-top:22px">Depends on: Q4 how deep we use the scenario results</p></div>''</div>')))
OUT.append(('', slide('Agenda', 'Meeting agenda', '<table class="bt" style="font-size:34px;margin-top:40px"><tr><td class="n" style="width:6%">1</td><td>Pathway sets: how we obtained them; Q1 which set or sets; Q2 the 10% tolerance</td><td class="n" style="width:16%;text-align:right">30 min</td></tr><tr><td class="n" style="width:6%">2</td><td>Q3 · Model diversity</td><td class="n" style="width:16%;text-align:right">5 min</td></tr><tr><td class="n" style="width:6%">3</td><td>Q4 · Granular data from the scenarios: which outputs to present</td><td class="n" style="width:16%;text-align:right">10 min</td></tr><tr><td class="n" style="width:6%">4</td><td>AOB</td><td class="n" style="width:16%;text-align:right">5 min</td></tr><tr style="background:#eef3f4"><td></td><td class="n">Total</td><td class="n" style="text-align:right">50 min</td></tr></table>')))

# sources
GRP = [('Scenario databases', lambda s: s in ('SC', 'AR6db', 'ESABCC', 'ESABCC2023db', 'ESABCC2023db_downscaled', 'ENGAGE_T34', 'CDLINKSdb', 'COMMITdb', 'IAMPARIS') or s.lower().startswith('ngfs')),
       ('EU research projects', lambda s: s.lower().startswith(('ecemf', 'deeds', 'circeular', 'navigate', 'iamc', 'iamcompact'))),
       ('Peer-reviewed studies', lambda s: s.startswith(('Schreyer', 'ElecH2', 'Merfort', 'Strefler', 'Luderer', 'Rodrigues', 'Bantje', 'Frilingou'))),
       ('EU institutions (EC, JRC)', lambda s: s.startswith(('EC_', 'JRC', 'TYNDP'))), ('Other studies', lambda s: True)]
SCR['grp'] = None
for nm, f in GRP: SCR.loc[SCR.grp.isna() & SCR.src.astype(str).map(f), 'grp'] = nm
r30 = T('industry_reported') & T('rule_2030'); inset = T('in_ecl') | T('in_ecl_plus10') | T('in_esabcc2040')
# readable names of the sources in each group (source codes as recorded in the screening file)
SRCN = {'SC': 'IIASA Scenario Compass', 'AR6db': 'IPCC AR6 database', 'ESABCC': "Advisory Board 2023 explorer", 'ESABCC2023db': "Advisory Board 2023 database",
        'ESABCC2023db_downscaled': '(downscaled)', 'ENGAGE_T34': 'ENGAGE', 'CDLINKSdb': 'CD-LINKS', 'COMMITdb': 'COMMIT', 'IAMPARIS': 'IAMPARIS',
        'deeds': 'DEEDS', 'CircEUlar': 'CircEUlar', 'navigate': 'NAVIGATE', 'IAMC_GCAM': 'IAM COMPACT (GCAM)', 'IAMCOMPACT_S15': 'IAM COMPACT S15',
        'Schreyer': 'Schreyer 2025', 'ElecH2': 'Schreyer 2024', 'Rodrigues2026': 'Rodrigues 2026', 'Bantje2026_feedstock': 'Bantje 2026', 'Frilingou2026': 'Frilingou 2026',
        'Luderer2022_DeepEl': 'Luderer 2022', 'EC_IA2040': 'EC 2040 impact assessment', 'EC_SWD2026_616': 'EC ETS-review IA 2026',
        'JRC_CETO2024': 'JRC CETO 2024', 'JRC': 'JRC CETO/POLES 2025', 'Agora2023': 'Agora 2023', 'UBA2026': 'UBA 2026', 'POLIZERO': 'POLIZERO 2025',
        'CLEVER2023': 'CLEVER 2023', 'PAC2024': 'PAC 2.0 2024', 'CompassLexecon2024': 'Compass Lexecon 2024', 'StrategicPerspectives2023': 'Strategic Perspectives 2023',
        'ClimateSolutions_GEME3': 'Climate Solutions (GEM-E3)'}
def _srcs(nm):
    out = []
    for c in sorted(SCR.src[SCR.grp == nm].astype(str).unique(), key=lambda c: -int((SCR.src == c).sum())):
        t = SRCN.get(c)
        if t is None:
            if c.startswith(('NGFS', 'ngfs')): t = 'NGFS phases 3–5'
            elif c.startswith('Merfort'): t = 'Merfort 2023–2026'
            elif c.startswith('Strefler'): t = 'Strefler 2021–2024'
            elif c.startswith('JRC_GECO'): t = 'JRC GECO 2018–2024'
            elif c.startswith('EC_REF'): t = 'EC Reference 2016, 2020'
            elif c.startswith('TYNDP'): t = 'TYNDP 2022, 2024'
            elif c.lower().startswith('ecemf'): t = 'ECEMF'
            elif c.startswith('navigate'): t = 'NAVIGATE'
            else: t = c
        if t not in out and t != '(downscaled)': out.append(t)
    return ', '.join(out)
rows = ''.join(f'<tr><td class="n">{nm}<div style="font-size:15px;font-weight:400;color:#5b5b5b;line-height:1.3;margin-top:3px">{_srcs(nm)}</div></td>'
               f'<td>{int((SCR.grp == nm).sum()):,}</td><td>{int(((SCR.grp == nm) & r30).sum()):,}</td>'
               f'<td>{int(((SCR.grp == nm) & inset).sum())}</td></tr>' for nm, _ in GRP)
rows += f'<tr style="background:#eef3f4"><td class="n">Total ({SCR.src.nunique()} sources)</td><td class="n">{len(SCR):,}</td><td class="n">{int(r30.sum()):,}</td><td class="n">{int(inset.sum())}</td></tr>'
OUT.append(('', slide('Pathway sets', 'Sources of the scenarios', '<table class="bt" style="font-size:24px;margin-top:14px"><tr><th style="width:58%">Source group and sources screened</th><th>Pathways</th>'
    '<th>With industry data and 2030 cut ≥ 55%</th><th>In a set</th></tr>' + rows + '</table>', 'screen-result-2026-11-24.csv. AI-compiled — pending Secretariat verification.')))

# screening steps
# limits read from the screening workbook (sheet Limits), not typed by hand
_L = pd.read_excel(os.path.join(ROOT, 'EU_pathway_screening_three_sets.xlsx'), sheet_name='Limits', header=2).set_index('Item')['Value']
_g = lambda k: _L[k]
_FIL = [('EU CO₂ capture 2050', f"≤ {_g('Filter: EU CO2 capture 2050'):.0f} Mt"), ('EU primary bioenergy 2050', f"≤ {_g('Filter: EU primary bioenergy 2050'):.0f} EJ"),
        ('World CO₂ storage 2050', f"≤ {_g('Filter: world CO2 storage 2050'):,.0f} Mt"), ('World primary bioenergy 2050', f"≤ {_g('Filter: world primary bioenergy 2050'):.0f} EJ"),
        ('EU hydrogen production 2030', f"≤ {_g('Filter: EU hydrogen production 2030'):.2f} EJ"), ('EU final-energy decline 2020–2030', f"≤ {_g('Filter: EU final energy decline 2020–2030'):.0f}%")]
_RSK = [('EU CO₂ capture 2050', f"≤ {_g('Risk level: EU CO2 capture 2050'):.0f} Mt"), ('EU primary bioenergy 2050', f"≤ {_g('Risk level: EU primary bioenergy 2050'):.0f} EJ"),
        ('EU land sink 2050', f"≤ {_g('Risk level: EU land sink 2050'):.0f} Mt")]
_box = lambda t, items, c: (f'<div style="background:#f6f8f9;border-top:6px solid {c};padding:12px 20px"><div style="font-size:24px;font-weight:800;color:#2c2d2d;margin-bottom:6px">{t}</div>'
    + ''.join(f'<div style="display:flex;justify-content:space-between;font-size:21px;line-height:1.5;color:#2c2d2d"><span>{a}</span><b>{b}</b></div>' for a, b in items) + '</div>')
_SRC = {'ESABCC': 'Advisory Board 2023', 'Schreyer': 'Schreyer et al. 2025', 'ElecH2': 'Schreyer et al. 2024', 'Rodrigues2026': 'Rodrigues et al. 2026',
        'Agora2023': 'Agora Energiewende 2023', 'JRC_CETO2024': 'JRC CETO 2024', 'JRC': 'JRC CETO 2025', 'ecemf': 'ECEMF 2023', 'POLIZERO': 'Panos et al. 2025',
        'EC_IA2040': 'EC impact assessment 2024'}
def _runs(m):
    X = SCR[m].sort_values('cut2040')
    return ''.join(f'<div style="line-height:1.32"><b>{str(r.model).split(" (")[0].replace("PRIMES-GAINS-GLOBIOM", "PRIMES")}</b> · '
                   f'{str(r.scenario).replace(" [Pre-Release 2023-11-14]", "").replace("Clean Energy Technology Observatory 2025 Scenario", "CETO 2025").replace(" (Central Scenario)", "")}'
                   f' <span style="color:#6b6b6b">({_SRC.get(r.src, r.src)})</span></div>' for r in X.itertuples())
_rbox = lambda t, m, c: (f'<div style="border-top:5px solid {c};background:#f6f8f9;padding:8px 12px;font-size:13px;color:#2c2d2d">'
                         f'<div style="font-size:15px;font-weight:800;margin-bottom:4px">{t}</div>{_runs(m)}</div>')
_lim = lambda t, items: f'<b>{t}:</b> ' + ' · '.join(f'{a} {b}' for a, b in items)
LIMBOX = ('<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px;margin-top:12px">'
          + _rbox('85–90% set (6)', T('in_ecl'), '#2f8ca3') + _rbox('90–95% set (9)', T('in_esabcc2040'), '#5a9a3a')
          + _rbox('Added by the 10% tolerance (8)', T('in_ecl_plus10') & ~T('in_ecl'), '#e9b7b2') + '</div>'
          + f'<div style="font-size:14px;color:#3b3b3b;margin-top:10px;line-height:1.4">{_lim("Feasibility filters", _FIL)}<br>{_lim("Risk levels", _RSK)}</div>')
def funnel(w, n, f, r):
    m = r30.copy(); a = [int(m.sum())]
    for c in (w, n, f, r): m = m & T(c); a.append(int(m.sum()))
    return a
fe, fr, fa = funnel('window_85_90', 'net_ecl', 'filters_ok', 'risk_ok'), funnel('window_85_90', 'net_ecl_plus10', 'filters_plus10_ok', 'risk_plus10_ok'), funnel('window_90_95', 'net_esabcc2040', 'filters_ok', 'risk_ok')
STEPS = [('Industry data, 2030 cut ≥ 55%', *[x[0] for x in (fe, fa, fr)]), ('2040 cut: 85–90% · 90–95% · (85–90%)', *[x[1] for x in (fe, fa, fr)]),
         ('Net GHG 2050: ≤ 0 · ≤ 0 · (≤ 50 Mt)', *[x[2] for x in (fe, fa, fr)]), ('Feasibility filters (variant: +10%)', *[x[3] for x in (fe, fa, fr)]),
         ('Risk levels (variant: +10%)', *[x[4] for x in (fe, fa, fr)]), ('Drop sensitivity variants of the same study (90–95% set only)', '', int(T('in_esabcc2040').sum()), '')]
rows = ''.join(f'<tr><td>{a}</td><td class="n">{b}</td><td class="n">{c}</td><td style="color:#8a8a8a">{d}</td></tr>' for a, b, c, d in STEPS)
OUT.append(('', slide('Pathway sets', 'Screening steps and pathways remaining', '<table class="bt" style="font-size:21px;margin-top:10px"><tr><th style="width:52%">Step</th>'
    '<th style="background:#2f8ca3">85–90%</th><th style="background:#5a9a3a">90–95%</th><th style="background:#e9b7b2;color:#5b2a26">Variant: 10% tolerance</th></tr>' + rows + '</table>' + LIMBOX,
    "Filters and risk levels from the Advisory Board's 2023 advice (Tables 5–6).")))

# Q1
OUT.append(('', slide('Question 1 · pathway sets', 'Industry emissions in the two sets', f'<img class="big" style="max-height:840px" src="{img("f3_industry_v2_box.png")}">',
    'Industry harmonised to the EU inventory; REMIND-EU on a gross basis.')))
PROS = ['More pathways and models (15 vs 6)', 'Robustness: findings shared by both sets', 'Shows how the 2040 level shapes the route', "Continuity with the Board's 2040 advice"]
CONS = ['Goes beyond the legislated target', 'Risk of looking tied to the 2023 advice', '6 of the 9 from one REMIND study (2023 advice)', 'Harder message: two sets, two colours']
OUT.append(('', slide('Question 1 · pathway sets', 'Showing both sets: pros and cons', '<div class="g2e">'
    '<div class="box" style="border-top-color:#5a9a3a"><h3 style="color:#3f6b2a">Pros</h3><ul>' + ''.join(f'<li>{p}</li>' for p in PROS) + '</ul></div>'
    '<div class="box" style="border-top-color:#d0473c"><h3 style="color:#a23a32">Cons</h3><ul>' + ''.join(f'<li>{c}</li>' for c in CONS) + '</ul></div></div>')))
OUT.append(('', slide('Question 1 · pathway sets', 'Options', '<div class="o3">'
    f'<div><img src="{img("mini_A_ecl_only.png")}"><p>A · 85–90% only</p></div><div><img src="{img("mini_B_side_by_side.png")}"><p>B · Both, side by side</p></div>'
    f'<div><img src="{img("mini_C_merged.png")}"><p>C · One merged 85–95% set</p></div></div>'
    + DECBAR('A · B · C'))))
X = SCR[T('in_ecl_plus10') & ~T('in_ecl')].sort_values('cut2040')
def nm_(r):
    sc = str(r.scenario).replace('07_NZ_', '').replace(' [Pre-Release 2023-11-14]', '').replace('Clean Energy Technology Observatory 2025 Scenario', 'CETO 2025')
    m = str(r.model).split(' (')[0].replace('PRIMES-GAINS-GLOBIOM', 'PRIMES (EC IA)')
    return f'{m} · {sc}'
def cl(v, lim, fmt, risk=None):
    if v != v: return '<td style="color:#9a9a9a">–</td>'
    t = fmt.format(v).replace('-', '−')
    if v > lim: return f'<td style="background:#f6d3cf;font-weight:700">{t} <span style="font-size:15px">(+{100 * (v / lim - 1):.0f}%)</span></td>' if lim > 1 else f'<td style="background:#f6d3cf;font-weight:700">{t}</td>'
    if risk is not None and v > risk: return f'<td style="background:#f6d3cf;font-weight:700">{t} <span style="font-size:15px">(+{100 * (v / risk - 1):.0f}%)</span></td>'
    return f'<td>{t}</td>'
trs = ''.join(f'<tr><td class="n">{nm_(r)}</td>{cl(r.net2050, 1, "{:+.0f}")}{cl(r.capture, 500, "{:.0f}", 425)}{cl(r.bioenergy, 20, "{:.1f}", 9)}'
              f'{cl(r.land_sink, 400, "{:.0f}")}{cl(r.h2_2030, 1.89, "{:.2f}")}{cl(r.fe_decline, 20, "{:.0f}%")}</tr>' for r in X.itertuples())
TT = ('<table class="bt" style="font-size:19px;margin-top:10px"><tr><th style="width:27%">Added pathway</th><th>Net GHG 2050, Mt<br><span style="font-weight:400">rule ≤ 0</span></th>'
      '<th>CO₂ capture 2050, Mt<br><span style="font-weight:400">risk 425 · filter 500</span></th><th>Bioenergy 2050, EJ<br><span style="font-weight:400">risk 9 · filter 20</span></th>'
      '<th>Land sink 2050, Mt<br><span style="font-weight:400">risk 400</span></th><th>Hydrogen 2030, EJ<br><span style="font-weight:400">filter 1.89</span></th>'
      '<th>Final-energy decline 2020–30<br><span style="font-weight:400">filter 20%</span></th></tr>' + trs + '</table>')
OUT.append(('', slide('Question 2 · tolerance', 'Widening the 85–90% set with a 10% tolerance on the limits', TT + DECBAR('Yes · No'),
    'Shaded: beyond the rule or limit of the 85–90% set (in brackets: how far above). Values as reported in the screening (screen-result-2026-11-24.csv). '
    'Chart of the 14 pathways: backup.')))
OUT.append(('', slide('Question 2 · tolerance', 'Both sets with the tolerance pathways included and flagged', f'<img class="big" style="max-height:840px" src="{img("f3_industry_v2_flag.png")}">',
    'Same tolerance in both sets (+10% on the bioenergy and CO₂-capture limits, net GHG 2050 ≤ 50 Mt). 85–90%: adds the 8 pathways of the tolerance set. '
    '90–95%: adds EC impact assessment S3 (CO₂ capture 452 Mt, risk level 425 Mt); the other 17 candidates are sensitivity variants and are not added. '
    'Industry harmonised; REMIND-EU gross.')))

# Q2
OUT.append(('', slide('Question 3 · model diversity', 'Model families in each set', f'<img class="big" style="width:92%" src="{img("meet_families.png")}">',
    'REMIND includes versions 3.2, 2.1 and REMIND-EU from different teams; the runs share one model structure. Agora: power, gas and hydrogen optimised with Artelys Crystal Super Grid, demand from TEP Energy (buildings) and Wuppertal Institute (industry).')))
OUT.append(('', slide('Question 3 · model diversity', 'Options', f'<img class="big" style="max-height:600px" src="{img("meet_div_options.png")}">'
    '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:18px;margin-top:10px;font-size:20px;line-height:1.3;color:#2c2d2d">'
    '<div>Accept the limited diversity; state it as a caveat in the text</div><div>Colour or mark each pathway by its model</div><div>Add the 8 pathways of the 10% tolerance set</div>'
    '<div>Report one value per model instead of all runs</div>'
    '<div>Compare with industry studies outside the set</div></div>' + DECBAR('0 · 1 · 2 · 3 · 4 (1–4 can be combined)'),
    'Industry 2040, harmonised; REMIND-EU gross. Options 0–3 use the pathway values; option 4 is schematic.')))

# Q3
OUT.append(('', slide('Question 4 · outputs', 'Pathways reporting each output', f'<img class="big" style="width:92%" src="{img("meet_outputs.png")}">',
    'Of the 23 pathways in the three sets. Definitions differ between models (e.g. REMIND final energy includes feedstocks).')))
OUT.append(('', slide('Question 4 · outputs · example', 'Chemicals in REMIND-EU (Schreyer et al. 2025)',
    '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:22px;margin-top:14px">'
    + ''.join(f'<div><p style="font-size:24px;font-weight:800;color:#2c2d2d;margin-bottom:6px">{t}</p><img style="width:100%" src="{img(f_)}"></div>'
              for t, f_ in (('Emissions by carbon origin', 'chem_emissions.png'), ('Final energy incl. feedstocks', 'chem_energy.png'),
                            ('Investment in supply technologies', 'chem_invest.png'))) + '</div>'
    + '<div style="margin-top:14px;background:#fff4ec;border-left:8px solid #f26119;padding:14px 26px">'
    '<div style="display:flex;gap:26px;align-items:baseline"><span style="font-size:30px;font-weight:800;color:#2c2d2d;white-space:nowrap">Discussion and decision</span>'
    '<span style="font-size:26px;color:#2c2d2d">How deep can we go in using the scenario results?</span></div>'
    '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:10px;font-size:21px;color:#3b3b3b;line-height:1.3">'
    '<div><b>A · Emissions only</b><br>industry totals and derived indicators (23 of 23 pathways)</div>'
    '<div><b>B · + Energy and process</b><br>energy vs process CO₂, electricity, hydrogen (18 of 23)</div>'
    '<div><b>C · + Sub-sectors and technologies</b><br>steel, cement, chemicals, investment (2–10 of 23; examples only)</div></div>'
    '<div style="font-size:22px;color:#474747;margin-top:8px">Decision: ____________________________</div></div>',
    'Scenario 07_NZ_CCS180_highImp, as reported (Zenodo 10.5281/zenodo.17132530). Inventory 2020: Eurostat env_air_gge, CRF 1.A.2.c + 2.B. '
    'Investment is economy-wide; REMIND reports no investment by the chemicals sector.')))

OUT.append(('div', '<h1>AOB</h1>'))
OUT.append(('div', '<h1>Backup</h1>'))
OUT.append(('', re.sub(r'<div class="ctr">[^<]*</div>', '', re.sub(r'^<section[^>]*>|</section>$', '', tol)).replace('For decision · 2', 'Backup')
            .replace('Widen the ECL-compatible set with a 10% tolerance on the bioenergy and CO₂-capture limits?', 'The 8 pathways added by the 10% tolerance')))
OUT.append(('', slide('Backup', '85–90% set and the 8 pathways added by the 10% tolerance', f'<img class="big" style="max-height:820px" src="{img("dec2_tolerance.png")}">',
    'Industry harmonised to the EU inventory; REMIND-EU on a gross basis.')))
OUT.append(('', slide('Backup', 'Assumptions behind the industry chart', '<ul class="pts" style="font-size:25px">'
    '<li><b>Scope</b>: CRF 1.A.2 without mining, construction, off-road; 2.A–2.C, 2.E, 2.H (2024: 527.5 Mt)</li>'
    '<li><b>Harmonisation</b>: base year scaled to the inventory (2020; Agora 2018)</li>'
    '<li><b>Gross basis</b>: REMIND-EU removals booked to industry added back</li>'
    '<li><b>Projections</b>: Member States (EEA), scaled to the 2024 inventory</li>'
    '<li><b>Trend</b>: linear regression 2005–2024</li><li><b>Time steps</b>: 2030, 2040, 2050</li></ul>')))

import sys; sys.path.insert(0, H); from build_meeting_backup import backup
for x in backup(): OUT.append(('', x))
body = ''.join(f'<section class="slide {cls}">{x}<div class="ctr">{k + 1} / {len(OUT)}</div></section>' for k, (cls, x) in enumerate(OUT))
html = re.sub(r'<title>[^<]*</title>', '<title>Scenario basis for Chapter I</title>', head + body + tail)
open(os.path.join(ROOT, 'Meeting_scenario_basis.html'), 'w').write(html); print('slides', len(OUT))
