"""Two slides for the Board: the 85-90% (ECL-compatible) set against the 90-95% (Advisory Board 2040) set, and the
pros and cons of showing both sets or only one. Reuses the head and navigation script of settings3.html so the design
matches the main deck. Writes Board_two_sets.html at the repo root.

Numbers: slide 3 of the main deck (set statistics), the industry chart data (fig_industry_v2.py: harmonised,
REMIND-EU gross) and the pace figures computed from the same data (median annual reduction 2030-2040: 85-90% set
25.7 Mt, Advisory Board set 29.1 Mt). AI-compiled - pending Secretariat verification."""
import base64, os, re
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(os.path.dirname(H)))
src = open(os.path.join(ROOT, 'settings3.html')).read()
head = src[:src.index('<section')]; secs = list(re.finditer(r'<section[^>]*>.*?</section>', src, flags=re.S)); tail = src[secs[-1].end():]
img = lambda f: 'data:image/png;base64,' + base64.b64encode(open(os.path.join(H, 'deck_v2', f), 'rb').read()).decode()
CSS = ('<style>.bt{border-collapse:collapse;width:100%;font-size:17px}.bt td,.bt th{padding:7px 9px;border-bottom:1px solid #dfe5e7;text-align:left}'
       '.bt th{color:#fff;font-weight:700}.b1{display:grid;grid-template-columns:1.25fr 1fr;gap:30px;margin-top:10px;align-items:start}.b1 img{width:100%}'
       '.q{background:#fff4ec;border-left:6px solid #f26119;padding:12px 16px;font-size:21px;color:#2c2d2d;margin-top:14px;line-height:1.35}'
       '.pc{display:grid;grid-template-columns:1fr 1fr;gap:30px;margin-top:16px}.pc div{padding:16px 20px;background:#f6f8f9}'
       '.pc h3{font-size:25px;margin-bottom:10px}.pc li{font-size:18px;line-height:1.38;color:#3b3b3b;margin:0 0 9px 20px}'
       '.opt{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:14px}.opt div{border-top:5px solid #608c95;background:#f6f8f9;'
       'padding:10px 14px;font-size:17px;line-height:1.35;color:#3b3b3b}.small{font-size:14px;color:#6b6b6b;margin-top:10px}</style>')

ROWS = [('2040 cut against 1990', '85–90% (86.8–90.2%)', '90–95% (90.9–94.7%)'),
        ('EU net GHG 2050 (rule)', '≤ 0 Mt (−110 to 1)', '≤ 0 Mt (−224 to −21)'),
        ('Pathways · model families', '6 · 3 (REMIND 4, POTEnCIA 1, Agora 1)', '9 · 2 (REMIND 8, PRIMES 1)'),
        ('Sources', 'Board 2023, Agora 2023, JRC 2024, Schreyer 2025, Rodrigues 2026', "6 of the Board's 2023 runs, Schreyer 2025, EC IA 2024"),
        ('Industry 2040 · 2050, Mt CO₂e', '98–260 · 30–91', '77–110 · 8–41'),
        ('Industry cut per year 2030–2040 (median)', '26 Mt', '29 Mt'),
        ('CO₂ capture 2050 · bioenergy 2050', '106–419 Mt · 2.2–7.7 EJ', '300–366 Mt · 7.0–7.5 EJ')]
rows = ''.join(f'<tr><td><b>{a}</b></td><td>{b}</td><td>{c}</td></tr>' for a, b, c in ROWS)
s1 = (CSS + '<p class="kicker">For the Board · the underlying issue</p><h2 class="m" style="font-size:38px">Two sets of 2040 pathways: '
      'the legislated 85–90% and the Advisory Board\'s 90–95%. Show both, or one?</h2><div class="b1">'
      f'<div><img src="{img("f3_industry_v2_box.png")}"></div>'
      '<div><table class="bt"><tr><th style="background:#608c95"></th><th style="background:#2f8ca3">85–90% set<br>(ECL-compatible)</th>'
      '<th style="background:#5a9a3a">90–95% set<br>(Advisory Board 2040)</th></tr>' + rows + '</table></div></div>'
      '<div class="q">Both sets reach net zero by 2050 within the same feasibility limits; they differ in how much is done by 2040. '
      'The question is whether the chapter shows industry pathways for the legislated target only, or also for the range the Board '
      'recommended in 2023.</div><p class="small">Industry harmonised to the EU inventory, REMIND-EU on a gross basis. Ranges lowest–highest. '
      'AI-compiled — pending Secretariat verification.</p>')

PROS = ['<b>Heterogeneity</b>: 15 pathways and 4 model families instead of 6 and 3; a wider spread of technology and fuel mixes.',
        '<b>Robustness</b>: findings that hold in both sets (e.g. little industry left by 2050; the 2030s carry the largest cuts) '
        'do not depend on the exact 2040 level; differences show what does.',
        '<b>More data</b>: with 6 pathways one run shapes the range (Rodrigues 2026 alone sets the 2040 top at 260 Mt).',
        '<b>No exclusion for doing more</b>: the 90–95% pathways meet every other rule; they are left out of the first set only because their '
        '2040 cut is deeper.',
        '<b>Path dependency</b>: the two sets show how the 2040 level shapes the route: 29 vs 26 Mt less per year in 2030–2040, '
        'and 8–41 vs 30–91 Mt left in 2050.',
        "<b>Continuity</b> with the Board's 2040 advice (2023), and the gap between legislated and recommended ambition becomes visible for industry."]
CONS = ['<b>Beyond current law</b>: the 90–95% set is more ambitious than the European Climate Law\'s 2040 target; readers may take it as '
        'the benchmark.',
        '<b>Credibility</b>: it can look as if the Board is sticking to its 2023 recommendation instead of working with the adopted target.',
        '<b>Less diversity than it seems</b>: 8 of the 9 pathways are REMIND, 6 come from one REMIND study used for the 2023 advice; narrow ranges may look like certainty.',
        '<b>Older data</b>: most of the 90–95% runs date from 2023; the 85–90% set includes 2024–2026 studies.',
        '<b>Heavier on removals</b>: net GHG −224 to −21 Mt in 2050 and CO₂ capture of 300–366 Mt, close to the risk level of 425 Mt.',
        '<b>Harder message</b>: two colours, two criteria; readers may average across sets or miss which one is the reference.']
s2 = (CSS + '<p class="kicker">For the Board · show both sets?</p><h2 class="m" style="font-size:38px">Showing the 90–95% set next to the '
      '85–90% set: pros and cons</h2><div class="pc">'
      '<div style="border-top:6px solid #5a9a3a"><h3 style="color:#3f6b2a">Pros</h3><ul>' + ''.join(f'<li>{p}</li>' for p in PROS) + '</ul></div>'
      '<div style="border-top:6px solid #d0473c"><h3 style="color:#a23a32">Cons</h3><ul>' + ''.join(f'<li>{c}</li>' for c in CONS) + '</ul></div></div>'
      f'<div class="opt"><div><img src="{img('mini_A_ecl_only.png')}" style="width:100%;display:block;margin-bottom:8px"><b>A · Only the 85–90% set</b><br>Simplest and aligned with the law; fewer pathways, and one run sets the top of the 2040 range.</div>'
      f'<div><img src="{img('mini_B_side_by_side.png')}" style="width:100%;display:block;margin-bottom:8px"><b>B · Both sets, side by side</b><br>Most information; clearly label the 85–90% set as the legislated reference.</div>'
      f'<div><img src="{img('mini_C_chapter_annex.png')}" style="width:100%;display:block;margin-bottom:8px"><b>C · 85–90% in the chapter, 90–95% in an annex</b><br>Keeps the message on the law and the evidence available for robustness.</div></div>')

out = head + ''.join(f'<section class="slide ">{x}<div class="ctr">{k} / 2</div></section>' for k, x in ((1, s1), (2, s2))) + tail
open(os.path.join(ROOT, 'Board_two_sets.html'), 'w').write(out); print('ok')
