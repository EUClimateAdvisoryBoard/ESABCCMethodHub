"""Chemicals in REMIND-EU (Schreyer et al. 2025, 07_NZ_CCS180_highImp, EU27): how detailed the data are and how they
compare with the inventory and other models. Values as reported in AllScenarioData.mif (Zenodo 10.5281/zenodo.17132530);
inventory: Eurostat env_air_gge (CRF 1.A.2.c chemicals energy, 2.B chemical industry); other models: chapter1-industry/*_sectors.csv.
Writes deck_v2/chem_*.png and chem_values.json. AI-compiled - pending Secretariat verification."""
import json, os, sys
import matplotlib.pyplot as plt, numpy as np, pandas as pd
H = os.path.dirname(os.path.abspath(__file__)); PS = os.path.dirname(H); os.chdir(H)
exec(open('segoe.py').read()); plt.rcParams.update({'font.family': ['Selawik', 'DejaVu Sans'], 'font.size': 13})
MIF = sys.argv[1] if len(sys.argv) > 1 else '/tmp/claude-0/-home-user-ESABCCMethodHub/824746f2-f863-56aa-9a99-d0f80d74dff6/scratchpad/deck/raw_ct/schreyer2025/data/AllScenarioData.mif'
SC = '07_NZ_CCS180_highImp'; YRS = ['2020', '2030', '2040', '2045', '2050']
hdr = open(MIF).readline().rstrip(';\n').split(';'); V = {}
for line in open(MIF):
    p = line.rstrip('\n').split(';')
    if len(p) > 10 and p[1] == SC and p[2] == 'EU27' and ('Chemicals' in p[3] or 'Plastics' in p[3]):
        V[p[3]] = {y: float(p[hdr.index(y)]) for y in YRS if p[hdr.index(y)] not in ('', 'N/A')}
g = lambda k: np.array([V[k][y] for y in YRS])
E = 'Emi|CO2|Energy|Demand|Industry|Chemicals|'
fossil = sum(g(E + f'{c}|+|Fossil') for c in ('Gases', 'Liquids', 'Solids'))
bio = sum(g(E + f'{c}|+|Biomass') for c in ('Gases', 'Liquids', 'Solids'))
syn = sum(g(E + f'{c}|+|Synfuel') for c in ('Gases', 'Liquids'))
proc = g('Emi|CO2|Industrial Processes|+|Chemicals'); net_e = g('Emi|CO2|Energy|Demand|Industry|++|Chemicals')
plast = g('Emi|CO2|CDR|Materials|+|Plastics')
assert np.allclose(fossil + bio + syn, net_e, atol=0.1), 'energy split does not add up'
INV = json.load(open('decomp_data/emis_eurostat.json')); inv20 = INV['CRF1A2C']['2020'] + INV['CRF2B']['2020']; inv24 = INV['CRF1A2C']['2024'] + INV['CRF2B']['2024']
x = np.arange(len(YRS)); C = {'fossil': '#5b6770', 'proc': '#a8b3ba', 'bio': '#5a9a3a', 'syn': '#2f8ca3', 'plast': '#b98cc0'}

# chart 1: emissions by origin
f, ax = plt.subplots(figsize=(5.6, 6.6))
ax.bar(x, fossil, color=C['fossil'], width=0.6, label='Fossil fuels and feedstocks (energy CO₂)')
ax.bar(x, proc, bottom=fossil, color=C['proc'], width=0.6, label='Process CO₂')
ax.bar(x, bio, color=C['bio'], width=0.6, label='Credit: biomass with CCS')
ax.bar(x, syn, bottom=bio, color=C['syn'], width=0.6, label='Credit: CCS on synthetic (air/biogenic) carbon')
ax.plot(x, net_e + proc, 'o-', color='#2c2d2d', lw=1.6, ms=4, label='Chemicals total as reported (energy + process)', zorder=5)
ax.scatter([0], [inv20], marker='D', s=46, color='#f26119', zorder=6, label=f'EU inventory 2020 (1.A.2.c + 2.B): {inv20:.0f} Mt')
ax.axhline(0, color='#2c2d2d', lw=0.7); ax.set_xticks(x); ax.set_xticklabels(YRS); ax.set_ylabel('Mt CO₂')
for s in ('top', 'right'): ax.spines[s].set_visible(False)
ax.grid(axis='y', color='#ececec'); ax.set_axisbelow(True)
f.legend(loc='lower center', ncol=1, frameon=False, fontsize=11.5, bbox_to_anchor=(0.5, 0)); f.subplots_adjust(left=0.16, right=0.98, top=0.97, bottom=0.35)
f.savefig('deck_v2/chem_emissions.png', dpi=300, facecolor='white'); plt.close(f)

# chart 2: final energy incl. feedstocks by carrier and origin
F = 'FE|Industry|Chemicals|'
parts = [('Electricity', g(F + '+|Electricity'), '#e7b33a'), ('Fossil gas', g(F + 'Gases|+|Fossil'), '#8a959c'), ('Fossil liquids', g(F + 'Liquids|+|Fossil'), '#5b6770'),
         ('Fossil solids', g(F + 'Solids|+|Fossil'), '#3b444a'), ('Biomass (gas, liquid, solid)', sum(g(F + f'{c}|+|Biomass') for c in ('Gases', 'Liquids', 'Solids')), '#5a9a3a'),
         ('Hydrogen-based (incl. synthetic liquids)', g(F + '+|Hydrogen') + g(F + 'Liquids|+|Hydrogen') + g(F + 'Gases|+|Hydrogen'), '#2f8ca3')]
f, ax = plt.subplots(figsize=(5.6, 6.6)); b = np.zeros(len(YRS))
for nm, v, c in parts: ax.bar(x, v, bottom=b, color=c, width=0.6, label=nm); b += v
ax.plot(x, g('FE|w/o Non-energy Use|Industry|Chemicals'), 's--', color='#2c2d2d', lw=1.1, ms=4, label='of which energy use (rest = feedstocks)')
ax.set_xticks(x); ax.set_xticklabels(YRS); ax.set_ylabel('EJ per year')
for s in ('top', 'right'): ax.spines[s].set_visible(False)
ax.grid(axis='y', color='#ececec'); ax.set_axisbelow(True)
f.legend(loc='lower center', ncol=1, frameon=False, fontsize=11.5, bbox_to_anchor=(0.5, 0)); f.subplots_adjust(left=0.16, right=0.98, top=0.97, bottom=0.35)
f.savefig('deck_v2/chem_energy.png', dpi=300, facecolor='white'); plt.close(f)

# chart 3: chemicals in 2020 and 2050 across the pathways that report the sector (as reported)
SEC = pd.concat([pd.read_csv(os.path.join(PS, 'chapter1-industry', f'{n}_sectors.csv')) for n in ('remind', 'jrc', 'ecagora')])
SEC = SEC[(SEC.component == 'chemicals') & SEC.value.notna()]
NM = {718: 'POTEnCIA · CETO 2025', 2400: 'POTEnCIA · CETO 2024', 2421: 'PRIMES · EC IA S2', 3162: 'REMIND-EU · Rodrigues 2026', 1257: 'REMIND-EU · CCS110_highImp',
      1266: 'REMIND-EU · CCS180_highImp', 1275: 'REMIND-EU · CCS350_highImp', 1321: 'REMIND-EU · Elec_imp', 1322: 'REMIND-EU · H2_dom', 1325: 'REMIND-EU · Synf_imp'}
rows = []
for i, gg in SEC.groupby('ID'):
    d = {str(r.year): float(r.value) for r in gg.itertuples()}; rows.append((NM.get(int(i), str(i)), d.get('2020'), d.get('2050')))
rows.sort(key=lambda r: r[2])
f, ax = plt.subplots(figsize=(5.6, 6.6)); yy = np.arange(len(rows))
for k, (n, a, b2) in enumerate(rows):
    c = '#2f8ca3' if n.startswith('REMIND') else '#d0473c' if 'PRIMES' in n else '#e7b33a'
    if a is not None: ax.plot([a, b2], [k, k], color=c, lw=1, alpha=0.5); ax.scatter(a, k, s=22, facecolor='white', edgecolor=c, lw=1.2, zorder=3)
    ax.scatter(b2, k, s=26, color=c, zorder=4)
ax.axvline(inv20, color='#f26119', lw=1.2, ls=(0, (4, 2))); ax.text(inv20 + 4, 0.35, f'inventory 2020 (1.A.2.c + 2.B): {inv20:.0f}', color='#f26119', fontsize=10, va='center')
ax.axvline(0, color='#2c2d2d', lw=0.7); ax.set_yticks(yy); ax.set_yticklabels([r[0] for r in rows], fontsize=10.5)
ax.set_xlabel('Chemicals, Mt CO₂ (open: 2020, filled: 2050; as reported)')
for s in ('top', 'right'): ax.spines[s].set_visible(False)
ax.grid(axis='x', color='#ececec'); ax.set_axisbelow(True); f.subplots_adjust(left=0.32, right=0.98, top=0.97, bottom=0.15)
f.savefig('deck_v2/chem_models.png', dpi=300, facecolor='white'); plt.close(f)

OUT = dict(years=YRS, fossil=fossil.round(1).tolist(), process=proc.round(1).tolist(), bio=bio.round(1).tolist(), synfuel=syn.round(1).tolist(),
           total=(net_e + proc).round(1).tolist(), plastics_cdr=plast.round(1).tolist(), inventory_2020=round(inv20, 1), inventory_2024=round(inv24, 1),
           fe_total=g('FE|Industry|+++|Chemicals').round(2).tolist(), fe_energy=g('FE|w/o Non-energy Use|Industry|Chemicals').round(2).tolist(),
           h2_based=(parts[5][1]).round(2).tolist(), fossil_liquids=g(F + 'Liquids|+|Fossil').round(2).tolist(),
           models=[(n, a, b2) for n, a, b2 in rows])
json.dump(OUT, open('chem_values.json', 'w'), indent=1); print(json.dumps({k: OUT[k] for k in ('total', 'fossil', 'bio', 'synfuel', 'process', 'inventory_2020', 'h2_based', 'fossil_liquids', 'fe_total', 'fe_energy')}))
