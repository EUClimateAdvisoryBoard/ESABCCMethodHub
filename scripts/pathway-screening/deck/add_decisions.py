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
d2 = (CSS + '<p class="kicker">For decision · 2</p><h2 class="m" style="font-size:36px">Widen the ECL-compatible set with a 10% tolerance '
      'on the bioenergy and CO₂-capture limits?</h2><div class="d2">'
      f'<div><img src="{img("dec2_tolerance.png")}"></div>'
      '<div><table><tr><th></th><th>ECL-compatible</th><th class="r">with 10% tolerance</th></tr>' + rows + '</table>'
      '<p class="q">The 8 added pathways: JRC CETO 2025, REMIND 2.1 (ECEMF), four REMIND-EU runs (Schreyer 2024, 2025), '
      'JRC-EU-TIMES (POLIZERO) and EC impact assessment S2. Industry values harmonised to the inventory; REMIND-EU on a gross basis.</p></div></div>')

h = open(DECK).read()
h = re.sub(r'<section class="slide[^"]*" data-decision="1">.*?</section>', '', h, flags=re.S)
secs = list(re.finditer(r'<section[^>]*>.*?</section>', h, flags=re.S)); at = secs[7].end()   # after slide 8
add = ''.join(f'<section class="slide " data-decision="1">{x}<div class="ctr">N</div></section>' for x in (d1, d2))
h = h[:at] + add + h[at:]
tot = len(re.findall(r'<section class="slide', h)); k = [0]
def num(m):
    k[0] += 1; return f'<div class="ctr">{k[0]} / {tot}</div>'
h = re.sub(r'<div class="ctr">[^<]*</div>', num, h)
open(DECK, 'w').write(h); print('slides', tot)
