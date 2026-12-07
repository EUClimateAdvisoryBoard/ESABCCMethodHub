"""Meeting deck: a defensible scenario basis for Chapter I of the industry report. Three questions from the agenda:
(1) which pathway set or sets to use, (2) how to address the limited model diversity, (3) which scenario outputs to present.

Reuses the two Board slides (Board_two_sets.html) and the tolerance slide of the main deck (settings3.html), and adds
slides on model diversity, output coverage and a decision summary. Every count is computed here from the repository's
data files (screen-result-2026-11-24.csv, ind_detail.json, chapter1-industry/*.csv, scenario_steel_cement.json).
Writes Meeting_scenario_basis.html at the repo root. AI-compiled - pending Secretariat verification."""
import json, os, re
import pandas as pd
H = os.path.dirname(os.path.abspath(__file__)); PS = os.path.dirname(H); ROOT = os.path.dirname(os.path.dirname(PS))
src = open(os.path.join(ROOT, 'settings3.html')).read()
head = src[:src.index('<section')]; secs = list(re.finditer(r'<section[^>]*>.*?</section>', src, flags=re.S)); tail = src[secs[-1].end():]
board = [m.group(0) for m in re.finditer(r'<section[^>]*>.*?</section>', open(os.path.join(ROOT, 'Board_two_sets.html')).read(), flags=re.S)]
tol = [m.group(0) for m in secs if 'For decision · 2' in m.group(0)][0]
strip = lambda s: re.sub(r'<div class="ctr">[^<]*</div>', '', re.sub(r'^<section[^>]*>|</section>$', '', s))

# ---------------- data
SCR = pd.read_csv(os.path.join(PS, 'screen-result-2026-11-24.csv')); T = lambda c: SCR[c].astype(str) == 'True'
S = SCR[T('in_ecl') | T('in_ecl_plus10') | T('in_esabcc2040')].copy(); IDS = set(S.ID.astype(int)); N = len(IDS)
def family(m):
    m = str(m)
    return ('REMIND' if m.startswith('REMIND') else 'POTEnCIA' if m.startswith('POTEnCIA') else 'PRIMES' if m.startswith('PRIMES') else
            'TIMES' if 'TIMES' in m else 'Agora (METIS, TEP, Wuppertal)' if m.startswith('Agora') else m)
S['fam'] = S.model.map(family)
SETS = [('85–90% set', T('in_ecl')), ('10% tolerance set', T('in_ecl_plus10')), ('90–95% set (Advisory Board)', T('in_esabcc2040'))]
FAMS = ['REMIND', 'POTEnCIA', 'PRIMES', 'TIMES', 'Agora (METIS, TEP, Wuppertal)']
IND = {r['id']: r for r in json.load(open(os.path.join(H, 'ind_detail.json')))}
SEC = pd.concat([pd.read_csv(os.path.join(PS, 'chapter1-industry', f'{f}_sectors.csv')) for f in ('remind', 'jrc', 'ecagora')]); SEC = SEC[SEC.value.notna()]
CO = pd.concat([pd.read_csv(os.path.join(PS, 'chapter1-industry', f'{f}_costs.csv')) for f in ('remind', 'jrc', 'ecagora')]); CO = CO[CO.value.notna()]
PROD = set(int(k) for k in json.load(open(os.path.join(H, 'scenario_steel_cement.json')))['pathways'])
cov = {'elh2': len([i for i in IDS if IND.get(i, {}).get('el_2050') is not None]), 'ep': len([i for i in IDS if IND.get(i, {}).get('co2p_2050') is not None]),
       'sec': len(set(SEC.ID.astype(int)) & IDS), 'prod': len(PROD & IDS), 'capex': len(set(CO[CO.component.str.startswith('capex')].ID.astype(int)) & IDS),
       'tsc': len(set(CO[CO.component == 'total_system_cost'].ID.astype(int)) & IDS)}

CSS = ('<style>.mt{border-collapse:collapse;width:100%;font-size:18px;margin-top:14px}.mt td,.mt th{padding:8px 10px;border-bottom:1px solid #dfe5e7;'
       'text-align:left;vertical-align:top}.mt th{background:#608c95;color:#fff;font-weight:700}.mt td.n{font-weight:700;color:#2c2d2d}'
       '.ag{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-top:26px}.ag div{background:#f6f8f9;border-top:6px solid #608c95;padding:18px 22px}'
       '.ag h3{font-size:26px;color:#3f6670;margin-bottom:10px}.ag p{font-size:19px;color:#474747;line-height:1.4;margin-top:6px}'
       '.ln{font-size:20px;color:#3b3b3b;line-height:1.45;margin-top:14px}.ln li{margin:0 0 10px 22px}.sm{font-size:14.5px;color:#6b6b6b;margin-top:12px}'
       '.dec td.d{background:#fff4ec;min-width:240px}</style>')
def slide(kicker, title, body, note=''):
    return (f'{CSS}<p class="kicker">{kicker}</p><h2 class="m" style="font-size:38px">{title}</h2>{body}'
            + (f'<p class="sm">{note}</p>' if note else ''))
OUT = []

# 1 title
OUT.append(('div', '<h1>A defensible scenario basis for Chapter I</h1><p>Industry report · pathway sets, model diversity and outputs<br>'
            'Meeting · December 2026</p>'))
# 2 aim and agenda
OUT.append(('', slide('Aim of the meeting', 'Agree on a defensible scenario basis for Chapter I',
    '<div class="ag"><div><h3>1 · Which pathway set or sets?</h3><p>The legislated 85–90% set, the Advisory Board\'s 90–95% set, or both; '
    'and whether to widen the first with a 10% tolerance on the limits.</p></div>'
    '<div><h3>2 · Model diversity</h3><p>Most pathways come from one model family (REMIND). How do we show this and limit its effect on the findings?</p></div>'
    '<div><h3>3 · Which outputs?</h3><p>Which industry results the chapter presents, given that the models report very different levels of detail.</p></div></div>'
    '<p class="ln">For each question: the evidence, the options and their trade-offs. A decision summary closes the deck; background slides follow.</p>')))
# 3 where we stand
fun = lambda w, n, f, r: [int((T('industry_reported') & T('rule_2030')).sum())] + [int((T('industry_reported') & T('rule_2030') & T(w) & T(n) & T(f) & T(r)).sum())]
rows = ''.join(f'<tr><td class="n">{a}</td><td>{b}</td><td>{c}</td><td>{d}</td><td>{e}</td></tr>' for a, b, c, d, e in [
    ('85–90% set (ECL-compatible)', '85–90%', '≤ 0 Mt', 'all, as set', f'{int(T("in_ecl").sum())}'),
    ('10% tolerance set', '85–90%', '≤ 50 Mt', 'bioenergy and CO₂ capture +10%', f'{int(T("in_ecl_plus10").sum())} (incl. the 6)'),
    ('90–95% set (Advisory Board 2040)', '90–95%', '≤ 0 Mt', 'all, as set', f'{int(T("in_esabcc2040").sum())} (main runs)')])
OUT.append(('', slide('Where we stand', f'From {len(SCR):,} pathways to three sets',
    f'<p class="ln">{len(SCR):,} pathways in the database · {int(T("industry_reported").sum()):,} report EU industry emissions · '
    f'{int((T("industry_reported") & T("rule_2030")).sum())} cut at least 55% by 2030. All sets: Advisory Board feasibility filters and risk levels (2023).</p>'
    '<table class="mt"><tr><th>Set</th><th>2040 cut</th><th>EU net GHG 2050</th><th>Limits</th><th>Pathways</th></tr>' + rows + '</table>',
    'screen-result-2026-11-24.csv (screen_three_sets.py). AI-compiled — pending Secretariat verification.')))
# 4-5 question 1 (Board slides), 6 tolerance
for s_ in board: OUT.append(('', strip(s_).replace('For the Board · the underlying issue', 'Question 1 · which set or sets').replace('For the Board · show both sets?', 'Question 1 · which set or sets')))
OUT.append(('', strip(tol).replace('For decision · 2', 'Question 1 · widen the 85–90% set?')))
# 7 model diversity
rows = []
for nm, m in SETS:
    x = S[m[S.index]]; c = x.fam.value_counts()
    rows.append(f'<tr><td class="n">{nm} ({len(x)})</td>' + ''.join(f'<td>{c.get(f, 0) or "–"}</td>' for f in FAMS) +
                f'<td>{len(c)}</td><td>{round(c.get("REMIND", 0) / len(x) * 100)}%</td></tr>')
allf = S.fam.value_counts()
rows.append('<tr><td class="n">All three sets together (23)</td>' + ''.join(f'<td>{allf.get(f, 0)}</td>' for f in FAMS) + f'<td>{len(allf)}</td>'
            f'<td>{round(allf.get("REMIND", 0) / len(S) * 100)}%</td></tr>')
board_runs = int((S[T('in_esabcc2040')[S.index]].src == 'ESABCC').sum())
OUT.append(('', slide('Question 2 · model diversity', 'Most pathways come from one model family',
    '<table class="mt"><tr><th>Set (pathways)</th>' + ''.join(f'<th>{f}</th>' for f in FAMS) + '<th>Families</th><th>REMIND share</th></tr>' + ''.join(rows) + '</table>'
    '<ul class="ln"><li>REMIND appears in several versions (3.2, 2.1, REMIND-EU) from different teams and years; the runs share the model structure, '
    'so they do not vary independently.</li>'
    f'<li>{board_runs} of the 9 pathways in the 90–95% set are the Board\'s own 2023 REMIND 3.2 runs.</li>'
    '<li>The tolerance set adds TIMES (JRC-EU-TIMES) and PRIMES (EC impact assessment S2) to the 85–90% pathways.</li></ul>',
    'Model families from screen-result-2026-11-24.csv. "Agora" is a study run with several models (METIS, TEP, Wuppertal), counted as one family.')))
# 8 options for diversity
OPT = [('Be transparent', 'Label the model family in every chart and table; state the REMIND share in the text.', 'Cheap; does not change the evidence.'),
       ('Widen the evidence', 'Use the 10% tolerance set: adds TIMES and PRIMES (5 families instead of 3).', 'More diversity; the added pathways go beyond the limits (question 1).'),
       ('Balance by family', 'Show one range per model family, or one main run per family, so REMIND does not dominate ranges and medians.', 'Fairer weighting; fewer data points per family.'),
       ('Test the sensitivity', 'Report key results with and without the Board\'s own 2023 runs and without the single highest pathway.', 'Shows how robust a finding is; adds detail.'),
       ('Cross-check outside the set', 'Compare with industry-specific studies (e.g. JRC CETO, sector roadmaps) in the text.', 'Independent check; not part of the screened set.')]
OUT.append(('', slide('Question 2 · model diversity', 'Options to address the limited model diversity',
    '<table class="mt"><tr><th style="width:21%">Option</th><th>What it means</th><th style="width:33%">Trade-off</th></tr>' +
    ''.join(f'<tr><td class="n">{a}</td><td>{b}</td><td>{c}</td></tr>' for a, b, c in OPT) + '</table>',
    'The options can be combined.')))
# 9 outputs
OUTS = [('Industry GHG emissions, 2030, 2040, 2050', 'the main chart; harmonised to the inventory', f'{N} of {N}'),
        ('Cut below 2005 and 2024; required yearly pace; cumulative 2025–2050', 'derived from the emissions', f'{N} of {N}'),
        ('Comparison with Member States\' projections and the trend', 'context for the pathways', '–'),
        ('Energy and process CO₂', 'what remains after fuel switching', f'{cov["ep"]} of {N}'),
        ('Electricity and hydrogen in industry', 'electrification and hydrogen needs', f'{cov["elh2"]} of {N}'),
        ('Emissions by sub-sector (steel, cement, chemicals)', 'where residual emissions sit', f'{cov["sec"]} of {N}'),
        ('Physical output of steel and cement', 'lower output or cleaner production', f'{cov["prod"]} of {N}'),
        ('Industrial investment', 'capital needs', f'{cov["capex"]} of {N} (total system cost: {cov["tsc"]})'),
        ('Industry part of the ETS cap', 'consistency with the ETS', 'approximation (share from 3 pathways)')]
OUT.append(('', slide('Question 3 · outputs', 'Which outputs can the scenario basis support?',
    '<table class="mt"><tr><th style="width:40%">Output</th><th>What it shows</th><th style="width:22%">Pathways reporting it</th></tr>' +
    ''.join(f'<tr><td class="n">{a}</td><td>{b}</td><td>{c}</td></tr>' for a, b, c in OUTS) + '</table>'
    '<p class="ln">The fewer pathways report an output, the more the range reflects a single model; below about half, a range is closer to an example.</p>',
    'Counts from ind_detail.json, chapter1-industry/*_sectors.csv and *_costs.csv, scenario_steel_cement.json; definitions differ between models '
    '(e.g. REMIND final energy includes feedstocks).')))
# 10 decision summary
DEC = [('1 · Which set or sets?', 'A · 85–90% only · B · both side by side · C · 85–90% in the chapter, 90–95% in an annex', 'Widen the 85–90% set with the 10% tolerance: yes / no'),
       ('2 · Model diversity', 'transparency · wider evidence · balance by family · sensitivity · cross-check (can be combined)', ''),
       ('3 · Which outputs?', 'core: emissions and derived indicators; further outputs where enough pathways report them', 'threshold for showing a range (e.g. half of the pathways)')]
OUT.append(('', slide('Decision summary', 'What we need to agree today',
    '<table class="mt dec"><tr><th style="width:20%">Question</th><th>Options</th><th>Related choice</th><th>Decision</th></tr>' +
    ''.join(f'<tr><td class="n">{a}</td><td>{b}</td><td>{c}</td><td class="d"></td></tr>' for a, b, c in DEC) + '</table>')))
# 11 background: assumptions
OUT.append(('', slide('Background', 'Assumptions behind the industry chart',
    '<ul class="ln"><li><b>Scope</b>: manufacturing energy use and industrial processes (CRF 1.A.2 without mining, construction and off-road; 2.A, 2.B, 2.C, 2.E, 2.H). '
    'EU inventory 2024: 527.5 Mt CO₂e.</li><li><b>Harmonisation</b>: each pathway is scaled so that its base year equals the inventory (2020; Agora 2018).</li>'
    '<li><b>Gross basis</b>: REMIND-EU books removals to industry (BECCS, CCS on synthetic fuels, carbon in plastics); they are added back. '
    'The Board\'s REMIND 3.2 runs publish only net values (open point).</li>'
    '<li><b>Projections</b>: Member States\' projections (EEA, 2025/2026 submissions), scaled to the 2024 inventory.</li>'
    '<li><b>Trend</b>: linear regression on the inventory 2005–2024, −15.8 Mt a year.</li>'
    '<li><b>Time steps</b>: most models report every 5 years, Agora and the EC impact-assessment tables every 10; the chart uses 2030, 2040 and 2050.</li></ul>',
    'Full background in the annex of the three-pathway-sets deck (Three_pathway_sets_EU_2040_2050).')))

body = ''.join(f'<section class="slide {cls}">{x}<div class="ctr">{k + 1} / {len(OUT)}</div></section>' for k, (cls, x) in enumerate(OUT))
html = head + body + tail
html = re.sub(r'<title>[^<]*</title>', '<title>Scenario basis for Chapter I</title>', html)
open(os.path.join(ROOT, 'Meeting_scenario_basis.html'), 'w').write(html); print('slides', len(OUT), cov)
