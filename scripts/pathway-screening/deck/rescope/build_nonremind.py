"""Sector series of the non-REMIND pathways in the two sets, for the re-scoped sector deck. Reads raw/sectors_nonremind.csv
(960 rows; every value copied from one source cell with its locator, nothing summed or rescaled there) and the screening
result, and writes nonremind.json: per pathway the raw series per sector (Mt, as published), the base year used for the
harmonisation, the removal components and the set flags. Sums of published rows are formed here and are listed below.

What is included, and why the rest is not (see also the notes in the csv):
  EC 2040 impact assessment S2 (2421), S3 (2422), LIFE (2423) - PRIMES-GAINS-GLOBIOM, base year 2015:
      supply_gross = Fig 6 'Power & DH' + 'Other Energy' (net) + BECCS (Fig 2) + DACCS (Table 5); equals Fig 5 'En. Supply' in
                     2040 and 2050. No removals are printed for 2015 (taken as zero).
      industry     = Fig 36 industry energy CO2 + Fig 53 process CO2 (CO2 only: the ratio to the GHG inventory in 2015 assumes the
                     non-CO2 of industry falls in step);   waste = Fig 12 'Waste treatment' (non-CO2)
      buildings    = Fig 36 residential + services (without agriculture energy);   agri_energy = agriculture combustion (Fig 36)
      mobility     = Table 6 'Transport' (domestic); S2 2050 = sum of the seven domestic modes of Fig 76 (Table 6 prints no S2 value)
      agri         = Fig 12 'Agriculture' (non-CO2);   eco = Fig 95 net removals (all LULUCF GHG)
      eco is harmonised at 2020, like the other pathways, with the 2020 value of Fig 5 (the only 2020 LULUCF value the source
                     prints; Fig 95 has none). Reason: the inventory's land sink was revised strongly between 2015 and 2020, and an
                     offset set in 2015 (-39.5 Mt) would make the sink 31.5 Mt larger than one set in 2020 (-8.0 Mt). Fig 5 and
                     Fig 95 differ by 17 Mt in 2015, so the 2020 anchor carries about that much uncertainty.
      removals     = BECCS in power generation (Fig 2) + DACCS stored underground (Fig 2). Fig 2 has no industry BECCS category.
                     Not counted: DACCS in materials and biogenic carbon in materials (both Fig 2).
  POTEnCIA, CETO 2024 (2400), base year 2020, kt converted to Mt:
      supply_gross = 'Energy sector' + fugitive emissions (gross of BECCS);   buildings = 'Residential, Services'
      mobility     = road + rail + domestic aviation + coastal shipping and inland waterways + pipeline transport
      eco          = LULUCF row;   removals = BECCS and DACCS stored underground (power generation, industry, direct air capture).
      Not included: industry on the new boundary and agrifood (no waste and no agriculture non-CO2 published).
  POTEnCIA 4.2, CETO 2025 (718), base year 2020:
      buildings, mobility; eco = land use and land-use change without biochar; removals = geological storage of biogenic CO2
      (not split by sector) and of direct air capture. Biochar (23 Mt in 2050) is not counted.
      Not included: supply and industry (the net rows credit more biogenic capture than is stored, and the gross supply variable
      is internally inconsistent), agrifood (no non-CO2 variables).
  JRC-EU-TIMES, POLIZERO CLI (1327), base year 2020: buildings, mobility, eco. The report could not be obtained, so the
      boundaries of these rows are NOT verified. Not included: supply (net of BECCS, BECCS not published), industry (no waste
      row), agrifood (the agriculture row is an exogenous assumption), removals (DACCS only).
  Agora 2023 (2000), base year 2018: eco only (Table 3). The sector rows are GHG, buildings include agriculture energy,
      transport, agriculture and waste exist only as one combined row.
Set flags come from ../../screen-result-2026-11-24.csv. S3 is not in the 90-95% set; it passes only with the same 10%
tolerance (capture 452 Mt against 425 Mt) and is shown flagged in that group, as in the main industry figure.
AI-compiled - pending Secretariat verification."""
import csv, json, os
H = os.path.dirname(os.path.abspath(__file__)); Y = ('2030', '2040', '2050')
V = {}
for r in csv.DictReader(open(os.path.join(H, 'raw', 'sectors_nonremind.csv'))):
    if r['value'] != '': V[(r['ID'], r['sector'], r['year'])] = float(r['value'])
SCR = {r['ID']: r for r in csv.DictReader(open(os.path.join(H, '..', '..', 'screen-result-2026-11-24.csv')))}
def ser(i, keys, b, scale=1.0, years=None):
    """Sum of published rows `keys` for the base year and 2030-2050; None where any part is missing."""
    out = {}
    for y in (str(b),) + Y:
        p = [V.get((i, k, y)) for k in keys]
        out[y] = None if any(x is None for x in p) else sum(p) * scale
    return out
OUT = {}
def add(i, name, b, raw, rem, cover, caveat, flag2=False):
    s = SCR[i]; t = lambda k: s[k] == 'True'
    OUT[i] = dict(name=name, model=s['model'], scenario=s['scenario'], base=b, g1=t('in_ecl_plus10'), flag=t('in_ecl_plus10') and not t('in_ecl'),
                  g2=t('in_esabcc2040') or flag2, flag2=flag2, raw=raw, removals=rem, cover=cover, caveat=caveat)
# EC 2040 impact assessment
for i, nm in (('2421', 'S2'), ('2422', 'S3'), ('2423', 'LIFE')):
    b = 2015; z = lambda k, y: V.get((i, k, y), 0.0)
    net = ser(i, ['supply.part.power_and_dh_net', 'supply.part.other_energy_net'], b)
    raw = dict(supply_gross={y: net[y] - z('beccs', y) - z('daccs', y) for y in net},
               industry=ser(i, ['industry.part.energy', 'industry.part.process'], b), waste=ser(i, ['waste'], b),
               buildings=ser(i, ['buildings.part.residential', 'buildings.part.services'], b), mobility=ser(i, ['mobility'], b),
               agri=ser(i, ['agri'], b), agri_energy=ser(i, ['buildings.memo.agriculture_energy'], b), eco=ser(i, ['eco'], b))
    if raw['mobility']['2050'] is None:      # S2: Table 6 prints no 2050 value; sum of the seven domestic modes of Fig 76
        raw['mobility']['2050'] = sum(V[(i, 'mobility.part.fig76_' + m, '2050')] for m in ('domestic_aviation', 'domestic_navigation', 'heavy_goods_vehicles', 'other_road_transport', 'passenger_cars', 'rail', 'vans'))
    raw['eco_anchor'] = {'2020': V[(i, 'eco.alt.fig5_lulucf', '2020')]}
    rem = {y: dict(beccs_sup=-z('beccs', y), daccs=-z('daccs.part.underground', y), not_counted=-z('daccs.part.in_materials', y) - z('beccs.memo.biogenic_in_materials', y)) for y in Y}
    add(i, f'PRIMES · EC impact assessment {nm}', b, raw, rem, 'all seven', 'Base year 2015; ecosystems anchored in 2020 (Fig 5). Industry: energy and process CO₂ only, scaled to the GHG inventory. 2030 values mix two projections of the source (Fig 6 and Fig 36).', flag2=(i == '2422'))
# POTEnCIA, CETO 2024 (kt)
i, b, k = '2400', 2020, 1e-3
raw = dict(supply_gross=ser(i, ['supply', 'supply.add.fugitive'], b, k), buildings=ser(i, ['buildings'], b, k), eco=ser(i, ['eco'], b, k),
           mobility=ser(i, ['mobility.part.' + m for m in ('road', 'rail', 'domestic_aviation', 'coastal_shipping_inland_waterways', 'pipeline_transport')], b, k))
rem = {y: dict(beccs_sup=-V[(i, 'beccs.of_which.power_generation_stored_underground', y)] * k, beccs_ind=-V[(i, 'beccs.of_which.industry_stored_underground', y)] * k,
               daccs=-V[(i, 'daccs.of_which.stored_underground', y)] * k,
               not_counted=-(V[(i, 'beccs.part.power_generation', y)] + V[(i, 'beccs.part.industry', y)] + V[(i, 'daccs', y)]) * k
                           + (V[(i, 'beccs.of_which.power_generation_stored_underground', y)] + V[(i, 'beccs.of_which.industry_stored_underground', y)] + V[(i, 'daccs.of_which.stored_underground', y)]) * k) for y in Y}
add(i, 'POTEnCIA · CETO 2024', b, raw, rem, 'supply, built environment, mobility, ecosystems, removals', 'No waste and no agriculture non-CO₂ published, so no industry or agrifood on the new boundary. Supply includes coke ovens and blast furnaces.')
# POTEnCIA 4.2, CETO 2025
i, b = '718', 2020
raw = dict(buildings=ser(i, ['buildings'], b), mobility=ser(i, ['mobility'], b), eco=ser(i, ['eco.alt.land_use_and_land_use_change'], b))
rem = {y: dict(beccs_unsplit=V[(i, 'beccs', y)], daccs=V[(i, 'daccs', y)], not_counted=V[(i, 'eco.memo.biochar', y)]) for y in Y}
add(i, 'POTEnCIA 4.2 · CETO 2025', b, raw, rem, 'built environment, mobility, ecosystems, removals', 'Supply and industry cannot be put on a gross basis consistently; no non-CO₂ variables. Biochar is not counted.')
# JRC-EU-TIMES, POLIZERO CLI
i, b = '1327', 2020
raw = dict(buildings=ser(i, ['buildings'], b), mobility=ser(i, ['mobility'], b), eco=ser(i, ['eco'], b))
add(i, 'JRC-EU-TIMES · POLIZERO CLI', b, raw, {}, 'built environment, mobility, ecosystems', 'Boundaries of the rows not verified (report not obtainable). Supply is net of BECCS and BECCS is not published.')
# Agora 2023
i, b = '2000', 2018
add(i, 'Agora · EU Gas Exit Pathway', b, dict(eco=ser(i, ['eco'], b)), {}, 'ecosystems', 'Base year 2018. Sector rows are GHG; transport, agriculture and waste are one combined row.')
OUT['_note'] = __doc__.strip()
for o in OUT.values():
    if isinstance(o, dict):
        for c in o['removals'].values():
            for kk in c: c[kk] = c[kk] + 0.0 if abs(c[kk]) > 1e-9 else 0.0
json.dump(OUT, open(os.path.join(H, 'nonremind.json'), 'w'), indent=1, ensure_ascii=False)
for i, o in OUT.items():
    if i[0] == '_': continue
    print(i, o['name'], 'base', o['base'], 'g1', o['g1'], 'flag', o['flag'], 'g2', o['g2'], 'flag2', o['flag2'])
    for kk, s in o['raw'].items(): print('    ', kk.ljust(13), {y: (None if v is None else round(v, 1)) for y, v in s.items()})
    for y, c in o['removals'].items(): print('     rem', y, {a: round(v, 1) for a, v in c.items()})
