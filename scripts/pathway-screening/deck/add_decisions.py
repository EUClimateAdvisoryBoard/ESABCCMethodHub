"""Insert (or replace) two decision slides after slide 8 (the main industry chart) of the three-pathway-sets deck
(settings3.html, repo root). Idempotent: the slides carry data-decision="1" and are removed before being added again;
all slide counters are renumbered.

Decision 1: show the ECL-compatible set only, or also the Advisory Board's 2040 range; if both, side by side or in one
column. Decision 2: whether to widen the ECL set with the 10% tolerance (bioenergy and CO2 capture limits +10%, net GHG
2050 <= 50 Mt). Figures from fig_industry_v2.py (deck_v2/dec*.png); numbers from slides 3 and 14 of the same deck.
AI-compiled - pending Secretariat verification."""
import base64, os, re
H = os.path.dirname(os.path.abspath(__file__)); DECK = os.path.join(H, '..', '..', '..', 'settings3.html')
img = lambda f: 'data:image/png;base64,' + base64.b64encode(open(os.path.join(H, 'deck_v2', f), 'rb').read()).decode()
CSS = ('<style>.dgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:18px;margin-top:18px}'
       '.dgrid div{border-top:6px solid #608c95;background:#f6f8f9;padding:12px 14px 14px}.dgrid img{width:100%;display:block}'
       '.dgrid h3{font-size:20px;color:#3f6670;margin:0 0 8px}.dgrid p{font-size:15.5px;color:#474747;line-height:1.35;margin-top:8px}'
       '.d2{display:grid;grid-template-columns:1.55fr 1fr;gap:28px;margin-top:14px;align-items:start}.d2 img{width:100%}'
       '.d2 table{border-collapse:collapse;width:100%;font-size:17px}.d2 td,.d2 th{padding:7px 8px;border-bottom:1px solid #dfe5e7;text-align:left}'
       '.d2 th{background:#608c95;color:#fff;font-weight:600}.d2 th.r{background:#d0473c}.q{font-size:18px;color:#474747;margin-top:10px;line-height:1.4}</style>')

d1 = (CSS + '<p class="kicker">For decision · 1</p><h2 class="m" style="font-size:36px">Show only the ECL-compatible set, or also the '
      "Advisory Board's 2040 range? If both: side by side, in one column, or as one set?</h2><div class=\"dgrid\">"
      f'<div><h3>A · ECL-compatible set only</h3><img src="{img("dec1_a_ecl_only.png")}"><p>6 pathways (85–90% cut in 2040). '
      "The Advisory Board's 90–95% range is not shown.</p></div>"
      f'<div style="border-top-color:#2e422f"><h3>B · Both, side by side</h3><img src="{img("dec1_b_side_by_side.png")}"><p>6 + 9 pathways, one '
      'column per set and year (as on slide 8). The two sets can be compared directly.</p></div>'
      f'<div style="border-top-color:#2e422f"><h3>C · Both, in one column</h3><img src="{img("dec1_c_together.png")}"><p>The same 15 pathways '
      'in one column per year; the overlap shows, the sets are told apart by colour only.</p></div>'
      f'<div style="border-top-color:#3d6f8a"><h3>D · One set of scenarios</h3><img src="{img("dec1_d_one_set.png")}"><p>The 15 pathways as one '
      'set (85–95% cut in 2040, net zero by 2050), one colour; no distinction between the two criteria.</p></div></div>')

ROWS = [('Pathways', '6', '14 (6 + 8 added)'), ('Model families', '3', '5 (adds TIMES and PRIMES)'),
        ('Bioenergy and CO₂ capture limits', 'as set', '+10%'), ('EU net GHG 2050, rule', '≤ 0 Mt', '≤ 50 Mt'),
        ('EU net GHG 2050, as reported', '−110 to 1 Mt', '−110 to 38 Mt'), ('CO₂ capture 2050', '106–419 Mt', '106–464 Mt'),
        ('Bioenergy 2050', '2.2–7.7 EJ', '2.2–9.2 EJ'), ('Industry 2040', '98–260 Mt', '96–260 Mt'), ('Industry 2050', '30–91 Mt', '12–105 Mt')]
rows = ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>' for a, b, c in ROWS)
# where each of the 8 added pathways deviates (values as reported in the screening, screen-result-2026-11-24.csv);
# limits from EU_pathway_screening_three_sets.xlsx, sheet Limits (ESABCC 2023, Tables 5 and 6)
DEV = [('REMIND-EU · Elec_imp_Ag280 (Schreyer 2024)', 22.4, 276, 5.0), ('REMIND-EU · H2_dom_Ag280 (Schreyer 2024)', 22.1, 464, 6.3),
       ('REMIND-EU · Synf_imp_Ag280 (Schreyer 2024)', 19.3, 448, 6.1), ('REMIND-EU · CCS110_highImp (Schreyer 2025)', 14.0, 230, 6.7),
       ('REMIND 2.1 · WP1 NetZero (ECEMF)', 38.1, 348, 7.5), ('POTEnCIA · CETO 2025 (JRC)', -39.5, 404, 9.17),
       ('JRC-EU-TIMES · CLI (POLIZERO)', -89.8, 430, None), ('PRIMES · EC impact assessment S2', -42.4, 459, 7.96)]
def cell(v, lim, fmt):
    if v is None: return '<td style="color:#8a8a8a">not reported</td>'
    t = fmt.format(v).replace('-', '−')
    return (f'<td style="color:#c0392b;font-weight:700">{t} (+{100 * (v / lim - 1):.0f}%)</td>' if v > lim and lim > 1 else
            f'<td style="color:#c0392b;font-weight:700">{t}</td>' if v > lim else f'<td>{t}</td>')
drows = ''.join(f'<tr><td>{n}</td>{cell(g, 1, "{:+.0f} Mt")}{cell(c, 425, "{:.0f} Mt")}{cell(b, 9, "{:.1f} EJ")}</tr>' for n, g, c, b in DEV)
d2 = (CSS + '<style>.dv{border-collapse:collapse;width:100%;font-size:15.5px;margin-top:12px}.dv td,.dv th{padding:5px 8px;border-bottom:1px solid #dfe5e7;text-align:left}'
      '.dv th{background:#d0473c;color:#fff;font-weight:600}</style>'
      '<p class="kicker">For decision · 2</p><h2 class="m" style="font-size:34px">Widen the ECL-compatible set with a 10% tolerance '
      'on the bioenergy and CO₂-capture limits?</h2><div class="d2" style="grid-template-columns:1.15fr 1fr;margin-top:8px">'
      f'<div><img src="{img("dec2_tolerance.png")}"></div>'
      '<div><table><tr><th></th><th>ECL-compatible</th><th class="r">with 10% tolerance</th></tr>' + rows + '</table></div></div>'
      '<table class="dv"><tr><th>The 8 added pathways</th><th>EU net GHG 2050 (rule: ≤ 0 Mt)</th><th>CO₂ capture 2050 (risk level: 425 Mt)</th>'
      '<th>Primary bioenergy 2050 (risk level: 9 EJ)</th></tr>' + drows + '</table>'
      '<p class="q" style="font-size:15px;margin-top:8px">Red: where the pathway goes beyond the ECL-compatible rules. All 8 stay within the filters '
      '(500 Mt capture, 20 EJ bioenergy) and within the risk levels +10%. Values as reported; industry chart harmonised, REMIND-EU on a gross basis.</p>')

# decision 2, continued: are the 2023 limits still valid?
LIM = [('EU CO₂ capture 2050', 'filter 500 Mt · risk level 425 Mt', '21 · 39 of 82',
        "EU geological storage goal of 50 Mt CO₂ a year by 2030; about EUR 18 bn needed for it (Advisory Board 2025, p. 22)."),
       ('EU primary bioenergy 2050', 'filter 20 EJ · risk level 9 EJ', '2 · 41 of 84',
        "In the Board's scenarios within the thresholds, BECCS reaches 147–248 Mt CO₂ a year with 5–7.5 EJ of biomass; other estimates "
        "put the maximum at 200–250 Mt (Advisory Board 2025, p. 53)."),
       ('EU land sink 2050', 'risk level 400 Mt', '7 of 87',
        'The reported LULUCF sink fell by about 30% between 2012 and 2022, from 300–350 Mt a year for most of the century '
        '(Advisory Board 2025, p. 48).'),
       ('EU hydrogen production 2030', 'filter 1.89 EJ', '0 of 81', '—'),
       ('EU final energy, decline 2020–2030', 'filter 20%', '8 of 83', '—')]
lrows = ''.join(f'<tr><td><b>{a}</b></td><td>{b}</td><td>{c}</td><td>{d}</td></tr>' for a, b, c, d in LIM)
d3 = (CSS + '<style>.lv{border-collapse:collapse;width:100%;font-size:17px;margin-top:16px}.lv td,.lv th{padding:9px 10px;border-bottom:1px solid #dfe5e7;'
      'text-align:left;vertical-align:top}.lv th{background:#608c95;color:#fff;font-weight:600}.opt{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:20px}'
      '.opt div{background:#f6f8f9;border-top:5px solid #608c95;padding:12px 14px;font-size:17px;color:#474747;line-height:1.35}</style>'
      '<p class="kicker">For decision · 2 (continued)</p><h2 class="m" style="font-size:36px">Are the environmental limits of 2023 still valid?</h2>'
      '<table class="lv"><tr><th style="width:17%">Limit</th><th style="width:17%">Value (Advisory Board 2023, Tables 5–6)</th>'
      '<th style="width:13%">Pathways above it: filter · risk level*</th><th>Newer evidence</th></tr>' + lrows + '</table>'
      '<div class="opt"><div><b>Keep</b> the 2023 limits as they are.</div><div><b>Keep, with a tolerance</b> of 10% on bioenergy and '
      'CO₂ capture (decision 2).</div><div><b>Revise</b> the limits first, on a separate evidence review, then screen again.</div></div>'
      '<p class="q" style="font-size:14.5px">* Of the pathways with EU industry data, a 2030 cut of at least 55%, a 2040 cut of 85–95% and net zero by 2050 '
      '(87; the number reporting each variable is shown). Advisory Board 2025: Scaling up carbon dioxide removals. AI-compiled — pending Secretariat verification.</p>')

h = open(DECK).read()
h = re.sub(r'<section class="slide[^"]*" data-decision="1">.*?</section>', '', h, flags=re.S)
secs = list(re.finditer(r'<section[^>]*>.*?</section>', h, flags=re.S)); at = secs[7].end()   # after slide 8
add = ''.join(f'<section class="slide " data-decision="1">{x}<div class="ctr">N</div></section>' for x in (d1, d2, d3))
h = h[:at] + add + h[at:]
tot = len(re.findall(r'<section class="slide', h)); k = [0]
def num(m):
    k[0] += 1; return f'<div class="ctr">{k[0]} / {tot}</div>'
h = re.sub(r'<div class="ctr">[^<]*</div>', num, h)
open(DECK, 'w').write(h); print('slides', tot)
