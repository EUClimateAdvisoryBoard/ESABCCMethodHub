"""Industry dot figure for the one-pager, with more distinct set colours.

AI-compiled — pending Secretariat verification.

Reuses deck/fig_industry_v2.py unchanged (data, harmonisation, layout): the
script is executed up to its batch of draw() calls, the set colours are
replaced, and only the 'dsets' variant for the 85-90 % and 90-95 % sets is
drawn to onepager/fig_sets_dots.png. The deck figures keep their colours.
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
DECK = os.path.join(HERE, '..', 'deck')
src = open(os.path.join(DECK, 'fig_industry_v2.py'), encoding='utf-8').read()
cut = src.index("for m in ('lines', 'dots'): draw(m)")
g = {'__file__': os.path.join(DECK, 'fig_industry_v2.py'), '__name__': 'fig_industry_v2'}
exec(compile(src[:cut], 'fig_industry_v2.py', 'exec'), g)
# Set colours for the one-pager, from the ESABCC palette (tailwind.config.ts): primary blue #004B7F and
# teal #00928F. They differ clearly in lightness as well as hue, so they stay distinct for the common
# colour-vision deficiencies, and neither is close to the orange trend line or the grey WEM/WAM lines.
ONEPAGER_COL = {'ecl': '#004B7F', 'esabcc': '#00928F'}
g['SETS'] = [(k, ONEPAGER_COL.get(k, c), lab, sel) for k, c, lab, sel in g['SETS']]
g['draw']('dsets', rsets=('ecl', 'esabcc'), size=(6.3, 3.9), out=os.path.join(HERE, 'fig_sets_dots.png'))
# Economy-wide variant (EU net GHG emissions), the main figure of the one-pager since v7.
g['draw']('dsets', sk='total', rsets=('ecl', 'esabcc'), size=(6.3, 3.9), out=os.path.join(HERE, 'fig_sets_dots_total.png'))
print('written fig_sets_dots.png and fig_sets_dots_total.png')
