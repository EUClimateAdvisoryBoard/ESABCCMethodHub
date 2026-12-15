"""One-page PDF summary of the two 2040 pathway sets (85-90 % and 90-95 %).

AI-compiled — pending Secretariat verification.

Builds Pathway_sets_one_pager.html at the repository root from
scripts/pathway-screening/screen-result-2026-11-24.csv. The headline rows of the
comparison table are copied from slide 1 of Board_two_sets.html (same sets).
The 10 % tolerance is not used: the 85-90 % set keeps only pathways with
in_ecl == True, and the 90-95 % set only pathways with in_esabcc2040 == True
(EC IA S3, which passes only with the tolerance, is therefore left out).
Print with: node print_onepager.js
"""
import csv, html, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[3]
rows = list(csv.DictReader(open(ROOT / 'scripts/pathway-screening/screen-result-2026-11-24.csv')))

SOURCE = {
    'ESABCC': 'ESABCC (2023), 2040 advice runs',
    'Schreyer': 'Schreyer et al. (2025), REMIND-EU',
    'Agora2023': 'Agora Energiewende (2023), EU gas exit',
    'JRC_CETO2024': 'JRC (2024), Clean Energy Technology Observatory',
    'Rodrigues2026': 'Rodrigues et al. (2026), Nat. Commun., reference run',
    'EC_IA2040': 'EC (2024), 2040 impact assessment, SWD(2024) 63',
}

def tbl(sel):
    out = []
    for r in sorted(sel, key=lambda r: float(r['cut2040'])):
        f = lambda k, d=0: f"{float(r[k]):,.{d}f}".replace(',', '\u202f').replace('-', '\u2212') if r[k] else '–'
        out.append(
            f"<tr><td class=n>{r['ID']}</td><td>{html.escape(r['model'].replace('PRIMES-GAINS-GLOBIOM','PRIMES'))}</td>"
            f"<td><code>{html.escape(r['scenario'])}</code></td><td>{SOURCE[r['src']]}</td>"
            f"<td class=n>{f('cut2040',1)}</td><td class=n>{f('net2050')}</td>"
            f"<td class=n>{f('capture')}</td><td class=n>{f('bioenergy',1)}</td></tr>")
    return '\n'.join(out)

ecl = [r for r in rows if r['in_ecl'] == 'True']
adv = [r for r in rows if r['in_esabcc2040'] == 'True']
assert len(ecl) == 6 and len(adv) == 9, (len(ecl), len(adv))

HEAD = ("<colgroup><col style='width:4%'><col style='width:15%'><col style='width:21%'><col style='width:32%'>"
        "<col style='width:7%'><col style='width:7%'><col style='width:7%'><col style='width:7%'></colgroup><tr><th>ID</th><th>Model</th><th>Scenario</th><th>Source</th><th class=n>2040 cut, % vs 1990</th>"
        "<th class=n>Net GHG 2050, Mt</th><th class=n>CO₂ capture 2050, Mt</th><th class=n>Bioenergy 2050, EJ</th></tr>")

page = f"""<!doctype html><html lang=en-GB><head><meta charset=utf-8><title>Pathway sets one-pager</title>
<style>
@page {{ size: A4 landscape; margin: 7mm 11mm; }}
* {{ box-sizing: border-box; }}
body {{ font-family: 'Segoe UI', 'Selawik', Arial, sans-serif; color:#3D5265; font-size:7.6pt; margin:0; line-height:1.22; }}
.kicker {{ font-size:7.4pt; letter-spacing:.14em; text-transform:uppercase; color:#00928F; font-weight:700; }}
h1 {{ font-size:14pt; margin:2px 0 4px; color:#1F3346; }}
h2 {{ font-size:9.4pt; margin:6px 0 2px; color:#1F3346; }}
p {{ margin:2px 0 4px; }}
.q {{ border-left:4px solid #00928F; background:#F2F8F8; padding:4px 9px; margin:4px 0 4px; font-size:8.5pt; }}
table {{ border-collapse:collapse; width:100%; table-layout:fixed; }} .cmp {{ table-layout:auto; }}
th, td {{ border-bottom:1px solid #E1E4E8; padding:1.2px 5px; text-align:left; vertical-align:top; }}
th {{ background:#F4F5F7; font-weight:600; font-size:7.6pt; }}
td.n, th.n {{ text-align:right; font-variant-numeric:tabular-nums; white-space:nowrap; }} th.n {{ white-space:normal; }}
code {{ font-family: Consolas, 'DejaVu Sans Mono', monospace; font-size:7.6pt; }}
.cols {{ display:grid; grid-template-columns: 1fr 1fr; gap:12px; }}
.cmp td:first-child {{ color:#5B6B7B; width:34%; }}
.cmp th:nth-child(2), .cmp td:nth-child(2) {{ border-left:3px solid #00928F; }}
.cmp th:nth-child(3), .cmp td:nth-child(3) {{ border-left:3px solid #E87722; }}
.caveat {{ border:1px solid #E87722; background:#FFF7EE; padding:3px 8px; font-size:7.4pt; margin-top:6px; }}
.small {{ font-size:7.3pt; color:#5B6B7B; }}
.tag1 {{ color:#00928F; font-weight:700; }} .tag2 {{ color:#C25E12; font-weight:700; }}
</style></head><body>
<div class=kicker>Industry report · Chapter I · scenario basis · for decision</div>
<h1>Two sets of 2040 pathways: which one do we use?</h1>
<div class=q><b>Open question:</b> does the chapter show industry pathways for the legislated
<span class=tag1>85–90 %</span> 2040 cut only, or for the <span class=tag2>90–95 %</span> range the Advisory Board recommended in 2023 (alone or next to it)?
Both sets reach net zero by 2050 within the same feasibility limits; they differ in how much is done by 2040.
The 10 % tolerance set is no longer considered: only pathways that pass every rule without tolerance are listed.</div>

<div class=cols>
<div>
<h2>The two sets at a glance</h2>
<table class=cmp>
<tr><th></th><th><span class=tag1>85–90 % set</span> (European Climate Law)</th><th><span class=tag2>90–95 % set</span> (Advisory Board 2040)</th></tr>
<tr><td>2040 cut against 1990</td><td>86.8–90.2 %</td><td>90.9–94.7 %</td></tr>
<tr><td>EU net GHG 2050 (rule ≤ 0)</td><td>−110 to 1 Mt</td><td>−224 to −21 Mt</td></tr>
<tr><td>Pathways · model families</td><td>6 · 3 (REMIND 4, POTEnCIA 1, Agora 1)</td><td>9 · 2 (REMIND 8, PRIMES 1)</td></tr>
<tr><td>Industry 2040 · 2050, Mt CO₂e</td><td>98–260 · 30–91</td><td>77–110 · 8–41</td></tr>
<tr><td>Industry cut per year 2030–2040 (median)</td><td>26 Mt</td><td>29 Mt</td></tr>
<tr><td>CO₂ capture 2050 · bioenergy 2050</td><td>106–419 Mt · 2.2–7.7 EJ</td><td>300–366 Mt · 7.0–7.5 EJ</td></tr>
</table>
<p class=small>Industry harmonised to the EU inventory; REMIND-EU on a gross basis. Ranges lowest–highest.</p>
</div>
<div>
<h2>For and against using the 90–95 % set</h2>
<p><b>For:</b> 15 pathways and 4 model families instead of 6 and 3; findings that hold in both sets do not depend on the exact
2040 level; with 6 pathways a single run shapes the range (Rodrigues 2026 alone sets the 2040 industry top at 260 Mt);
continuity with the Board's 2023 advice.</p>
<p><b>Against:</b> more ambitious than the legislated 2040 target, so readers may take it as the benchmark; may look as if the
Board sticks to its 2023 recommendation; 8 of 9 pathways are REMIND and 6 come from the runs behind the 2023 advice;
most runs date from 2023, while the 85–90 % set includes 2024–2026 studies; heavier on removals.</p>
<p><b>Either way:</b> the 85–90 % set is thin (6 pathways, 3 families). Further published pathways from modelling teams
would strengthen it; they must be published before the report (summer 2027).</p>
</div>
</div>

<h2><span class=tag1>85–90 % set</span>: the 6 pathways behind it</h2>
<table>{HEAD}
{tbl(ecl)}
</table>

<h2><span class=tag2>90–95 % set</span>: the 9 pathways behind it</h2>
<table>{HEAD}
{tbl(adv)}
</table>

<div class=caveat>AI-compiled — pending Secretariat verification. Sets and per-pathway values from the screening result
<code>scripts/pathway-screening/screen-result-2026-11-24.csv</code> (flags <code>in_ecl</code>, <code>in_esabcc2040</code>);
the comparison table and the arguments from the Board slides <code>Board_two_sets.html</code>. Internal working document.</div>
</body></html>"""
(ROOT / 'Pathway_sets_one_pager.html').write_text(page, encoding='utf-8')
print('written', len(ecl), len(adv))
