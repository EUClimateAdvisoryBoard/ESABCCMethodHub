"""Investment in mitigation technologies that the chemicals pathway relies on, REMIND-EU (Schreyer et al. 2025,
07_NZ_CCS180_highImp, EU27), as reported (Energy Investments|*, billion US$2005 per year). These are economy-wide
supply-side investments, not investment by the chemicals sector; REMIND reports no industry-plant investment.
AI-compiled - pending Secretariat verification."""
import os, sys
import matplotlib.pyplot as plt, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); os.chdir(H)
exec(open('segoe.py').read()); plt.rcParams.update({'font.family': ['Selawik', 'DejaVu Sans'], 'font.size': 13})
MIF = sys.argv[1] if len(sys.argv) > 1 else '/tmp/claude-0/-home-user-ESABCCMethodHub/824746f2-f863-56aa-9a99-d0f80d74dff6/scratchpad/deck/raw_ct/schreyer2025/data/AllScenarioData.mif'
YRS = ['2020', '2030', '2040', '2045', '2050']; hdr = open(MIF).readline().rstrip(';\n').split(';'); V = {}
for line in open(MIF):
    p = line.rstrip('\n').split(';')
    if len(p) > 10 and p[1] == '07_NZ_CCS180_highImp' and p[2] == 'EU27' and p[3].startswith('Energy Investments|'):
        V[p[3]] = np.array([float(p[hdr.index(y)]) for y in YRS])
P = [('Electrolysers', 'Energy Investments|Hydrogen|+|Electrolysis', '#2f8ca3'), ('Hydrogen transport and distribution', 'Energy Investments|Hydrogen|+|Transmission and Distribution', '#8fc3d1'),
     ('Synthetic (hydrogen-based) liquids', 'Energy Investments|Liquids|+|Hydrogen', '#3f6670'), ('Bio-based liquids', 'Energy Investments|Liquids|+|Bio', '#5a9a3a'),
     ('CO₂ transport and storage', 'Energy Investments|CO2 Trans&Stor', '#8a5fa0'), ('Direct air capture', 'Energy Investments|DAC', '#d0473c')]
f, ax = plt.subplots(figsize=(5.6, 6.6)); x = np.arange(len(YRS)); b = np.zeros(len(YRS))
for nm, k, c in P: ax.bar(x, V[k], bottom=b, color=c, width=0.6, label=nm); b += V[k]
for i, v in enumerate(b): ax.text(i, v + 0.6, f'{v:.0f}', ha='center', fontsize=12, fontweight='bold')
ax.set_xticks(x); ax.set_xticklabels(YRS); ax.set_ylabel('billion US$2005 per year')
for s in ('top', 'right'): ax.spines[s].set_visible(False)
ax.grid(axis='y', color='#ececec'); ax.set_axisbelow(True)
f.legend(loc='lower center', ncol=1, frameon=False, fontsize=11.5, bbox_to_anchor=(0.5, 0)); f.subplots_adjust(left=0.16, right=0.98, top=0.97, bottom=0.35)
f.savefig('deck_v2/chem_invest.png', dpi=300, facecolor='white'); plt.close(f)
print({nm: V[k].round(1).tolist() for nm, k, _ in P}, b.round(1).tolist())
