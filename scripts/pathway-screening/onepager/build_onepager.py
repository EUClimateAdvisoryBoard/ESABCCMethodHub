"""One-page PDF summary of the two 2040 pathway sets (85-90 % and 90-95 %).

AI-compiled — pending Secretariat verification.

Builds Pathway_sets_one_pager.html at the repository root from
scripts/pathway-screening/screen-result-2026-11-24.csv. The headline rows of the
comparison table are copied from slide 1 of Board_two_sets.html (same sets), and
the figure is onepager/fig_sets_dots.png (fig_onepager.py, which reuses
deck/fig_industry_v2.py with more distinct set colours).
The 10 % tolerance is not used: the 85-90 % set keeps only pathways with
in_ecl == True, and the 90-95 % set only pathways with in_esabcc2040 == True
(EC IA S3, which passes only with the tolerance, is therefore left out).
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
MODEL = {'Agora (Artelys METIS, TEP, Wuppertal)': 'METIS/TEP/WI', 'PRIMES-GAINS-GLOBIOM': 'PRIMES'}
SCEN = {'EU Gas Exit Pathway (Central Scenario)': 'EU Gas Exit (central)', 'CETO 2024 scenario': 'CETO 2024'}
FIG = 'scripts/pathway-screening/onepager/fig_sets_dots.png'  # fig_onepager.py

def num(r, k, d=0):
    return f"{float(r[k]):,.{d}f}".replace(',', '\u202f').replace('-', '\u2212') if r[k] else '–'

def tbl(sel):
    out = []
    for r in sorted(sel, key=lambda r: float(r['cut2040'])):
        cls = ' class=adv' if r['src'] == 'ESABCC' else ''
        out.append(
            f"<tr{cls}><td>{html.escape(MODEL.get(r['model'], r['model']))}</td>"
            f"<td><code>{html.escape(SCEN.get(r['scenario'], r['scenario']))}</code></td><td class=src>{SOURCE[r['src']]}</td>"
            f"<td class=n>{num(r,'cut2040',1)}</td><td class=n>{num(r,'net2050')}</td></tr>")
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
def frow(cls, vals, final, flab):
    cells = ''.join(f"<div class='fb {cls}'><b>{fx(v)}</b></div>" for v in vals)
    return cells + f"<div class='fb {cls} fin'><b>{fx(final)}</b><span>{flab}</span></div>"
FUNNEL = f"""<div class=funnel>
<div class=fh>All pathways</div><div class=fh>EU industry reported</div><div class=fh>2030 cut ≥ 55&nbsp;%</div>
<div class=fh>2040 cut in window</div><div class=fh>Net GHG 2050 ≤ 0</div><div class=fh>Within feasibility filters</div>
<div class=fh>Within risk levels → set</div>
<div class='fb c span'><b>{fx(len(rows))}</b></div><div class='fb c span'><b>{fx(len(ind))}</b></div><div class='fb c span'><b>{fx(len(r30))}</b></div>
{frow('s1', F_ECL[:1], 0, '')[:0]}<div class='fb s1'><b>{fx(F_ECL[0])}</b><span>85–90&nbsp;%</span></div><div class='fb s1'><b>{fx(F_ECL[1])}</b></div><div class='fb s1'><b>{fx(F_ECL[2])}</b></div><div class='fb s1 fin'><b>{len(ecl)}</b><span>pathways</span></div>
<div class='fb s2'><b>{fx(F_ADV[0])}</b><span>90–95&nbsp;%</span></div><div class='fb s2'><b>{fx(F_ADV[1])}</b></div><div class='fb s2'><b>{fx(F_ADV[2])}</b></div><div class='fb s2 fin'><b>{len(adv)}</b><span>pathways*</span></div>
</div>"""
assert (ROOT / FIG).exists(), FIG

# Table 1: the six sectors on the new system boundaries (sector deck, deck/rescope/), per set.
import json, statistics
VAL = json.load(open(ROOT / 'scripts/pathway-screening/deck/rescope/values.json'))
STA = json.load(open(ROOT / 'scripts/pathway-screening/deck/rescope/stats.json'))
SECTORS = [('supply', 'Energy supply', 'CO₂'), ('industry', 'Industry', 'CO₂e'), ('buildings', 'Built environment', 'CO₂'),
           ('mobility', 'Mobility', 'CO₂'), ('agri', 'Agrifood', 'CO₂e'), ('eco', 'Ecosystems', 'CO₂')]
def mt(x): return f"{x:,.0f}".replace(',', '\u202f').replace('-', '\u2212')
def cell(ids, sk, y):
    xs = [VAL[i][f'{sk}_{y}'] for i in ids if VAL[i].get(f'{sk}_{y}') is not None]
    if not xs: return '<td class=n>–</td>'
    sup = '' if len(xs) == len(ids) else f"<sup>{len(xs)}</sup>"
    return (f"<td class=n><b>{mt(statistics.median(xs))}</b>{sup} <span class=rng>({mt(min(xs))} to {mt(max(xs))})</span></td>")
ID_E = [r['ID'] for r in ecl]; ID_A = [r['ID'] for r in adv]
assert all(i in VAL for i in ID_E + ID_A)
SECROWS = '\n'.join(
    f"<tr><td style='white-space:nowrap'>{nm}{'*' if u == 'CO₂e' else ''}</td><td class=n>{mt(STA[sk]['inv2024_new'])}</td>"
    + cell(ID_E, sk, 2040) + cell(ID_E, sk, 2050) + cell(ID_A, sk, 2040) + cell(ID_A, sk, 2050) + "</tr>"
    for sk, nm, u in SECTORS)

HEAD = ("<colgroup><col style='width:17%'><col style='width:43%'><col style='width:20%'>"
        "<col style='width:10%'><col style='width:10%'></colgroup>"
        "<tr><th>Model</th><th>Scenario</th><th>Source</th>"
        "<th class=n>2040 cut, %</th><th class=n>Net 2050, Mt</th></tr>")

page = f"""<!doctype html><html lang=en-GB><head><meta charset=utf-8><title>Pathway sets one-pager</title>
<style>
@page {{ size: A4 landscape; margin: 7mm 10mm; }}
* {{ box-sizing: border-box; }}
body {{ font-family: 'Segoe UI', 'Selawik', Arial, sans-serif; color:#2B3A48; font-size:7.8pt; margin:0; line-height:1.25; }}
h1 {{ font-size:13.5pt; margin:0 0 6px; color:#1F3346; font-weight:700; }}
.lede {{ font-size:8.6pt; margin:0 0 6px; color:#3D5265; }}
.top {{ display:grid; grid-template-columns: 53% 1fr; gap:14px; align-items:start; }}
figure {{ margin:0; }}
figure img {{ width:100%; display:block; }}
.cap, caption {{ font-size:7.2pt; color:#4A5866; text-align:left; caption-side:top; padding:0 0 3px; }}
.cap b, caption b {{ color:#1F3346; }}
table {{ border-collapse:collapse; width:100%; table-layout:fixed; border-top:1.2px solid #1F3346; border-bottom:1.2px solid #1F3346; }}
th {{ font-weight:600; font-size:7.2pt; border-bottom:0.8px solid #1F3346; padding:2px 4px; text-align:left; vertical-align:bottom; }}
td {{ padding:1.3px 4px; vertical-align:top; }}
.n {{ text-align:right; font-variant-numeric:tabular-nums; white-space:nowrap; }}
th.n {{ white-space:normal; }}
code {{ font-family: Consolas, 'DejaVu Sans Mono', monospace; font-size:6.7pt; }}
.cmp {{ table-layout:auto; }} .cmp td {{ padding:1.6px 5px; }} .sec {{ table-layout:fixed; }} .sec td, .sec th {{ padding:1.6px 3px; }} .rng {{ font-size:6.2pt; color:#6B7785; }} .u {{ font-size:6.6pt; color:#6B7785; }} sup {{ font-size:5.5pt; color:#6B7785; }} caption.big {{ font-size:10pt; font-weight:700; color:#1F3346; padding-bottom:4px; }}
caption.big .sw {{ width:9px; height:9px; }}
tr.adv td {{ background:#FDF1E6; }} tr.adv td.src {{ color:#B85410; font-weight:600; }}
.advkey {{ display:inline-block; background:#FDF1E6; color:#B85410; font-weight:600; padding:0 4px; }} .pt {{ margin-bottom:8px; }} td code {{ white-space:nowrap; }}
.cmp td:first-child {{ color:#4A5866; }}
.sw {{ display:inline-block; width:7px; height:7px; border-radius:50%; margin-right:4px; vertical-align:middle; }}
.bottom {{ display:grid; grid-template-columns: 1fr 1fr; gap:14px; margin-top:4px; }}
.funnel {{ display:grid; grid-template-columns: repeat(7, 1fr); grid-template-rows: auto 15px 15px; column-gap:12px; row-gap:3px; margin:3px 0 2px; }}
.fh {{ font-size:6.6pt; font-weight:600; color:#1F3346; border-bottom:0.8px solid #1F3346; padding-bottom:1px; }}
.fb {{ position:relative; border-left:3px solid; padding:0 4px; font-size:8.2pt; display:flex; align-items:center; gap:5px; font-variant-numeric:tabular-nums; }}
.fb span {{ font-size:6.6pt; color:#4A5866; }}
.fb:not(.fin)::after {{ content:'›'; position:absolute; right:-10px; color:#8A95A3; font-size:10pt; }}
.fb.c {{ border-color:#5B6B7B; }} .fb.span {{ grid-row: 2 / span 2; }}
.fb.s1 {{ border-color:#004B7F; background:#E6EEF5; }} .fb.s2 {{ border-color:#00928F; background:#E1F2F1; }}
.fin b {{ font-size:9.5pt; }}
.note {{ font-size:6.6pt; color:#6B7785; margin-top:5px; }}
</style></head><body>
<h1>Two sets of EU 2040 pathways: 85–90&nbsp;% or 90–95&nbsp;%?</h1>

<div class=cap><b>Figure 1.</b> Screening of published EU27 pathways: pathways left after each rule, applied left to right.</div>
{FUNNEL}
<p class=note style='margin:1px 0 5px'>Feasibility filters (ESABCC 2023), exclude if above: EU CO₂ capture 2050 500&nbsp;Mt; EU primary bioenergy 2050 20&nbsp;EJ; world CO₂ storage 2050 8,600&nbsp;Mt; world bioenergy 2050 240&nbsp;EJ; EU hydrogen 2030 1.89&nbsp;EJ; final-energy decline 2020–30 20&nbsp;%.
Risk levels: EU CO₂ capture 2050 425&nbsp;Mt; EU primary bioenergy 2050 9&nbsp;EJ; EU land sink 2050 400&nbsp;Mt. A limit removes only pathways that report the variable.
*The 90–95&nbsp;% set keeps the main runs selected for the 2023 advice.</p>
<div class=top>
<div>
<figure>
<div class=cap><b>Figure 2.</b> EU industry emissions (Mt CO₂e): inventory 2005–2024, trend, Member States' WEM/WAM projections,
and the pathways of both sets in 2030, 2040 and 2050.</div>
<img src="{FIG}" alt="Industry emissions with the pathways of the 85–90 % and 90–95 % sets as dots">
</figure>
<div style='margin-top:6px'><table class='cmp sec'>
<caption><b>Table 1.</b> The six sectors, Mt CO₂ (*Mt CO₂e): median of each set (lowest to highest).</caption>
<colgroup><col style='width:18%'><col style='width:10%'><col style='width:18%'><col style='width:18%'><col style='width:18%'><col style='width:18%'></colgroup>
<tr><th rowspan=2>Sector</th><th class=n rowspan=2>Inventory 2024</th><th class=n colspan=2 style='border-bottom:2px solid #004B7F'><span class=sw style="background:#004B7F"></span>85–90&nbsp;% set</th><th class=n colspan=2 style='border-bottom:2px solid #00928F'><span class=sw style="background:#00928F"></span>90–95&nbsp;% set</th></tr>
<tr><th class=n>2040</th><th class=n>2050</th><th class=n>2040</th><th class=n>2050</th></tr>
{SECROWS}
</table>
<p class=note>Sector boundaries of the sector deck (new system boundaries): supply gross of BECCS; industry incl. waste and gross of stored carbon
(so higher than in Figure 2); agrifood incl. cropland and grassland CO₂ and agricultural energy; removals not shown. Harmonised to the
inventory in each pathway's base year. Superscript: number of pathways reporting the sector, where fewer than all.</p>
</div>
</div>
<div>
<table class=pt>
<caption class=big><b>Table 2.</b> <span class=sw style="background:#004B7F"></span><span style='color:#004B7F'>85–90&nbsp;% set</span>: 6 pathways</caption>
{HEAD}
{tbl(ecl)}
</table>
<table class=pt>
<caption class=big><b>Table 3.</b> <span class=sw style="background:#00928F"></span><span style='color:#00928F'>90–95&nbsp;% set</span>: 9 pathways</caption>
{HEAD}
{tbl(adv)}
</table>
<p class=note style='font-size:7.4pt'><span class=advkey>ESABCC (2023)</span> = the REMIND 3.2 runs behind the Advisory Board's initial 2040 advice (2023).</p>
<p class=note style='margin-top:10px'>Sources: screening of published EU27 pathways (<code>screen-result-2026-11-24.csv</code>); Table 1 from the sector deck values (<code>deck/rescope/values.json</code>).
Schreyer et al. (2025); Rodrigues et al. (2026), reference run only; EC IA (2024): 2040 impact assessment, SWD(2024) 63. AI-compiled — pending Secretariat verification.</p>
</div>
</div>


</body></html>"""
(ROOT / 'Pathway_sets_one_pager.html').write_text(page, encoding='utf-8')
print('written', len(ecl), len(adv))
