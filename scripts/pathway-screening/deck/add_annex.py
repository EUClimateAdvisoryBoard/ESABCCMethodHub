"""Add (or replace) the annex of the three-pathway-sets deck (settings3.html, repo root): the industry figure per set
as ranges and as dots, and a table of the time resolution each pathway's source publishes. Idempotent: annex slides
carry data-annex="1" and are removed before they are added again. Slide counters are renumbered.

Time resolution: checked in the raw source files on 2 Dec 2026 (years with values for the industry emission variable,
or for the source's other variables where noted). AI-compiled - pending Secretariat verification."""
import base64, os, re
H = os.path.dirname(os.path.abspath(__file__)); DECK = os.path.join(H, '..', '..', '..', 'settings3.html')
img = lambda f: 'data:image/png;base64,' + base64.b64encode(open(os.path.join(H, 'deck_v2', f), 'rb').read()).decode()

NAMES = {'ecl': '85–90% cut in 2040, net zero 2050, within feasibility limits (6)',
         'red': '10% tolerance on the limits, net GHG ≤ 50 Mt in 2050 (14)',
         'esabcc': "Advisory Board's recommended 90–95% range (9)",
         'ecl_esabcc': '85–95% cut in 2040: the 85–90% set (6) and the Advisory Board set (9)'}
FIGS = [(kind, k) for kind in ('range', 'dots') for k in ('ecl', 'red', 'esabcc', 'ecl_esabcc')]

# (source, pathways, sets, years published by the source, checked in)
RES = [('POTEnCIA, JRC CETO 2024', '2400', '6 · 14', '<b>Annual</b> 2000–2050 (also 5-year reports)', 'ceto2024 yearly and 5-year xlsx'),
       ('POTEnCIA 4.2, JRC CETO 2025', '718', '14', '<b>Annual</b> 2000–2050', 'POTEnCIA_CETO2025_IAMC.xlsx'),
       ('REMIND 3.2, Advisory Board 2023', '779 · 767, 771, 772, 775, 776, 780', '6 · 14 · 9', '<b>5-year</b> 2005–2060, then 10-year', 'scenario explorer, run 779 (same database for all)'),
       ('REMIND-EU, Schreyer et al. 2025', '1266, 1275 · 1257 · 1260, 1268', '6 · 14 · 9', '<b>5-year</b> 2005–2060, then 10-year', 'AllScenarioData.mif'),
       ('REMIND-EU, Schreyer et al. 2024', '1321, 1322, 1325', '14', '<b>5-year</b> 2005–2060, then 10-year', 'ScenarioData.mif'),
       ('REMIND-EU, Rodrigues et al. 2026', '3162', '6 · 14', '<b>5-year</b> 2005–2060', 'data.rds'),
       ('REMIND 2.1, ECEMF WP1', '862', '14', '<b>5-year</b> 2005–2060, then 10-year', 'ECEMF csv (other variables of the same run)'),
       ('JRC-EU-TIMES, POLIZERO', '1327', '14', '<b>5-year</b> 2020–2050', 'results.xlsx, Figure 16a'),
       ('Agora Energiewende 2023', '2000', '6 · 14', '<b>10-year</b>: 2018, 2030, 2040, 2050', 'report Annex 1, Table 1'),
       ('EC impact assessment 2024 (S2, LIFE)', 'S2 · LIFE', '14 · 9', '<b>10-year</b>: 2030, 2040, 2050', 'SWD(2024) 63 Part 3, tables used')]

def slide(inner, n, annex=True):
    return f'<section class="slide " data-annex="1">{inner}<div class="ctr">{n}</div></section>'

h = open(DECK).read()
h = re.sub(r'<section class="slide[^"]*" data-annex="1">.*?</section>', '', h, flags=re.S)
secs = list(re.finditer(r'<section[^>]*>.*?</section>', h, flags=re.S)); end = secs[-1].end()
add = ['<section class="slide div" data-annex="1"><h1>Annex</h1><p>Industry emissions per pathway set, as ranges and as dots, '
       'five experimental views of the same data, and the time resolution of the scenario data.</p><div class="ctr">N</div></section>']
for kind, k in FIGS:
    t = 'range' if kind == 'range' else 'pathways'
    add.append(slide(f'<p class="kicker">Annex · industry, {t}</p><h2 class="m" style="font-size:40px">{NAMES[k]}</h2>'
                     f'<div class="fig" style="margin-top:6px"><img src="{img(f"annex_{kind}_{k}.png")}"></div>', 'N'))
# experimental views (fig_industry_experimental.py); headline numbers from its STATS printout of 2 Dec 2026
EXP = [('pct', 'In 2040 the pathways are 71–91% below 2005; the projections reach 57–63% and the trend 68%'),
       ('pace', '2030–2040 needs 19–37 Mt less each year (median 29), against 19 Mt a year in 2005–2024'),
       ('ladder', 'Each pathway on one row: 2030, 2040 and 2050, sorted by 2040'),
       ('budget', 'Cumulative 2025–2050: 5.2–8.1 Gt in the pathways, 8.4 Gt on trend, 9.7–10.9 Gt with projected measures'),
       ('fan', 'All 23 pathways as a percentile fan, with the median of each set')]
for k, t in EXP:
    add.append(slide(f'<p class="kicker">Annex · experimental view</p><h2 class="m" style="font-size:34px">{t}</h2>'
                     f'<div class="fig" style="margin-top:6px"><img src="{img(f"annex_exp_{k}.png")}"></div>', 'N'))
RES = [tuple(x.replace('-year', '\u2011year').replace('REMIND-EU', 'REMIND\u2011EU').replace('JRC-EU-TIMES', 'JRC\u2011EU\u2011TIMES') for x in r) for r in RES]
rows = ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td><td style="color:#6b6b6b">{e}</td></tr>' for a, b, c, d, e in RES)
add.append(slide('<p class="kicker">Annex · data</p><h2 class="m">Time resolution of the scenario data</h2>'
                 '<style>.tres td,.tres th{text-align:left!important;white-space:normal!important;font-variant-numeric:normal}</style>'
                 '<table class="x tres" style="font-size:17px"><tr><th>Source</th><th>Pathways</th><th>Sets</th><th>Years published</th><th>Checked in</th></tr>'
                 f'{rows}</table><p style="font-size:17px;color:#474747;margin-top:16px;line-height:1.4">20 of the 23 pathways publish annual or '
                 '5-year values, so 2035 and 2045 could be added; Agora and the EC impact-assessment tables give 10-year steps only. '
                 'The figures use the base year, 2030, 2040 and 2050 for every pathway, so lines and ranges are straight between those years. '
                 'Sets: 6 = 85–90% set, 14 = 10% tolerance set, 9 = Advisory Board set.</p>', 'N'))
h = h[:end] + ''.join(add) + h[end:]
# renumber all slide counters
tot = len(re.findall(r'<section class="slide', h)); k = [0]
def num(m):
    k[0] += 1; return f'<div class="ctr">{k[0]} / {tot}</div>'
h = re.sub(r'<div class="ctr">[^<]*</div>', num, h)
open(DECK, 'w').write(h); print('slides', tot)
