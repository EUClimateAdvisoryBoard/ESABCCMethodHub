"""Backup slides for the meeting deck: a data inventory of the three pathway sets (85-90%, 90-95%, 10% tolerance
variant) so that questions on the runs, their sources, emissions and screening values can be answered.

Returns a list of slide bodies (HTML). Data: screen-result-2026-11-24.csv (screening values), sector_dump.json +
new_sector.json (sector emissions harmonised to the inventory), remind_gross.json (REMIND-EU on a gross basis),
ind_detail.json (industry as reported), and the background slides of the three-sets deck annex (settings3.html,
add_annex_qa.py). Source descriptions are those documented in this repository (README.md of pathway-screening,
new_members_provenance.md, existing_ct_provenance.md); scenario labels are shown as published and not interpreted.
AI-compiled - pending Secretariat verification."""
import json, os, re
import pandas as pd
H = os.path.dirname(os.path.abspath(__file__)); PS = os.path.dirname(H); ROOT = os.path.dirname(os.path.dirname(PS))
J = lambda f: json.load(open(os.path.join(H, f)))
SCR = pd.read_csv(os.path.join(PS, 'screen-result-2026-11-24.csv')); T = lambda c: SCR[c].astype(str) == 'True'
SD = J('sector_dump.json'); ROWS = {r['id']: dict(r) for r in SD['rows'] + J('new_sector.json')}
for i, g in J('remind_gross.json')['rows'].items():
    for y, a in g['add_back'].items():
        if ROWS.get(int(i), {}).get(f'industry_{y}') is not None: ROWS[int(i)][f'industry_{y}'] += a
IND = {r['id']: r for r in J('ind_detail.json')}; IA = SD['IA']['industry']; IAID = {2421: 'S2', 2423: 'LIFE'}

# study-level information documented in the repository (no invented descriptions)
STUDY = {'ESABCC': ('Advisory Board (2023), scientific advice on the 2040 target', 'REMIND 3.2 runs from the scenario explorer of the 2040 advice', '2023'),
         'Schreyer': ('Schreyer et al. (2025), Nature Communications', 'REMIND-EU; Zenodo 10.5281/zenodo.17132530 (AllScenarioData.mif)', '2025'),
         'ElecH2': ('Schreyer et al. (2024), electricity and hydrogen imports', 'REMIND-EU; Zenodo 10.5281/zenodo.10853459 (ScenarioData.mif)', '2024'),
         'Rodrigues2026': ('Rodrigues et al. (2026), Nature Communications', 'REMIND-EU; Zenodo 10.5281/zenodo.18661988; reference run of 337', '2026'),
         'Agora2023': ('Agora Energiewende (2023), Breaking free from fossil gas', 'EU Gas Exit Pathway (central); Artelys Crystal Super Grid, TEP Energy, Wuppertal Institute', '2023'),
         'JRC_CETO2024': ('JRC (2024), Clean Energy Technology Observatory', 'POTEnCIA, CETO 2024 scenario; 5-year and annual reports', '2024'),
         'JRC': ('JRC (2025), Clean Energy Technology Observatory', 'POTEnCIA 4.2, CETO 2025 scenario (IAMC workbook)', '2025'),
         'ecemf': ('European Climate and Energy Modelling Forum (ECEMF), WP1', 'REMIND 2.1 NetZero, pre-release of 14 Nov 2023', '2023'),
         'POLIZERO': ('Panos et al. (2025), POLIZERO', 'JRC-EU-TIMES, CLI scenario; Zenodo 10.5281/zenodo.16759092 (results workbook)', '2025'),
         'EC_IA2040': ('European Commission (2024), 2040 impact assessment, SWD(2024) 63', 'PRIMES-GAINS-GLOBIOM; Annex 8 graph data', '2024')}
S = SCR[T('in_ecl') | T('in_ecl_plus10') | T('in_esabcc2040')].copy()
S['scen'] = S.scenario.astype(str).str.replace(' [Pre-Release 2023-11-14]', '', regex=False).str.replace('Clean Energy Technology Observatory 2025 Scenario', 'CETO 2025', regex=False)
S['mod'] = S.model.astype(str).str.split(' \\(').str[0]
SETS = [('85–90% set', T('in_ecl'), '#2f8ca3'), ('90–95% set (Advisory Board 2040)', T('in_esabcc2040'), '#5a9a3a'),
        ('Variant: 10% tolerance (added pathways only)', T('in_ecl_plus10') & ~T('in_ecl'), '#d0473c')]
def members(m): return S[m[S.index]].sort_values('cut2040')

CSS = ('<style>.bk{border-collapse:collapse;width:100%;margin-top:12px}.bk td,.bk th{padding:6px 8px;border-bottom:1px solid #dfe5e7;text-align:left;vertical-align:top}'
       '.bk th{color:#fff;font-weight:700}.bk td.n{font-weight:700}.bkn{font-size:14px;color:#6b6b6b;margin-top:8px}</style>')
def fmt(v, d=0):
    if v is None or (isinstance(v, float) and v != v): return '–'
    t = f'{v:,.{d}f}'
    if t.lstrip('-').strip('0.,') == '': t = t.lstrip('-')
    return t.replace('-', '−')
def slide(kicker, title, head, rows, col, fs=17, note='', widths=None):
    w = widths or [''] * len(head)
    th = ''.join(f'<th style="background:{col};{f"width:{x}" if x else ""}">{h}</th>' for h, x in zip(head, w))
    tr = ''.join('<tr>' + ''.join(f'<td{" class=n" if k == 0 else ""}>{c}</td>' for k, c in enumerate(r)) + '</tr>' for r in rows)
    return (f'{CSS}<p class="kicker">{kicker}</p><h2 class="m" style="font-size:36px">{title}</h2>'
            f'<table class="bk" style="font-size:{fs}px"><tr>{th}</tr>{tr}</table>' + (f'<p class="bkn">{note}</p>' if note else ''))
def ind(i, y):
    if i in IAID: return IA[IAID[i]][(y - 2030) // 10]
    return ROWS.get(i, {}).get(f'industry_{y}')

def backup():
    OUT = []
    for nm, m, col in SETS:
        X = members(m)
        # 1 register
        rows = [(f'{r.ID}', f'{r.mod}', f'<code style="font-size:14px">{r.scen}</code>', STUDY.get(r.src, (r.src, '', ''))[0], STUDY.get(r.src, ('', '', ''))[1]) for r in X.itertuples()]
        OUT.append(slide(f'Backup · {nm}', f'{nm}: pathways and sources', ['ID', 'Model', 'Scenario (label as published)', 'Study', 'Data source'], rows, col, fs=15,
                         widths=['5%', '13%', '22%', '28%', ''], note='Scenario labels are shown as published; their design is documented in the source studies.'))
        # 2 screening values
        rows = [(f'{r.mod} · {r.scen}', fmt(r.cut2030, 1) + '%', fmt(r.cut2040, 1) + '%', fmt(r.net2050), fmt(r.capture), fmt(r.bioenergy, 1), fmt(r.land_sink),
                 fmt(r.h2_2030, 2), fmt(r.fe_decline) + ('%' if r.fe_decline == r.fe_decline else '')) for r in X.itertuples()]
        OUT.append(slide(f'Backup · {nm}', f'{nm}: screening values', ['Pathway', 'Cut 2030', 'Cut 2040', 'Net GHG 2050, Mt', 'CO₂ capture 2050, Mt',
                         'Bioenergy 2050, EJ', 'Land sink 2050, Mt', 'H₂ 2030, EJ', 'Final-energy decline 2020–30'], rows, col, fs=15, widths=['27%'] + [''] * 8,
                         note='Cuts against 1990 (net GHG incl. LULUCF, harmonised to the 2015 inventory). Values as used in the screening (screen-result-2026-11-24.csv).'))
        # 3 sector emissions 2040 and 2050
        for y in (2040, 2050):
            rows = []
            for r in X.itertuples():
                d = ROWS.get(int(r.ID))
                vals = [fmt(d.get(f'{k}_{y}')) if d else '–' for k in ('supply', 'industry', 'mobility', 'buildings', 'agri', 'eco', 'total')]
                if int(r.ID) in IAID: vals[1] = fmt(ind(int(r.ID), y))
                rows.append((f'{r.mod} · {r.scen}', *vals))
            OUT.append(slide(f'Backup · {nm}', f'{nm}: emissions by sector in {y}', ['Pathway', 'Energy supply', 'Industry', 'Transport', 'Buildings', 'Agriculture',
                             'LULUCF', 'EU net GHG'], rows, col, fs=17, widths=['30%'] + [''] * 7,
                             note='Mt CO₂e, harmonised to the inventory per sector (base year 2020; Agora 2018); industry with REMIND-EU on a gross basis. '
                                  'Energy supply, transport and buildings CO₂; agriculture CH₄ and N₂O; LULUCF CO₂. EC impact assessment: industry only. –: sector not extracted for this pathway.'))
        # 4 industry detail
        rows = []
        for r in X.itertuples():
            d = IND.get(int(r.ID), {})
            sh = lambda y: None if not d.get(f'fe_{y}') or d.get(f'el_{y}') is None else 100 * d[f'el_{y}'] / d[f'fe_{y}']
            e, p = d.get('co2e_2050'), d.get('co2p_2050')
            rows.append((f'{r.mod} · {r.scen}', fmt(ind(int(r.ID), 2030)), fmt(ind(int(r.ID), 2040)), fmt(ind(int(r.ID), 2050)), fmt(e), fmt(p),
                         fmt(d.get('fe_2050'), 1), fmt(sh(2050)) + ('%' if sh(2050) is not None else ''), fmt(d.get('h2_2050'), 2)))
        OUT.append(slide(f'Backup · {nm}', f'{nm}: industry', ['Pathway', 'Industry 2030, Mt', '2040', '2050', 'Energy CO₂ 2050 (as reported)', 'Process CO₂ 2050 (as reported)',
                         'Final energy 2050, EJ', 'Electricity share 2050', 'H₂ 2050, EJ'], rows, col, fs=15, widths=['27%'] + [''] * 8,
                         note='Industry 2030–2050: as in the chart (harmonised; REMIND-EU gross). Other columns as reported (ind_detail.json); '
                              'REMIND final energy includes feedstocks, POTEnCIA excludes non-energy use.'))
    # studies in the sets
    srcs = sorted(set(S.src), key=lambda s: STUDY.get(s, ('', '', '9999'))[2])
    rows = []
    for sname in srcs:
        a, b, yr = STUDY.get(sname, (sname, '', ''))
        n = [int((S.src == sname)[mm[S.index]].sum()) for _, mm, _ in SETS]
        rows.append((a, yr, b, *[str(v) if v else '–' for v in n]))
    OUT.insert(0, slide('Backup · sources', 'Studies behind the three sets', ['Study', 'Year', 'Model, scenario and data', '85–90%', '90–95%', 'Added by tolerance'],
                        rows, '#608c95', fs=16, widths=['30%', '6%', '', '8%', '8%', '10%'],
                        note='Documented in scripts/pathway-screening/README.md and the provenance notes of the deck. AI-compiled — pending Secretariat verification.'))
    # background slides of the three-sets deck annex (screening, industry angles, method, ETS, investment, time resolution)
    src = open(os.path.join(ROOT, 'settings3.html')).read()
    ann = re.findall(r'<section class="slide " data-annex="1">.*?</section>', src, flags=re.S)
    for a in ann:
        a = re.sub(r'<div class="ctr">[^<]*</div>', '', re.sub(r'^<section[^>]*>|</section>$', '', a)).replace('class="kicker">Annex · ', 'class="kicker">Backup · ')
        OUT.append(a)
    return OUT

if __name__ == '__main__': print(len(backup()))
