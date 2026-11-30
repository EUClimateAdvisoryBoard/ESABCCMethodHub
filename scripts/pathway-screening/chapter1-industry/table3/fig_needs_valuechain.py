"""Draft illustration of the six industry needs as a value chain: inputs -> industrial facilities -> products and demand ->
end of life, looping back as secondary raw materials; innovation above, infrastructure below. Numbers from the
selected scenario pathways (chapter1-industry/*.csv) and the chapter draft (CEFIC 2025, not verified here).
AI-compiled - pending Secretariat verification."""
import os
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
plt.rcParams.update({'font.family': ['Inter', 'DejaVu Sans']})
H = os.path.dirname(os.path.abspath(__file__))
K, I, L, INK = '#608c95', '#a9c4c9', '#e4edef', '#1f1f1f'
f, ax = plt.subplots(figsize=(6.3, 4.1)); ax.set_xlim(0, 100); ax.set_ylim(0, 66); ax.axis('off')
def box(x, y, w, h, title, body, fc, tc=INK, fs=6.4):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle='round,pad=0.4,rounding_size=1.2', fc=fc, ec='none'))
    ax.text(x + w / 2, y + h - 2.2, title, ha='center', va='top', fontsize=7.4, fontweight='bold', color=tc)
    ax.text(x + w / 2, y + h - 7.2, body, ha='center', va='top', fontsize=fs, color=tc, linespacing=1.25)
def arrow(x0, y0, x1, y1, **k):
    ax.add_patch(FancyArrowPatch((x0, y0), (x1, y1), arrowstyle='-|>', mutation_scale=9, lw=1.2, color=INK, **k))
# inputs (left column)
box(1, 35, 27, 20, '(4) Low-carbon electricity', 'Industry electricity use\n+47–76% by 2040\n+56–86% by 2050 (vs 2024)\nexcl. electricity for H2', K, 'white')
box(1, 9, 27, 24, '(5) Alternatives to\nprimary fossil inputs', '\nHydrogen in industry\n270–365 TWh in 2040\nBioenergy in industry: −26% to +83%\nby 2040 (pathways disagree)\nPlastic waste for recycling\n3 → 29 Mt by 2050 (CEFIC)', K, 'white', fs=6.0)
# facilities (centre)
box(36, 22, 27, 28, '(2) Modernised industrial\nfacilities', '\nRetrofits and new plants\nInvestment EUR 35–45 bn/yr\nto 2040, 24–28 bn/yr after', K, 'white')
# demand (right)
box(71, 22, 28, 28, '(1) Demand changes', 'Lower product demand\nMaterial efficiency and\nsubstitution\nBetter collection and sorting\nat end of life', I)
# innovation (top, spanning facilities)
box(30, 54, 39, 11, '(3) Innovation and know-how', 'Electric kilns and crackers, high-temperature\nelectrification, methane pyrolysis; reskilling', L, fs=5.9)
# infrastructure (bottom band)
box(1, 0.5, 98, 6.5, '(6) Infrastructure: grids, hydrogen and CO2 networks, storage, collection systems', '', L)
arrow(28.6, 45, 35.4, 40); arrow(28.6, 21, 35.4, 30); arrow(63.6, 36, 70.4, 36)
ax.text(67, 37.5, 'products', fontsize=6, ha='center', va='bottom', color=INK)
ax.add_patch(FancyArrowPatch((85, 21.4), (20, 9.2), connectionstyle='arc3,rad=-0.25', arrowstyle='-|>', mutation_scale=9, lw=1.1, color=INK, ls=(0, (3, 2))))
ax.text(54, 16.2, 'secondary raw materials (scrap, plastics, batteries)', fontsize=5.9, ha='center', color=INK, style='italic')
f.subplots_adjust(left=0.01, right=0.99, top=0.99, bottom=0.01)
f.savefig(os.path.join(H, 'Fig_needs_valuechain.png'), dpi=300, facecolor='white'); print('ok')
