"""One-page PDF: how the screening leads to two 2040 pathway sets, and what is in them.

AI-compiled — pending Secretariat verification.

Builds Pathway_sets_one_pager.html at the repository root from
scripts/pathway-screening/screen-result-2026-11-24.csv:
1. the screening funnel (counts recomputed from the flags; the build asserts
   that it ends in the two sets);
2. EU net GHG emissions with both sets as dots (onepager/fig_sets_dots_total.png,
   drawn by fig_onepager.py from deck/fig_industry_v2.py);
3. the pathways behind each set.
No tolerance is used: the 85-90 % set is in_ecl, the 90-95 % set is
in_esabcc2040 (the main runs among the 24 pathways that pass the rules).
Print with: node print_onepager.js
"""
import csv, html, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[3]
rows = list(csv.DictReader(open(ROOT / 'scripts/pathway-screening/screen-result-2026-11-24.csv')))

SOURCE = {
    'ESABCC': 'ESABCC (2023)',
    'Schreyer': 'Schreyer (2025)',
    'Agora2023': 'Agora (2023)',
    'JRC_CETO2024': 'JRC CETO (2024)',
    'Rodrigues2026': 'Rodrigues (2026)',
    'EC_IA2040': 'EC IA (2024)',
}
MODEL = {'Agora (Artelys METIS, TEP, Wuppertal)': 'METIS/TEP', 'PRIMES-GAINS-GLOBIOM': 'PRIMES'}
SCEN = {'EU Gas Exit Pathway (Central Scenario)': 'EU Gas Exit (central)', 'CETO 2024 scenario': 'CETO 2024'}

def num(r, k, d=0):
    return f"{float(r[k]):,.{d}f}".replace(',', '\u202f').replace('-', '\u2212') if r[k] else '–'

def tbl(sel):
    out = []
    for r in sorted(sel, key=lambda r: float(r['cut2040'])):
        cls = ' class=adv' if r['src'] == 'ESABCC' else ''
        out.append(
            f"<tr{cls}><td>{html.escape(MODEL.get(r['model'], r['model']))}</td>"
            f"<td><code>{html.escape(SCEN.get(r['scenario'], r['scenario']))}</code></td><td class=src>{SOURCE[r['src']]}</td>"
            f"<td class=n>{num(r,'cut2040',1)}&nbsp;%</td></tr>")
    return '\n'.join(out)

T = lambda r, k: r[k] == 'True'
ind = [r for r in rows if T(r, 'industry_reported')]
r30 = [r for r in ind if T(r, 'rule_2030')]
def chain(win, net):
    a = [r for r in r30 if T(r, win)]; b = [r for r in a if T(r, net)]
    c = [r for r in b if T(r, 'filters_ok')]; d = [r for r in c if T(r, 'risk_ok')]
    return [len(a), len(b), len(c), len(d)]
F_ECL = chain('window_85_90', 'net_ecl')
F_ADV = chain('window_90_95', 'net_esabcc2040')
ecl = [r for r in rows if r['in_ecl'] == 'True']
adv = [r for r in rows if r['in_esabcc2040'] == 'True']
assert len(ecl) == 6 and len(adv) == 9, (len(ecl), len(adv))
assert F_ECL[-1] == len(ecl) and F_ADV[-1] == sum(T(r, 'esabcc2040_passes') for r in rows), (F_ECL, F_ADV)

def fx(n): return f"{n:,}".replace(',', '\u202f')

HEAD = ("<colgroup><col style='width:18%'><col style='width:43%'><col style='width:26%'><col style='width:13%'></colgroup>"
        "<tr><th>Model</th><th>Scenario</th><th>Source</th><th class=n>2040 cut</th></tr>")
FIG = 'scripts/pathway-screening/onepager/fig_sets_dots_total.png'  # fig_onepager.py
assert (ROOT / FIG).exists(), FIG
C1, C2 = '#004B7F', '#00928F'   # ESABCC primary blue and teal (tailwind.config.ts)

def fb(cls, n, lab=''):
    return f"<div class='fb {cls}'><b>{fx(n)}</b>{'<span>' + lab + '</span>' if lab else ''}</div>"
FUNNEL = f"""<div class=funnel>
<div class=fh>All published pathways</div><div class=fh>EU industry reported</div><div class=fh>2030 cut ≥ 55&nbsp;%</div>
<div class=fh>2040 cut in range</div><div class=fh>Net zero by 2050</div><div class=fh>Within feasibility filters</div><div class=fh>Within risk levels</div>
{fb('c span', len(rows))}{fb('c span', len(ind))}{fb('c span', len(r30))}
{fb('s1', F_ECL[0], '85–90&nbsp;%')}{fb('s1', F_ECL[1])}{fb('s1', F_ECL[2])}{fb('s1 fin', len(ecl), 'pathways')}
{fb('s2', F_ADV[0], '90–95&nbsp;%')}{fb('s2', F_ADV[1])}{fb('s2', F_ADV[2])}{fb('s2 fin', len(adv), 'pathways*')}
</div>"""

page = f"""<!doctype html><html lang=en-GB><head><meta charset=utf-8><title>Pathway sets one-pager</title>
<style>
@page {{ size: A4 landscape; margin: 14mm 16mm; }}
* {{ box-sizing: border-box; }}
body {{ font-family: 'Segoe UI', 'Selawik', Arial, sans-serif; color:#2B3A48; font-size:9pt; margin:0; line-height:1.3; }}
h1 {{ font-size:17pt; margin:0 0 10mm; color:#1F3346; font-weight:700; }}
h2 {{ font-size:10.5pt; margin:0 0 3mm; color:#1F3346; font-weight:700; }}
h2 .k {{ color:#8A95A3; font-weight:400; margin-right:6px; }}
.funnel {{ display:grid; grid-template-columns: repeat(7, 1fr); grid-template-rows: auto 22px 22px; column-gap:18px; row-gap:4px; }}
.fh {{ font-size:7.8pt; color:#5B6B7B; border-bottom:1px solid #C9CED3; padding-bottom:3px; margin-bottom:2px; }}
.fb {{ position:relative; border-left:3px solid; padding:0 7px; font-size:10.5pt; display:flex; align-items:center; gap:6px; font-variant-numeric:tabular-nums; }}
.fb span {{ font-size:7.8pt; color:#5B6B7B; }}
.fb:not(.fin)::after {{ content:'›'; position:absolute; right:-14px; color:#A8B0B9; font-size:12pt; }}
.fb.c {{ border-color:#8A95A3; }} .fb.span {{ grid-row: 2 / span 2; }}
.fb.s1 {{ border-color:{C1}; }} .fb.s2 {{ border-color:{C2}; }}
.fb.s1.fin {{ background:#E6EEF5; }} .fb.s2.fin {{ background:#E1F2F1; }} .fin b {{ font-size:12.5pt; }}
.main {{ display:grid; grid-template-columns: 47% 1fr; gap:12mm; margin-top:10mm; align-items:start; }}
figure {{ margin:0; }} figure img {{ width:100%; display:block; }}
table {{ border-collapse:collapse; width:100%; table-layout:fixed; margin-bottom:5mm; }}
caption {{ text-align:left; font-size:9.5pt; font-weight:700; padding-bottom:4px; }}
th {{ font-weight:400; font-size:7.6pt; color:#5B6B7B; border-bottom:1px solid #C9CED3; padding:2px 5px; text-align:left; }}
td {{ font-size:8pt; padding:2.1px 5px; border-bottom:0.5px solid #EDEFF1; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }}
.n {{ text-align:right; font-variant-numeric:tabular-nums; }}
code {{ font-family: Consolas, 'DejaVu Sans Mono', monospace; font-size:7pt; }}
.sw {{ display:inline-block; width:9px; height:9px; border-radius:50%; margin-right:5px; }}
tr.adv td.src {{ color:#B85410; font-weight:600; }}
.note {{ font-size:7.4pt; color:#6B7785; margin:0; }}
.foot {{ position:fixed; bottom:0; left:0; right:0; font-size:6.8pt; color:#8A95A3; }}
</style></head><body>
<h1>Two sets of EU pathways to 2040: 85–90&nbsp;% or 90–95&nbsp;%?</h1>

<h2><span class=k>1</span>Screening: from {fx(len(rows))} pathways to two sets</h2>
{FUNNEL}

<div class=main>
<figure>
<h2><span class=k>2</span>EU net greenhouse gas emissions, Mt CO₂e</h2>
<img src="{FIG}" alt="EU net greenhouse gas emissions: inventory, trend, projections and the pathways of both sets as dots in 2030, 2040 and 2050">
</figure>
<div>
<h2><span class=k>3</span>The pathways behind each set</h2>
<table>
<caption><span class=sw style="background:{C1}"></span><span style="color:{C1}">85–90&nbsp;% set</span> · 6 pathways</caption>
{HEAD}
{tbl(ecl)}
</table>
<table>
<caption><span class=sw style="background:{C2}"></span><span style="color:{C2}">90–95&nbsp;% set</span> · 9 pathways</caption>
{HEAD}
{tbl(adv)}
</table>
<p class=note><b style="color:#B85410">ESABCC (2023)</b>: runs behind the Advisory Board's initial 2040 advice. *Main runs of that advice.</p>
</div>
</div>
<p class=foot>Source: screening of published EU27 pathways, 24 Nov 2026. AI-compiled — pending Secretariat verification.</p>
</body></html>"""
(ROOT / 'Pathway_sets_one_pager.html').write_text(page, encoding='utf-8')
print('written', len(ecl), len(adv))
