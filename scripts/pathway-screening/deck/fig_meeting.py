"""Figures for the meeting deck (large fonts, for projection): model families per set, and the number of pathways
reporting each output. Counts from screen-result-2026-11-24.csv, ind_detail.json, chapter1-industry/*.csv and
scenario_steel_cement.json. AI-compiled - pending Secretariat verification."""
import json, os
import matplotlib.pyplot as plt, numpy as np, pandas as pd
H = os.path.dirname(os.path.abspath(__file__)); PS = os.path.dirname(H); os.chdir(H)
exec(open('segoe.py').read()); plt.rcParams.update({'font.family': ['Selawik', 'DejaVu Sans'], 'font.size': 13})
SCR = pd.read_csv(os.path.join(PS, 'screen-result-2026-11-24.csv')); T = lambda c: SCR[c].astype(str) == 'True'
S = SCR[T('in_ecl') | T('in_ecl_plus10') | T('in_esabcc2040')].copy(); IDS = set(S.ID.astype(int)); N = len(IDS)
fam = lambda m: ('REMIND' if str(m).startswith('REMIND') else 'POTEnCIA' if str(m).startswith('POTEnCIA') else 'PRIMES' if str(m).startswith('PRIMES')
                 else 'TIMES' if 'TIMES' in str(m) else 'Artelys Crystal Super Grid (Agora)' if str(m).startswith('Agora') else str(m))
S['fam'] = S.model.map(fam)
FAMS = [('REMIND', '#2f8ca3'), ('POTEnCIA', '#e7b33a'), ('PRIMES', '#d0473c'), ('TIMES', '#8a5fa0'), ('Artelys Crystal Super Grid (Agora)', '#5a9a3a')]
SETS = [('85–90% set', T('in_ecl')), ('90–95% set', T('in_esabcc2040')), ('Variant:\n10% tolerance', T('in_ecl_plus10'))]
f, ax = plt.subplots(figsize=(10, 3.6))
for k, (nm, m) in enumerate(SETS):
    c = S[m[S.index]].fam.value_counts(); left = 0
    for fn, col in FAMS:
        v = int(c.get(fn, 0))
        if v: ax.barh(k, v, left=left, color=col, height=0.62, alpha=0.45 if k == 2 else 1); ax.text(left + v / 2, k, str(v), ha='center', va='center', color='white', fontweight='bold'); left += v
    ax.text(left + 0.2, k, f'{round(100 * c.get("REMIND", 0) / left)}% REMIND', va='center', fontsize=12, color='#3b3b3b')
ax.set_yticks(range(3)); ax.set_yticklabels([s[0] for s in SETS]); ax.get_yticklabels()[2].set_color('#8a8a8a'); ax.axhline(1.55, color='#cccccc', lw=1, ls=(0, (3, 3))); ax.invert_yaxis(); ax.set_xlabel('Pathways'); ax.set_xlim(0, 17.5)
for s in ('top', 'right'): ax.spines[s].set_visible(False)
ax.legend(handles=[plt.Rectangle((0, 0), 1, 1, color=c) for _, c in FAMS], labels=['REMIND (PIK)', 'POTEnCIA (JRC)', 'PRIMES (E3M; EC IA)', 'JRC-EU-TIMES', 'Artelys Crystal Super Grid (Agora)'], ncol=3, frameon=False, loc='lower center',
          bbox_to_anchor=(0.45, -0.62), fontsize=12)
f.subplots_adjust(left=0.17, right=0.98, top=0.97, bottom=0.36); f.savefig('deck_v2/meet_families.png', dpi=300, facecolor='white'); plt.close(f)

IND = {r['id']: r for r in json.load(open('ind_detail.json'))}
SEC = pd.concat([pd.read_csv(os.path.join(PS, 'chapter1-industry', f'{n}_sectors.csv')) for n in ('remind', 'jrc', 'ecagora')]); SEC = SEC[SEC.value.notna()]
CO = pd.concat([pd.read_csv(os.path.join(PS, 'chapter1-industry', f'{n}_costs.csv')) for n in ('remind', 'jrc', 'ecagora')]); CO = CO[CO.value.notna()]
PROD = set(int(k) for k in json.load(open('scenario_steel_cement.json'))['pathways'])
OUTS = [('Industry emissions 2030–2050', N), ('Energy and process CO₂', len([i for i in IDS if IND.get(i, {}).get('co2p_2050') is not None])),
        ('Electricity and hydrogen use', len([i for i in IDS if IND.get(i, {}).get('el_2050') is not None])),
        ('Emissions by sub-sector', len(set(SEC.ID.astype(int)) & IDS)), ('Steel and cement output (tonnes)', len(PROD & IDS)),
        ('Industrial investment', len(set(CO[CO.component.str.startswith('capex')].ID.astype(int)) & IDS))]
f, ax = plt.subplots(figsize=(10, 3.9)); y = np.arange(len(OUTS))
ax.barh(y, [N] * len(OUTS), color='#eef3f4', height=0.62)
ax.barh(y, [v for _, v in OUTS], color=['#608c95' if v >= N / 2 else '#d0473c' for _, v in OUTS], height=0.62)
for k, (_, v) in enumerate(OUTS): ax.text(v + 0.3, k, f'{v} of {N}', va='center', fontsize=13, fontweight='bold', color='#2c2d2d')
ax.axvline(N / 2, color='#2c2d2d', lw=1, ls=(0, (4, 2))); ax.text(N / 2 + 0.2, -0.75, 'half of the pathways', fontsize=11, color='#2c2d2d')
ax.set_yticks(y); ax.set_yticklabels([o for o, _ in OUTS]); ax.invert_yaxis(); ax.set_xlim(0, N + 4); ax.set_xticks([])
for s in ('top', 'right', 'bottom'): ax.spines[s].set_visible(False)
f.subplots_adjust(left=0.31, right=0.98, top=0.9, bottom=0.03); f.savefig('deck_v2/meet_outputs.png', dpi=300, facecolor='white'); plt.close(f)
print('ok', OUTS)
