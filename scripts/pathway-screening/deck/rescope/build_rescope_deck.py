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
VAL = json.load(open(os.path.join(H, 'values.json'))); K = ST['_const']
mn = lambda s: s.replace('-', '−')
f0 = lambda v: mn(f'{v:,.0f}'); f1 = lambda v: '–' if v is None else mn(f'{v:.1f}')
rng = lambda a: f'{f0(a[0])} to {f0(a[1])}' if a[0] < 0 else f'{f0(a[0])}–{f0(a[1])}'
CSS = ('<style>.bt{border-collapse:collapse;width:100%;font-size:21px;margin-top:14px}.bt td,.bt th{padding:9px 13px;border-bottom:1px solid #dfe5e7;'
       'text-align:left;vertical-align:top}.bt th{background:#608c95;color:#fff;font-weight:700}.bt td.n{font-weight:700;background:#eef3f4}'
       '.bt td.r,.bt th.r{text-align:right;font-variant-numeric:tabular-nums}.bt tr.g td{background:#f4f7f8;font-weight:700}'
       '.big{width:100%;max-height:760px;object-fit:contain;display:block;margin:6px auto 0}.cap{font-size:15px;color:#6b6b6b;margin-top:8px}'
       '.kp{font-size:21px;color:#2c2d2d;margin-top:8px}.fl{color:#d0473c}</style>')
def slide(k, t, body, cap=''):
    return f'{CSS}<p class="kicker">{k}</p><h2 class="m" style="font-size:42px">{t}</h2>{body}' + (f'<p class="cap">{cap}</p>' if cap else '')
OUT = [('div', '<h1>Policy-gap sectors on the new system boundaries</h1><p>85–90% and 90–95% pathway sets, tolerance pathways flagged, removals shown separately · December 2026</p>')]

B = [('Energy supply', 'BECCS included → here shown under removals', 'Pathways: supply CO₂ gross of BECCS (added back, scaled with the run’s harmonisation)', 'applied'),
     ('Industry', 'Waste and industrial carbon management included → removals shown separately', 'Inventory + CRF 5 waste. Pathways: gross of the removals the model books to industry, + waste (harmonised to CRF 5). Fossil and process CCS stay netted', 'applied'),
     ('Built environment', 'No changes', '–', 'no change'),
     ('Mobility', 'Energy emissions from agriculture/fisheries excluded', 'Already CRF 1.A.3 only', 'no change'),
     ('Agrifood', 'Net emissions from agricultural soils and energy emissions from agriculture/fisheries included', 'Inventory + CRF 4.B, 4.C (CO₂) + 1.A.4.c. Pathways: soils held at the 2020 level, energy follows the pathway’s buildings CO₂', 'approximated'),
     ('Ecosystems', 'Net emissions from agricultural soils excluded', 'Inventory − CRF 4.B, 4.C (CO₂). Pathways: − soils at the 2020 level', 'approximated'),
     ('Removals', 'Separate category, not part of any sector', 'BECCS (supply and industry), DACCS, CCS on synthetic fuels; as reported by the models, not harmonised', 'applied')]
COLS = {'applied': '#5a9a3a', 'no change': '#8a8a8a', 'approximated': '#c9821f'}
rows = ''.join(f'<tr><td class="n">{a}</td><td>{b}</td><td>{c}</td><td style="color:{COLS[d]};font-weight:700">{d}</td></tr>' for a, b, c, d in B)
OUT.append(('', slide('System boundaries', 'Changes relative to PGR 1.0 and how they are applied',
    '<table class="bt"><tr><th style="width:14%">System</th><th style="width:30%">Mitigation boundary (rel. to PGR 1.0)</th><th>How it is applied in the data</th><th style="width:12%">Status</th></tr>' + rows + '</table>',
    'Water and health are out of scope. Inventory: Eurostat env_air_gge (EU27). AI-compiled — pending Secretariat verification.')))

TXT = {'supply': 'Gross of BECCS; BECCS is shown under removals.',
       'industry': f'Now includes waste (inventory +{f0(K["waste2024"])} Mt in 2024); gross of the removals booked to industry.',
       'buildings': 'Unchanged.', 'mobility': 'Unchanged.',
       'agri': f'Inventory +{f0(K["soils2024"] + K["afe2024"])} Mt in 2024 (soils {f0(K["soils2024"])}, agriculture/fisheries energy {f0(K["afe2024"])}); pathways approximated.',
       'eco': f'Inventory −{f0(K["soils2024"])} Mt in 2024 (soils moved to agrifood); pathways approximated.'}
CAP = {'agri': 'Pathways, approximation: agricultural soils held at the 2020 inventory level (46 Mt); agriculture/fisheries energy (76 Mt in 2020) follows each pathway’s buildings CO₂. No model reports either separately.',
       'eco': 'Pathways, approximation: agricultural soils (46 Mt, 2020 inventory level) subtracted in every year. No model reports them separately from LULUCF.',
       'supply': 'Pathways harmonised to the 2020 inventory; BECCS added back with the same harmonisation factor. Only pathways that report the sector split are shown (REMIND family).',
       'industry': 'Pathways harmonised to the 2020 inventory. Added back: BECCS in industry, CCS on synthetic fuels and carbon stored in plastics (REMIND-EU); derived industry BECCS (REMIND 3.2, 2.1).'}
DEF = 'Pathways harmonised to the 2020 inventory per sector; only pathways that report the sector split are shown (REMIND family). Red outline: passes only with the 10% tolerance.'
for sk, t in (('supply', 'Energy supply'), ('industry', 'Industry'), ('buildings', 'Built environment'), ('mobility', 'Mobility'), ('agri', 'Agrifood'), ('eco', 'Ecosystems')):
    s = ST[sk]
    kp = (f'<p class="kp"><b>{TXT[sk]}</b> &nbsp; EU inventory 2024: {f0(s["inv2024_new"])} Mt'
          + (f' (PGR 1.0: {f0(s["inv2024_old"])})' if s['inv2024_new'] != s['inv2024_old'] else '')
          + f' · 2050: 85–90% {rng(s["g1_2050"])} Mt, 90–95% {rng(s["g2_2050"])} Mt</p>')
    OUT.append(('', slide('Sector · new boundary', t, kp + f'<img class="big" src="{img(f"sector_{sk}.png")}">', CAP.get(sk, DEF))))

s = ST['removals']
OUT.append(('', slide('Separate category · not part of any sector', 'Removals',
    f'<p class="kp"><b>BECCS, DACCS and CCS on synthetic fuels, as reported.</b> &nbsp; 2040: 85–90% {rng(s["g1_2040"])} Mt, 90–95% {rng(s["g2_2040"])} Mt'
    f' · 2050: 85–90% {rng(s["g1_2050"])} Mt, 90–95% {rng(s["g2_2050"])} Mt</p><img class="big" src="{img("sector_removals.png")}">',
    'As reported by the models, not harmonised, so sectors and removals do not add up exactly to a pathway’s harmonised total. Carbon stored in plastics (REMIND-EU) is not counted. The land sink is under ecosystems.')))
OUT.append(('', slide('Separate category · not part of any sector', 'Removals by type, 2050',
    f'<img class="big" style="max-height:830px" src="{img("removals_split.png")}">',
    'BECCS in industry is derived from two reported variables for REMIND 3.2, REMIND 2.1 and the Schreyer et al. 2024 runs (Elec_imp, H2_dom, Synf_imp); reported directly for the other REMIND-EU runs.')))

n1, n2 = ST['supply']['n_g1'], ST['supply']['n_g2']
OUT.append(('', slide('Data limits', 'What could and could not be re-scoped',
    '<ul style="font-size:25px;line-height:1.45;margin-top:22px;color:#2c2d2d">'
    f'<li><b>Coverage</b>: {n1} of 14 pathways (85–90%, with tolerance) and {n2} of 9 (90–95%) report sectors – all REMIND family: 7 REMIND 3.2, REMIND 2.1, 8 REMIND-EU, Rodrigues et al. 2026. '
    'Agora, POTEnCIA, JRC-EU-TIMES and PRIMES are not yet included.</li>'
    '<li><b>Removals</b>: reported directly for five REMIND-EU runs and Rodrigues 2026 (supply BECCS = total − industry); the industry share of BECCS is derived for the other eleven.</li>'
    '<li><b>Supply, industry</b>: harmonised to the 2020 inventory; removals are as reported, so the two do not add up exactly.</li>'
    '<li><b>Agrifood, ecosystems</b>: no model splits agricultural soils out of LULUCF or reports agriculture/fisheries energy, so the pathway values rest on two assumptions (soils constant; energy follows buildings).</li>'
    '<li><b>Plastics</b>: carbon stored in plastics (REMIND-EU) is neither in industry nor in removals.</li></ul>',
    'Components: rescope/components.json (REMIND 3.2: IIASA eu-climate-advisory-board database; REMIND-EU: Schreyer et al. 2024, 2025 .mif; Rodrigues et al. 2026 data.rds; REMIND 2.1: ECEMF). AI-compiled — pending Secretariat verification.')))

ORDER = [i for i in VAL if VAL[i]['g1']] + [i for i in VAL if VAL[i]['g2']]
def grp_rows(cells, ncol):
    out = ''
    for k, i in enumerate(ORDER):
        if k == 0: out += f'<tr class="g"><td colspan="{ncol}">85–90% cut in 2040 (red: passes only with the 10% tolerance)</td></tr>'
        if k == sum(1 for j in VAL if VAL[j]['g1']): out += f'<tr class="g"><td colspan="{ncol}">90–95% cut in 2040</td></tr>'
        out += f'<tr><td{" class=fl" if VAL[i]["flag"] else ""}>{VAL[i]["name"]}</td>' + cells(i) + '</tr>'
    return out
OUT.append(('div', '<h1>Backup</h1>'))
SK = ('supply', 'industry', 'buildings', 'mobility', 'agri', 'eco', 'removals')
for y in (2040, 2050):
    OUT.append(('', slide('Backup', f'Values behind the charts, {y}', '<table class="bt" style="font-size:16px"><tr><th>Pathway</th>' + ''.join(f'<th class="r">{h}</th>' for h in
        ('Energy supply', 'Industry', 'Built environment', 'Mobility', 'Agrifood', 'Ecosystems', 'Removals')) + '</tr>'
        + grp_rows(lambda i: ''.join(f'<td class="r">{f1(VAL[i][f"{k}_{y}"])}</td>' for k in SK), 8).replace('padding', 'padding') + '</table>',
        'Mt CO₂e on the new boundaries; removals in Mt CO₂ as reported. – : not reported. rescope/values.json.')))
def comp_cells(i):
    c = COMP[i]; basis = 'derived' if 'derived' in c['_basis'] and 'supply BECCS' not in c['_basis'] else ('supply derived' if 'supply BECCS' in c['_basis'] else 'reported')
    return ''.join(f'<td class="r">{f1(c[y][k])}</td>' for k in ('beccs_sup', 'beccs_ind', 'daccs', 'synfuel', 'plastics') for y in ('2040', '2050')) + f'<td>{basis}</td>'
OUT.append(('', slide('Backup', 'Removal components per pathway, as reported', '<table class="bt" style="font-size:15px"><tr><th>Pathway</th>'
    + ''.join(f'<th class="r">{h} 2040</th><th class="r">2050</th>' for h in ('BECCS supply', 'BECCS industry', 'DACCS', 'CCS on synthetic fuels', 'Plastics (not counted)')) + '<th>BECCS split</th></tr>'
    + grp_rows(comp_cells, 12) + '</table>', 'Mt CO₂, positive = removed. – : not reported by the model. rescope/components.json.')))
OUT.append(('', slide('Backup', 'Waste added to industry, per pathway', '<table class="bt" style="font-size:16px"><tr><th>Pathway</th><th class="r">Waste GHG as reported, 2020</th>'
    '<th class="r">2040</th><th class="r">2050</th><th class="r">Harmonised to CRF 5, 2040</th><th class="r">2050</th></tr>'
    + grp_rows(lambda i: ''.join(f'<td class="r">{f1(COMP[i][y]["waste"])}</td>' for y in ('2020', '2040', '2050'))
               + ''.join(f'<td class="r">{f1(COMP[i][y]["waste"] * K["waste2020_exact"] / COMP[i]["2020"]["waste"])}</td>' for y in ('2040', '2050')), 6) + '</table>',
    f'Mt CO₂e. Harmonised by ratio to the inventory (CRF 5: {K["waste2020"]} Mt in 2020). REMIND 3.2: CH₄ × 28 + N₂O × 265.')))

body = ''.join(f'<section class="slide {c}">{x}<div class="ctr">{k + 1} / {len(OUT)}</div></section>' for k, (c, x) in enumerate(OUT))
open(os.path.join(ROOT, 'Sectors_new_boundaries.html'), 'w').write(re.sub(r'<title>[^<]*</title>', '<title>Sectors on new boundaries</title>', head + body + tail)); print('slides', len(OUT))
