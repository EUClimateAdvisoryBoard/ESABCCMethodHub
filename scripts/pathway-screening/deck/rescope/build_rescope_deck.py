"""Deck: the six policy-gap sectors on the new system boundaries (relative to PGR 1.0), for the 85-90% and 90-95%
pathway sets with the 10% tolerance pathways flagged. Writes Sectors_new_boundaries.html at the repo root.
Run fig_sectors_rescoped.py first. AI-compiled - pending Secretariat verification."""
import base64, json, os, re
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(H, '..', '..', '..', '..'))
src = open(os.path.join(ROOT, 'settings3.html')).read()
head = src[:src.index('<section')]; secs = list(re.finditer(r'<section[^>]*>.*?</section>', src, flags=re.S)); tail = src[secs[-1].end():]
img = lambda f: 'data:image/png;base64,' + base64.b64encode(open(os.path.join(H, 'png', f), 'rb').read()).decode()
ST = json.load(open(os.path.join(H, 'stats.json'))); COMP = json.load(open(os.path.join(H, 'components.json')))
f0 = lambda v: f'{v:,.0f}'.replace('-', '−')
rng = lambda a: f'{f0(a[0])} to {f0(a[1])}' if a[0] < 0 else f'{f0(a[0])}–{f0(a[1])}'
CSS = ('<style>.bt{border-collapse:collapse;width:100%;font-size:22px;margin-top:16px}.bt td,.bt th{padding:11px 14px;border-bottom:1px solid #dfe5e7;'
       'text-align:left;vertical-align:top}.bt th{background:#608c95;color:#fff;font-weight:700}.bt td.n{font-weight:700;background:#eef3f4}'
       '.big{width:100%;max-height:760px;object-fit:contain;display:block;margin:6px auto 0}.cap{font-size:15px;color:#6b6b6b;margin-top:8px}'
       '.kp{font-size:21px;color:#2c2d2d;margin-top:8px}</style>')
def slide(k, t, body, cap=''):
    return f'{CSS}<p class="kicker">{k}</p><h2 class="m" style="font-size:42px">{t}</h2>{body}' + (f'<p class="cap">{cap}</p>' if cap else '')
OUT = [('div', '<h1>Policy-gap sectors on the new system boundaries</h1><p>85–90% and 90–95% pathway sets, tolerance pathways flagged · December 2026</p>')]

B = [('Energy supply', 'BECCS included', 'Models report supply CO₂ net of BECCS', 'no change'),
     ('Industry', 'Waste and industrial carbon management (BECCS, DACCS) included', 'Inventory + CRF 5 waste; pathways: industry net of removals booked to it, + waste (harmonised to CRF 5), + DACCS', 'applied'),
     ('Built environment', 'No changes', '–', 'no change'),
     ('Mobility', 'Energy emissions from agriculture/fisheries excluded', 'Already CRF 1.A.3 only', 'no change'),
     ('Agrifood', 'Net emissions from agricultural soils and energy emissions from agriculture/fisheries included', 'Inventory + CRF 4.B, 4.C (CO₂) + 1.A.4.c; pathways not split by the models', 'inventory only'),
     ('Ecosystems', 'Net emissions from agricultural soils excluded', 'Inventory − CRF 4.B, 4.C (CO₂); pathways not split by the models', 'inventory only')]
COLS = {'applied': '#5a9a3a', 'no change': '#8a8a8a', 'inventory only': '#d0473c'}
rows = ''.join(f'<tr><td class="n">{a}</td><td>{b}</td><td>{c}</td><td style="color:{COLS[d]};font-weight:700">{d}</td></tr>' for a, b, c, d in B)
OUT.append(('', slide('System boundaries', 'Changes relative to PGR 1.0 and how they are applied',
    '<table class="bt"><tr><th style="width:15%">System</th><th style="width:31%">Mitigation boundary (rel. to PGR 1.0)</th><th>How it is applied in the data</th><th style="width:13%">Status</th></tr>' + rows + '</table>',
    'Water and health are out of scope. Inventory: Eurostat env_air_gge (EU27). AI-compiled — pending Secretariat verification.')))

TXT = {'supply': 'BECCS already netted in the models.', 'industry': 'Now includes waste and the removals booked to industry; REMIND-EU no longer on a gross basis.',
       'buildings': 'Unchanged.', 'mobility': 'Unchanged.',
       'agri': 'Inventory +119 Mt in 2024 (soils + agriculture/fisheries energy); pathways stay on PGR 1.0 boundary.',
       'eco': 'Inventory −48 Mt in 2024 (soils moved to agrifood); pathways stay on PGR 1.0 boundary.'}
for sk, t in (('supply', 'Energy supply'), ('industry', 'Industry'), ('buildings', 'Built environment'), ('mobility', 'Mobility'), ('agri', 'Agrifood'), ('eco', 'Ecosystems')):
    s = ST[sk]
    kp = (f'<p class="kp"><b>{TXT[sk]}</b> &nbsp; EU inventory 2024: {f0(s["inv2024_new"])} Mt'
          + (f' (PGR 1.0: {f0(s["inv2024_old"])})' if s['inv2024_new'] != s['inv2024_old'] else '')
          + f' · 2050: 85–90% {rng(s["g1_2050"])} Mt, 90–95% {rng(s["g2_2050"])} Mt</p>')
    OUT.append(('', slide('Sector · new boundary', t, kp + f'<img class="big" src="{img(f"sector_{sk}.png")}">',
        'Pathways harmonised to the 2020 inventory per sector; only pathways that report the sector split are shown (REMIND family). Red outline: passes only with the 10% tolerance.')))

OUT.append(('', slide('Data limits', 'What could and could not be re-scoped',
    '<ul style="font-size:26px;line-height:1.5;margin-top:24px;color:#2c2d2d">'
    '<li>Only the REMIND pathways report sectors: 7 REMIND 3.2, REMIND 2.1, 8 REMIND-EU. Agora, POTEnCIA, JRC-EU-TIMES, PRIMES and Rodrigues 2026 report totals only.</li>'
    '<li><b>Industry</b>: waste and DACCS are reported by all of them and are added.</li>'
    '<li><b>Agrifood, ecosystems</b>: no model splits agricultural soils out of LULUCF or reports agriculture/fisheries energy separately, so only the inventory line moves.</li>'
    '<li>Supply, buildings, mobility: unchanged.</li></ul>',
    'Components: rescope/components.json (REMIND 3.2: IIASA eu-climate-advisory-board database; REMIND-EU: Schreyer et al. 2024, 2025 .mif; REMIND 2.1: ECEMF).')))

rows = ''
for i, nm in (('767', 'REMIND 3.2 · NZero'), ('771', 'REMIND 3.2 · def_300'), ('772', 'REMIND 3.2 · def_500'), ('775', 'REMIND 3.2 · flex_300'), ('776', 'REMIND 3.2 · flex_500'),
              ('779', 'REMIND 3.2 · rigid_300'), ('780', 'REMIND 3.2 · rigid_500'), ('862', 'REMIND 2.1 · NetZero'), ('1257', 'REMIND-EU · CCS110_highImp'), ('1260', 'REMIND-EU · CCS180'),
              ('1266', 'REMIND-EU · CCS180_highImp'), ('1268', 'REMIND-EU · CCS350'), ('1275', 'REMIND-EU · CCS350_highImp'), ('1321', 'REMIND-EU · Elec_imp'),
              ('1322', 'REMIND-EU · H2_dom'), ('1325', 'REMIND-EU · Synf_imp')):
    c = COMP[i]; rows += f'<tr><td>{nm}</td>' + ''.join(f'<td>{c[y].get("waste", 0):.0f}</td>' for y in ('2020', '2040', '2050')) + ''.join(f'<td>{c[y].get("daccs", 0):.1f}</td>'.replace('-', '−') for y in ('2040', '2050')) + '</tr>'
OUT.append(('div', '<h1>Backup</h1>'))
OUT.append(('', slide('Backup', 'Added industry components per pathway, as reported', '<table class="bt" style="font-size:17px"><tr><th>Pathway</th><th>Waste GHG 2020, Mt</th>'
    '<th>2040</th><th>2050</th><th>DACCS 2040, Mt</th><th>2050</th></tr>' + rows + '</table>',
    'Waste is harmonised to the inventory (CRF 5: 116 Mt in 2020) before it is added. REMIND 3.2: CH₄ × 28 + N₂O × 265.')))

body = ''.join(f'<section class="slide {c}">{x}<div class="ctr">{k + 1} / {len(OUT)}</div></section>' for k, (c, x) in enumerate(OUT))
open(os.path.join(ROOT, 'Sectors_new_boundaries.html'), 'w').write(re.sub(r'<title>[^<]*</title>', '<title>Sectors on new boundaries</title>', head + body + tail)); print('slides', len(OUT))
