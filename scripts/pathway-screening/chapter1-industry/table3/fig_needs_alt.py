"""Two alternative illustrations of the six industry needs (drafts):
A. wheel - industry at the centre, the six needs as segments around it, the circular-materials loop as the outer ring;
B. stack - the needs as layers that build on each other, from infrastructure (foundation) to demand (top).
Numbers as in fig_needs_valuechain.py (selected scenario pathways; CEFIC 2025 not verified). AI-compiled - pending Secretariat verification."""
import os, textwrap, numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Wedge, Circle, FancyBboxPatch, FancyArrowPatch, Polygon
plt.rcParams.update({'font.family': ['Inter', 'DejaVu Sans']})
H = os.path.dirname(os.path.abspath(__file__))
K, M, I, L, INK = '#608c95', '#7fa3ab', '#a9c4c9', '#e4edef', '#1f1f1f'
NEEDS = [('(1) Demand\nchanges', 'lower demand, material\nefficiency, better sorting', I, INK),
         ('(2) Modernised\nfacilities', 'EUR 35–45 bn/yr\nto 2040', K, 'white'),
         ('(3) Innovation\nand know-how', 'electric kilns, crackers,\nhigh-temp. heat,\nreskilling', M, 'white'),
         ('(4) Low-carbon\nelectricity', 'industry electricity\n+47–76% by 2040', K, 'white'),
         ('(5) Alternative\ninputs', 'H$_2$ 270–365 TWh (2040)\nplastic waste 3→29 Mt', M, 'white'),
         ('(6) Infra-\nstructure', 'grids, H$_2$ and CO$_2$\nnetworks, storage', I, INK)]

# ---- A. wheel
f, ax = plt.subplots(figsize=(6.3, 6.3)); ax.set_xlim(-1.32, 1.32); ax.set_ylim(-1.32, 1.32); ax.set_aspect('equal'); ax.axis('off')
r0, r1 = 0.36, 1.0; n = len(NEEDS); span = 360 / n
for k, (t, b, fc, tc) in enumerate(NEEDS):
    a0 = 90 - (k + 1) * span; a1 = 90 - k * span
    ax.add_patch(Wedge((0, 0), r1, a0 + 0.8, a1 - 0.8, width=r1 - r0, fc=fc, ec='white', lw=2))
    am = np.deg2rad((a0 + a1) / 2); rr = (r0 + r1) / 2 + 0.02
    ax.text(rr * np.cos(am), rr * np.sin(am) + 0.07, t, ha='center', va='center', fontsize=8.4, fontweight='bold', color=tc, linespacing=1.05)
    ax.text(rr * np.cos(am), rr * np.sin(am) - 0.13, b, ha='center', va='center', fontsize=6.3, color=tc, linespacing=1.15)
ax.add_patch(Circle((0, 0), r0 - 0.03, fc='white', ec=K, lw=1.6))
ax.text(0, 0.05, 'EU industry', ha='center', va='center', fontsize=10, fontweight='bold', color=INK)
ax.text(0, -0.09, 'deep emission cuts', ha='center', va='center', fontsize=7, color=INK)
# outer loop: secondary raw materials
th = np.linspace(np.deg2rad(80), np.deg2rad(-250), 200); R = 1.14
ax.plot(R * np.cos(th), R * np.sin(th), color=K, lw=1.4, ls=(0, (4, 2)))
ax.add_patch(FancyArrowPatch((R * np.cos(th[-6]), R * np.sin(th[-6])), (R * np.cos(th[-1]), R * np.sin(th[-1])), arrowstyle='-|>', mutation_scale=12, color=K, lw=1.4))
ax.text(0, 1.22, 'secondary raw materials loop back into production', ha='center', fontsize=7, style='italic', color=INK)
f.savefig(os.path.join(H, 'Fig_needs_wheel.png'), dpi=300, facecolor='white', bbox_inches='tight'); plt.close(f)

# ---- B. stack (layers that build on each other)
f, ax = plt.subplots(figsize=(6.3, 4.3)); ax.set_xlim(0, 100); ax.set_ylim(0, 77); ax.axis('off')
LAY = [(6, '(6) Infrastructure', 'grids, hydrogen and CO$_2$ networks, storage, collection systems', I, INK, 4, 96),
       (5, '(5) Alternatives to primary fossil inputs', 'hydrogen 270–365 TWh in 2040 · bioenergy −26% to +83% (pathways disagree) · plastic waste 3 → 29 Mt by 2050', M, 'white', 7, 93),
       (4, '(4) Low-carbon electricity', 'industry electricity use +47–76% by 2040, +56–86% by 2050 (vs 2024), excl. hydrogen production', K, 'white', 10, 90),
       (2, '(2) Modernised industrial facilities', 'retrofits and new plants · investment EUR 35–45 bn/yr to 2040, 24–28 bn/yr after', K, 'white', 13, 87),
       (3, '(3) Innovation and know-how', 'electric kilns and steam crackers, high-temperature electrification, methane pyrolysis · reskilling', M, 'white', 16, 84),
       (1, '(1) Demand changes', 'lower product demand · material efficiency and substitution · better collection and sorting', I, INK, 19, 81)]
h, g = 11.0, 1.4
for k, (_, t, b, fc, tc, x0, x1) in enumerate(LAY):
    y = 1 + k * (h + g)
    ax.add_patch(FancyBboxPatch((x0, y), x1 - x0, h, boxstyle='round,pad=0.2,rounding_size=1.0', fc=fc, ec='none'))
    ax.text(50, y + h - 2.4, t, ha='center', va='center', fontsize=8, fontweight='bold', color=tc)
    ax.text(50, y + 3.4, textwrap.fill(b, 72), ha='center', va='center', fontsize=6.0, color=tc, linespacing=1.15)
ax.annotate('', xy=(98.5, 70), xytext=(98.5, 2), arrowprops=dict(arrowstyle='-|>', color=INK, lw=1))
ax.text(99.5, 36, 'builds on', rotation=90, va='center', ha='left', fontsize=6.5, color=INK)
f.savefig(os.path.join(H, 'Fig_needs_stack.png'), dpi=300, facecolor='white', bbox_inches='tight'); print('ok')
