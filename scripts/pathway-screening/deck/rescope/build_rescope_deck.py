"""Deck: the six policy-gap sectors on the new system boundaries (relative to PGR 1.0), with removals shown as a separate
category outside all sectors, for the 85-90% and 90-95% pathway sets with the 10% tolerance pathways flagged.
Writes Sectors_new_boundaries.html at the repo root. Run build_components.py and fig_sectors_rescoped.py first.
AI-compiled - pending Secretariat verification."""
import base64, json, os, re
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(H, '..', '..', '..', '..'))
src = open(os.path.join(ROOT, 'settings3.html')).read()
head = src[:src.index('<section')]; secs = list(re.finditer(r'<section[^>]*>.*?</section>', src, flags=re.S)); tail = src[secs[-1].end():]
img = lambda f: 'data:image/png;base64,' + base64.b64encode(open(os.path.join(H, 'png', f), 'rb').read()).decode()
ST = json.load(open(os.path.join(H, 'stats.json'))); COMP = json.load(open(os.path.join(H, 'components.json')))
NR = {k: v for k, v in json.load(open(os.path.join(H, 'nonremind.json'))).items() if k[0] != '_'}
INVX = json.load(open(os.path.join(H, 'inventory_extra.json')))
VAL = json.load(open(os.path.join(H, 'values.json'))); K = ST['_const']
mn = lambda s: s.replace('-', '−')
f0 = lambda v: mn(f'{v:,.0f}'); f1 = lambda v: '–' if v is None else mn(f'{v + 0.0:.1f}'.replace('-0.0', '0.0'))
rng = lambda a: f'{f0(a[0])} to {f0(a[1])}' if a[0] < 0 else f'{f0(a[0])}–{f0(a[1])}'
CSS = ('<style>.bt{border-collapse:collapse;width:100%;font-size:21px;margin-top:14px}.bt td,.bt th{padding:9px 13px;border-bottom:1px solid #dfe5e7;'
       'text-align:left;vertical-align:top}.bt th{background:#608c95;color:#fff;font-weight:700}.bt td.n{font-weight:700;background:#eef3f4}'
       '.bt td.r,.bt th.r{text-align:right;font-variant-numeric:tabular-nums}.bt tr.g td{background:#f4f7f8;font-weight:700}'
       '.big{width:100%;max-height:760px;object-fit:contain;display:block;margin:6px auto 0}.cap{font-size:15px;color:#6b6b6b;margin-top:8px}'
       '.kp{font-size:21px;color:#2c2d2d;margin-top:8px}.fl{color:#d0473c}.bt.sm td,.bt.sm th{padding:5px 10px}.bt.xs{font-size:13.5px;margin-top:8px}.bt.xs td,.bt.xs th{padding:3.5px 12px}</style>')
def slide(k, t, body, cap=''):
    return f'{CSS}<p class="kicker">{k}</p><h2 class="m" style="font-size:42px">{t}</h2>{body}' + (f'<p class="cap">{cap}</p>' if cap else '')
OUT = [('div', '<h1>Policy-gap sectors on the new system boundaries</h1><p>85–90% and 90–95% pathway sets, tolerance pathways flagged, removals shown separately · December 2026</p>')]

SC = ST['_score']; CATN = ['on track', 'almost on track', 'somewhat off track', 'considerably off track', 'wrong direction']
OUT.append(('', slide('Overview · progress by sector', 'Where each sector stands against the pathways',
    '<div style="display:flex;gap:34px;align-items:flex-start;margin-top:10px"><img src="' + img('overview.png') + '" style="width:66%;display:block">'
    '<ul style="font-size:21px;line-height:1.45;color:#2c2d2d;margin-top:30px;padding-left:22px">'
    '<li>The <b>number</b> is the annual change of the sector’s emissions from 2005 to 2024, in % of the 2005 level (EU inventory, new boundary; for ecosystems, of the 2005 sink).</li>'
    '<li>The <b>circles</b> score progress towards 2030, 2040 and 2050: the pace needed to reach the median of the 85–90% pathway set, compared with the pace of 2005–2024.</li>'
    '<li>Categories as in the Advisory Board’s progress report: required pace ≤ 1× the historical pace on track, up to 1.5× almost, up to 2× somewhat off track, more considerably off track; moving away from the benchmark wrong direction.</li></ul></div>',
    'Method: Advisory Board (2024), Towards EU climate neutrality, Table 1; a later period cannot score better than the period to 2030. Required pace: straight line 2024→2030, 2030→2040, 2040→2050 between the set medians. '
    'Mobility needs about ' + f'{SC["mobility"]["2030"]["ratio"]:.0f}' + '× its historical pace to 2030, agrifood ' + f'{SC["agri"]["2030"]["ratio"]:.1f}' + '×; the ecosystems sink shrank by ' + f'{SC["eco"]["hist_rate"]:.0f}' + ' Mt a year. Values: rescope/stats.json (_score). AI-compiled — pending Secretariat verification.')))
OUT.append(('', slide('Overview · progress by sector', 'Pace achieved against pace needed',
    '<img class="big" style="max-height:800px" src="' + img('overview_pace.png') + '">',
    'Mt CO₂ (supply, built environment, mobility, ecosystems) and Mt CO₂e (industry, agrifood), EU inventory on the new boundary. Achieved: average change 2005–2024; needed: straight line from 2024 to the 2030 median of the 85–90% set; both in % of the 2005 level per year (ecosystems: of the 2005 sink). '
    'Dot colour: progress category of the period ending there (Advisory Board 2024, Table 1), as on the previous slide. Shaded bar: range of the set. AI-compiled — pending Secretariat verification.')))
B = [('Energy supply', 'BECCS included → here shown under removals', 'Pathways: supply CO₂ gross of BECCS (added back, scaled with the run’s harmonisation)', 'applied'),
     ('Industry', 'Waste and industrial carbon management included → removals shown separately', 'Inventory + CRF 5 waste. Pathways: gross of the carbon the model stores in industry (gross − net as reported; REMIND 3.2: derived industry BECCS), + waste (harmonised to CRF 5). Fossil and process CCS stay netted', 'applied'),
     ('Built environment', 'No changes', '–', 'no change'),
     ('Mobility', 'Energy emissions from agriculture/fisheries excluded', 'Already CRF 1.A.3 only', 'no change'),
     ('Agrifood', 'Net emissions from agricultural soils and energy emissions from agriculture/fisheries included', 'Inventory + net CO₂ of cropland and grassland (CRF 4.B, 4.C) + 1.A.4.c. Pathways: as reported where the source reports both (EC impact assessment); otherwise that CO₂ held at the 2020 level, energy follows the pathway’s buildings CO₂', 'approximated'),
     ('Ecosystems', 'Net emissions from agricultural soils excluded', 'Inventory − net CO₂ of cropland and grassland (CRF 4.B, 4.C). Pathways: − the same amount (EC impact assessment: as reported; otherwise at the 2020 level)', 'approximated'),
     ('Removals', 'Separate category, not part of any sector', 'BECCS (supply and industry), DACCS, CCS on synthetic fuels; as reported by the models, not harmonised', 'applied')]
COLS = {'applied': '#5a9a3a', 'no change': '#8a8a8a', 'approximated': '#c9821f'}
rows = ''.join(f'<tr><td class="n">{a}</td><td>{b}</td><td>{c}</td><td style="color:{COLS[d]};font-weight:700">{d}</td></tr>' for a, b, c, d in B)
OUT.append(('', slide('System boundaries', 'Changes relative to PGR 1.0 and how they are applied',
    '<table class="bt"><tr><th style="width:14%">System</th><th style="width:30%">Mitigation boundary (rel. to PGR 1.0)</th><th>How it is applied in the data</th><th style="width:12%">Status</th></tr>' + rows + '</table>',
    'Water and health are out of scope. Inventory: Eurostat env_air_gge (EU27). AI-compiled — pending Secretariat verification.')))

TXT = {'supply': 'Gross of BECCS; BECCS is shown under removals.',
       'industry': f'Now includes waste (inventory +{f0(K["waste2024"])} Mt in 2024); gross of the removals booked to industry.',
       'buildings': 'Unchanged.', 'mobility': 'Unchanged.',
       'agri': f'Inventory +{f0(K["soils2024"] + K["afe2024"])} Mt in 2024 (cropland and grassland CO₂ {f0(K["soils2024"])}, agriculture/fisheries energy {f0(K["afe2024"])}); pathways approximated, except the EC impact assessment.',
       'eco': f'Inventory −{f0(K["soils2024"])} Mt in 2024 (cropland and grassland CO₂ moved to agrifood); pathways approximated, except the EC impact assessment.'}
CAP = {'agri': 'REMIND family, approximation: net CO₂ of cropland and grassland (CRF 4.B, 4.C) held at the 2020 inventory level (46 Mt); agriculture/fisheries energy (76 Mt in 2020) follows each pathway’s buildings CO₂. '
               f'Historically it fell more slowly (2005–2024: −{K["afe_hist_pct"]:.0f}% against −{K["bld_hist_pct"]:.0f}% for buildings CO₂); held at the 2020 level, agrifood in 2050 would be {K["afe_const_2050"][0]:.0f}–{K["afe_const_2050"][1]:.0f} Mt higher (REMIND family). '
               f'EC impact assessment: both terms as reported. Its cropland and grassland turn from a source ({f0(K["ec_soils_2015"])} Mt in 2015) into a sink ({rng(K["ec_soils_2050"])} Mt in 2050), '
               f'which puts its agrifood {K["ec_soils_effect_2040"][0]:.0f}–{K["ec_soils_effect_2040"][1]:.0f} Mt (2040) and {K["ec_soils_effect_2050"][0]:.0f}–{K["ec_soils_effect_2050"][1]:.0f} Mt (2050) below the constant. REMIND reports neither term.',
       'eco': 'Net CO₂ of cropland and grassland (CRF 4.B, 4.C) subtracted: 46 Mt (2020 inventory level) in every year, except for the EC impact assessment, which reports the two land categories (Fig 95). '
              f'Harmonised by offset to the inventory. EC impact assessment: path from Fig 95, anchored in 2020 with Fig 5; the two series differ by {K["ec_eco_gap"][0]:.0f}–{K["ec_eco_gap"][1]:.0f} Mt. '
              f'The lower end of the 85–90% range rests on POTEnCIA 4.2 (offset of {f0(K["eco_offset"]["718"])} Mt, reason not established) and Agora (sink assumed by the study). Non-REMIND series: CO₂e as published.',
       'supply': 'Pathways harmonised to the inventory in their base year (2020; EC impact assessment 2015). REMIND family: BECCS added back with the same harmonisation factor. EC impact assessment: net supply plus the reported BECCS and DACCS; POTEnCIA (CETO 2024): gross as published. Red outline: passes only with the 10% tolerance.',
       'industry': 'Pathways harmonised to the inventory in their base year. REMIND family, added back: the carbon the model stores in industry (gross − net industry CO₂: BECCS, CCS on synthetic fuels, plastics and, in three runs, further stored carbon – see backup); REMIND 3.2: derived industry BECCS. '
                   f'EC impact assessment: energy and process CO₂ of industry, plus {K["ec_ind_stored_2050"][0]:.0f}–{K["ec_ind_stored_2050"][1]:.0f} Mt of biogenic carbon stored in materials in 2050, scaled to the GHG inventory in 2015; plus waste (harmonised to CRF 5).'}
DEF = 'Pathways harmonised to the inventory in their base year (2020; EC impact assessment 2015); shown are the pathways that publish the sector at a usable boundary (see backup). Red outline: passes only with the 10% tolerance.'
REFN = {k: ' Bars: median per set. Orange: linear regression of the inventory 2005–2024 on the new boundary, extended. ' + ("Grey: Member States' projections with existing / additional measures (2025), harmonised to the 2024 inventory." if k in ('supply', 'buildings', 'mobility') else "Member States' projections not shown: no CRF 5, 1.A.4.c or 4.B/4.C detail to put them on the new boundary.") for k in ('supply', 'industry', 'buildings', 'mobility', 'agri', 'eco')}
for sk, t in (('supply', 'Energy supply'), ('industry', 'Industry'), ('buildings', 'Built environment'), ('mobility', 'Mobility'), ('agri', 'Agrifood'), ('eco', 'Ecosystems')):
    s = ST[sk]
    kp = (f'<p class="kp"><b>{TXT[sk]}</b> &nbsp; EU inventory 2024: {f0(s["inv2024_new"])} Mt'
          + (f' (PGR 1.0: {f0(s["inv2024_old"])})' if s['inv2024_new'] != s['inv2024_old'] else '')
          + f' · 2050: 85–90% {rng(s["g1_2050"])} Mt, 90–95% {rng(s["g2_2050"])} Mt</p>')
    OUT.append(('', slide('Sector · new boundary', t, kp + f'<img class="big" src="{img(f"sector_{sk}.png")}">', CAP.get(sk, DEF) + REFN[sk])))

s = ST['removals']
OUT.append(('', slide('Separate category · not part of any sector', 'Removals',
    f'<p class="kp"><b>BECCS, DACCS and CCS on synthetic fuels, as reported.</b> &nbsp; 2040: 85–90% {rng(s["g1_2040"])} Mt, 90–95% {rng(s["g2_2040"])} Mt'
    f' · 2050: 85–90% {rng(s["g1_2050"])} Mt, 90–95% {rng(s["g2_2050"])} Mt</p><img class="big" src="{img("sector_removals.png")}">',
    f'As reported by the models, not harmonised. REMIND family: the BECCS added back to supply is {K["beccs_gap_pct"][0]:.0f}–{K["beccs_gap_pct"][1]:.0f}% smaller than the BECCS shown here ({K["beccs_gap_2050"][0]:.0f}–{K["beccs_gap_2050"][1]:.0f} Mt per pathway in 2050). '
    f'REMIND 3.2: the database’s own removal total is {K["other_cdr_r32_2050"][0]:.0f}–{K["other_cdr_r32_2050"][1]:.0f} Mt higher in 2050 (term not named, not shown). Carbon stored in plastics is not counted. The land sink is under ecosystems.')))
OUT.append(('', slide('Separate category · not part of any sector', 'Removals by type, 2050',
    f'<img class="big" style="max-height:830px" src="{img("removals_split.png")}">',
    'BECCS in industry: reported for the five Schreyer et al. 2025 runs and Rodrigues et al. 2026; from the reported gross variables for REMIND 2.1 and the Schreyer et al. 2024 runs (Elec_imp, H2_dom, Synf_imp); derived for REMIND 3.2, assuming the residual biogenic storage is in industry.')))

n1, n2 = ST['supply']['n_g1'], ST['supply']['n_g2']
PL = [f(COMP[i]['2050']['plastics'] for i in COMP if i[0] != '_' and COMP[i]['2050'].get('plastics') is not None) for f in (min, max)]
NC = {i: COMP[i]['2050']['not_counted'] for i in COMP if i[0] != '_' and COMP[i]['2050'].get('not_counted') is not None}
OUT.append(('', slide('Data limits', 'What could and could not be re-scoped',
    '<ul style="font-size:25px;line-height:1.45;margin-top:22px;color:#2c2d2d">'
    f'<li><b>Coverage</b>: of 14 pathways (85–90%, with tolerance) and 10 (90–95%, incl. S3 with tolerance), the charts show ' + ', '.join(f'{ST[k]["n_g1"]} and {ST[k]["n_g2"]} ({n})' for k, n in
        (('supply', 'supply'), ('industry', 'industry'), ('buildings', 'built environment'), ('mobility', 'mobility'), ('agri', 'agrifood'), ('eco', 'ecosystems'), ('removals', 'removals'))) + '. '
    'REMIND family: 17 pathways. Non-REMIND: EC impact assessment S2, S3, LIFE (all sectors); POTEnCIA, JRC-EU-TIMES and Agora for the sectors they publish at a usable boundary (backup).</li>'
    '<li><b>Removals</b>: the industry share of BECCS is reported, or follows from reported gross variables, for ten REMIND pathways and POTEnCIA (CETO 2024); for the seven REMIND 3.2 runs it is derived, assuming the residual biogenic storage is in industry. '
    'The EC impact assessment reports BECCS in power generation only; POTEnCIA 4.2 (CETO 2025) does not split it.</li>'
    f'<li><b>Supply, industry</b>: harmonised to the inventory; removals are as reported. In the REMIND family the BECCS added back to supply is therefore {K["beccs_gap_pct"][0]:.0f}–{K["beccs_gap_pct"][1]:.0f}% smaller than the BECCS under removals ({K["beccs_gap_2050"][0]:.0f}–{K["beccs_gap_2050"][1]:.0f} Mt per pathway in 2050).</li>'
    f'<li><b>Agrifood, ecosystems</b>: REMIND reports neither cropland and grassland nor agriculture/fisheries energy, so its values rest on two assumptions. Only the EC impact assessment reports both (POTEnCIA reports the energy term). '
    f'Against it, the constant for cropland and grassland puts agrifood {K["ec_soils_effect_2050"][0]:.0f}–{K["ec_soils_effect_2040"][1]:.0f} Mt higher (and the ecosystems sink larger by the same), '
    f'while the energy proxy is optimistic: reported agriculture energy falls to about {(K["ec_afe_share_2050"][0] + K["ec_afe_share_2050"][1]) / 2:.0f}% of 2015 by 2050, buildings CO₂ to {K["ec_bld_share_2050"][0]:.0f}–{K["ec_bld_share_2050"][1]:.0f}%.</li>'
    f'<li><b>Stored carbon not counted as a removal</b>: {PL[0]:.0f}–{PL[1]:.0f} Mt in plastics (REMIND-EU, 2050), {NC["1321"]:.0f} Mt of synthetic-fuel carbon in Elec_imp, {NC["3162"] - COMP["3162"]["2050"]["plastics"]:.0f} Mt of CCU accounting in Nzero_57 and {NC["862"]:.0f} Mt in REMIND 2.1; these are added back to industry. POTEnCIA (CETO 2024): {NR["2400"]["removals"]["2050"]["not_counted"]:.0f} Mt in chemical feedstock. None of it is shown in any category.</li></ul>',
    'Components: rescope/components.json (REMIND 3.2: IIASA eu-climate-advisory-board database; REMIND-EU: Schreyer et al. 2024, 2025 .mif; Rodrigues et al. 2026 data.rds; REMIND 2.1: ECEMF). AI-compiled — pending Secretariat verification.')))

ORDER = [(i, 'g1') for i in VAL if VAL[i]['g1']] + [(i, 'g2') for i in VAL if VAL[i]['g2']]
def grp_rows(cells, ncol, keep=lambda i: True):
    out = ''; last = None
    for i, g in ORDER:
        if not keep(i): continue
        if g != last: out += f'<tr class="g"><td colspan="{ncol}">{"85–90%" if g == "g1" else "90–95%"} cut in 2040 (red: passes only with the 10% tolerance)</td></tr>'; last = g
        out += f'<tr><td{" class=fl" if VAL[i]["flag"] else ""}>{VAL[i]["name"]}</td>' + cells(i) + '</tr>'
    return out
OUT.append(('div', '<h1>Backup</h1>'))
SK = ('supply', 'industry', 'buildings', 'mobility', 'agri', 'eco', 'removals')
for y in (2040, 2050):
    OUT.append(('', slide('Backup', f'Values behind the charts, {y}', '<table class="bt xs"><tr><th>Pathway</th>' + ''.join(f'<th class="r">{h}</th>' for h in
        ('Energy supply', 'Industry', 'Built environment', 'Mobility', 'Agrifood', 'Ecosystems', 'Removals')) + '</tr>'
        + grp_rows(lambda i: ''.join(f'<td class="r">{f1(VAL[i][f"{k}_{y}"])}</td>' for k in SK), 8).replace('padding', 'padding') + '</table>',
        'Mt CO₂ (energy supply, built environment, mobility, ecosystems, removals) and Mt CO₂e (industry, agrifood). – : not reported, or not published at a usable boundary (see “Non-REMIND pathways”). Ecosystems of the non-REMIND pathways: CO₂e as published, offset to the CO₂ inventory. rescope/values.json.')))
BASIS = {'REMIND-EU, BECCS split reported': 'reported', 'REMIND-EU, BECCS split derived': 'gross − net supply', 'REMIND 3.2, industry BECCS derived': 'derived (assumption)',
         'REMIND 2.1, reported (gross variables)': 'gross − net', 'REMIND-EU (Rodrigues 2026), supply BECCS derived': 'total − industry'}
def comp_cells(i):
    if i in NR:
        r = NR[i]['removals']; uns = 'beccs_unsplit' in r['2050']
        col = lambda k, y: f1(r[y].get('beccs_unsplit')) + '*' if (uns and k == 'beccs_sup') else f1(r[y].get(k))
        return ''.join(f'<td class="r">{col(k, y)}</td>' for k in ('beccs_sup', 'beccs_ind', 'daccs', 'synfuel', 'not_counted', 'other_cdr') for y in ('2040', '2050')) + f'<td>{"not split*" if uns else "reported"}</td>'
    c = COMP[i]
    return ''.join(f'<td class="r">{f1(c[y].get(k))}</td>' for k in ('beccs_sup', 'beccs_ind', 'daccs', 'synfuel', 'not_counted', 'other_cdr') for y in ('2040', '2050')) + f'<td>{BASIS[c["_basis"]]}</td>'
OUT.append(('', slide('Backup', 'Removal components per pathway, as reported', '<table class="bt xs" style="font-size:12.5px"><tr><th>Pathway</th>'
    + ''.join(f'<th class="r">{h} 2040</th><th class="r">2050</th>' for h in ('BECCS supply', 'BECCS industry', 'DACCS', 'CCS on synth. fuels', 'Not counted: stored in materials or products', 'Not counted: not named')) + '<th>BECCS split</th></tr>'
    + grp_rows(comp_cells, 14, lambda i: i in COMP or NR[i]['removals']) + '</table>',
    'Mt CO₂, positive = removed. – : not reported or not applicable. “Stored in materials or products”, REMIND family: carbon added back to industry but not shown as a removal (plastics; Elec_imp: synthetic-fuel carbon the model does not count as removal; Nzero_57: incl. 5 Mt CCU accounting; REMIND 2.1: the same 2.3 Mt as in the next column, one amount). '
    'Non-REMIND pathways: DACCS or biogenic CO₂ stored in materials or chemical feedstock; biochar (CETO 2025). * BECCS not split by sector. EC impact assessment: BECCS in power generation only; the source has no industry category. '
    '“Term not named”: the database’s removal total minus geological storage and DACCS. rescope/components.json.')))
def waste_cells(i):
    if i in NR:
        w = NR[i]['raw']['waste']; b = str(NR[i]['base']); f = INVX['CRF5_GHG'][b] / w[b]
    else:
        w = {y: COMP[i][y]['waste'] for y in ('2020', '2040', '2050')}; b = '2020'; f = INVX['CRF5_GHG'][b] / w[b]
    return f'<td class="r">{b}</td>' + ''.join(f'<td class="r">{f1(w[y])}</td>' for y in (b, '2040', '2050')) + ''.join(f'<td class="r">{f1(w[y] * f)}</td>' for y in ('2040', '2050'))
OUT.append(('', slide('Backup', 'Waste added to industry, per pathway', '<table class="bt xs" style="font-size:14px"><tr><th>Pathway</th><th class="r">Base year</th><th class="r">Waste GHG as reported, base year</th>'
    '<th class="r">2040</th><th class="r">2050</th><th class="r">Harmonised to CRF 5, 2040</th><th class="r">2050</th></tr>'
    + grp_rows(waste_cells, 7, lambda i: i in COMP or 'waste' in NR[i]['raw']) + '</table>',
    f'Mt CO₂e. Harmonised by ratio to the inventory in the base year (CRF 5: {INVX["CRF5_GHG"]["2020"]:.1f} Mt in 2020, {INVX["CRF5_GHG"]["2015"]:.1f} Mt in 2015). REMIND 3.2 and 2.1: CH₄ × 28 + N₂O × 265. EC impact assessment: non-CO₂ of waste treatment (Fig 12).')))
SET = lambda p: ('85–90%' if p['g1'] else '90–95%') + (', with tolerance' if (p['flag'] or p['flag2']) else '')
OUT.append(('', slide('Backup', 'Non-REMIND pathways: what is shown and from where', '<table class="bt" style="font-size:17px"><tr><th style="width:21%">Pathway</th><th style="width:11%">Set</th>'
    '<th style="width:19%">Shown in</th><th style="width:7%">Base year</th><th>Limits</th></tr>'
    + ''.join(f'<tr><td class="n">{p["name"]}</td><td>{SET(p)}</td><td>{p["cover"]}</td><td>{p["base"]}</td><td>{p["caveat"]}</td></tr>' for p in NR.values()) + '</table>',
    'Sources: SWD(2024) 63 Annex 8 figures and tables (EC impact assessment); JRC CETO 2024 and CETO 2025 workbooks; POLIZERO results workbook; Agora 2023, Annex tables. Every value with its cell or table locator: rescope/raw/sectors_nonremind.csv. '
    f'Supply series are gross of removals. The EC industry row is net of {K["ec_ind_stored_2050"][0]:.0f}–{K["ec_ind_stored_2050"][1]:.0f} Mt of biogenic carbon stored in materials in 2050, which is added back.')))
import csv
SCR = {r['ID']: r for r in csv.DictReader(open(os.path.join(H, '..', '..', 'screen-result-2026-11-24.csv')))}
NEAR = [('397', 'capture and bioenergy above the risk levels, also with tolerance'), ('1156', 'net GHG 2050 above 50 Mt'), ('2011', 'land sink above 400 Mt'),
        ('4082', 'bioenergy and land sink above the risk levels'), ('12', '2040 cut below 85%, not net zero')]
num = lambda v, d=0: '–' if v == '' else mn(f'{float(v):,.{d}f}')
rows = ''.join(f'<tr><td class="n">{SCR[i]["model"]}</td><td>{SCR[i]["scenario"]}</td><td class="r">{num(SCR[i]["cut2040"], 1)}%</td><td class="r">{num(SCR[i]["net2050"])}</td>'
               f'<td class="r">{num(SCR[i]["capture"])}</td><td class="r">{num(SCR[i]["bioenergy"], 1)}</td><td class="r">{num(SCR[i]["land_sink"])}</td><td>{why}</td></tr>' for i, why in NEAR)
OUT.append(('', slide('Backup', 'Further published pathways with sector data: none passes', '<table class="bt" style="font-size:19px"><tr><th>Model</th><th>Scenario</th><th class="r">Cut 2040</th>'
    '<th class="r">Net GHG 2050, Mt</th><th class="r">Capture, Mt</th><th class="r">Bioenergy, EJ</th><th class="r">Land sink, Mt</th><th>Stops at</th></tr>' + rows + '</table>'
    '<p class="kp" style="margin-top:22px">The four highest-ranked candidates of the research pass outside the REMIND family that publish EU27 sector data, and the best AIM pathway. Each of the four stops at one or two screening limits; the AIM pathway fails three rules, and no AIM model reports the EU27 as a region.</p>',
    'Research pass of 8 December 2026: 1,016 non-REMIND, non-AIM pathways and 302 AIM pathways of the screening file, the public IIASA databases and new datasets (TYNDP 2026 draft, Boitier et al. 2023, CIRCOMOD, ECEMF final runs). '
    'Values: screen-result-2026-11-24.csv. Risk levels: capture 425 Mt, bioenergy 9 EJ, land sink 400 Mt. Three further pathways stop at a single limit and were not checked for sector data: '
    + '; '.join(f'{SCR[i]["model"].split(" (")[0]}{"" if SCR[i]["scenario"] == SCR[i]["model"].split(" (")[0] else " " + SCR[i]["scenario"]} ({w})' for i, w in (('294', 'bioenergy'), ('2012', 'land sink'), ('2050', 'final-energy filter'))) + '. The table values are fact-checked against the screening file; the search of the further databases is not.')))

body = ''.join(f'<section class="slide {c}">{x}<div class="ctr">{k + 1} / {len(OUT)}</div></section>' for k, (c, x) in enumerate(OUT))
open(os.path.join(ROOT, 'Sectors_new_boundaries.html'), 'w').write(re.sub(r'<title>[^<]*</title>', '<title>Sectors on new boundaries</title>', head + body + tail)); print('slides', len(OUT))
