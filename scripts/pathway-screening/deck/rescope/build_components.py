"""Components for the re-scoped sector deck, per pathway and year (2020, 2030, 2040, 2050), Mt CO2(e) as reported:
supply_net, beccs_sup, beccs_ind, daccs, synfuel (CCS on synthetic fuels), plastics (carbon stored in plastics), waste (GHG).
Removal terms are stored as positive magnitudes. Reads raw/*.json (extracts from the source files) and writes components.json.

How each term is obtained (D = reported directly, X = derived from reported variables):
  REMIND-EU, Schreyer et al. 2025 (AllScenarioData.mif) and Rodrigues et al. 2026 (data.rds):
      beccs_ind D (Emi|CO2|CDR|BECCS|Industry); beccs_sup D (…|BECCS|Pe2Se; Rodrigues: X = BECCS − BECCS|Industry);
      daccs D; synfuel D (Emi|CO2|CDR|Industry CCS|Synthetic Fuels); plastics D (Emi|CO2|CDR|Materials|Plastics);
      supply_net D (Rodrigues: X = Electricity w/ couple prod + Non-electric; that identity holds exactly in the Schreyer file).
  REMIND-EU, Schreyer et al. 2024 (ScenarioData.mif): beccs_sup X = gross − net energy supply CO2; beccs_ind X = BECCS − beccs_sup;
      plastics not reported.
  REMIND 3.2, Advisory Board 2023 (IIASA eu-climate-advisory-board): beccs_sup D (Carbon Capture|Storage|Biomass, supply side);
      beccs_ind X = Carbon Sequestration|CCS|Biomass − Carbon Capture|Storage|Biomass (the reported totals of the two variable
      families agree, and the residual 'Carbon Capture|Storage|Other' equals the biogenic + fossil differences exactly);
      daccs D (Carbon Sequestration|Direct Air Capture); synfuel, plastics not reported.
  REMIND 2.1, ECEMF (run 862): the file reports gross emissions, so nothing is derived from an assumption:
      beccs_sup D (Carbon Capture|Storage|Biomass = gross − net energy supply CO2, asserted below);
      beccs_ind X = −Carbon Removal|Geological Storage − DACCS − beccs_sup (in this file geological storage INCLUDES DACCS);
      daccs D (Carbon Capture|Storage|Direct Air Capture).
Correction pass of 8 Dec 2026 (fact-check findings F-1 to F-4, docs-internal/sectors-new-boundaries-factcheck-2026-12-08.md),
from raw/corrections_raw.json:
  ind_addback  gross − net industry energy CO2 as reported (REMIND-EU, Rodrigues, REMIND 2.1); not available for REMIND 3.2.
  not_counted  ind_addback − beccs_ind − synfuel: carbon the model stores in industry and that the gross basis therefore adds
               back, but that is not shown as a removal (plastics; in run 1321 stored synthetic-fuel carbon the model does not
               count as removal; in 3162 a CCU accounting term; in 862 a removal term the file does not name).
  other_cdr    REMIND 3.2 and 2.1: the database's own removal total (excluding land use) minus geological storage and DACCS.
               Not named by the database, not shown as a removal in the deck, disclosed in the backup.
  mobility, eco (runs 1321, 1322, 1325): gross transport CO2 and land-use CO2 as reported; 1322 and 1325 were missing from
               ../sector_dump.json although the Schreyer et al. 2024 file reports them (F-1).
AI-compiled - pending Secretariat verification."""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); R = lambda f: json.load(open(os.path.join(H, 'raw', f)))
Y = ('2020', '2030', '2040', '2050'); OUT = {}
W1 = R('waste_v1.json'); CR = R('corrections_raw.json')
for i, o in R('remind_eu_raw.json').items():
    OUT[i] = {}
    for y in Y:
        d = o[y]
        if 'beccs_sup' in d: bs, bi = -d['beccs_sup'], -d['beccs_ind']; how = 'reported'
        else: bs = d['supply_gross'] - d['supply_net']; bi = -d['beccs'] - bs; how = 'derived'
        OUT[i][y] = dict(supply_net=d['supply_net'], beccs_sup=bs, beccs_ind=bi, daccs=-d.get('daccs', 0.0), synfuel=-d.get('synfuel', 0.0),
                         plastics=(-d['plastics'] if 'plastics' in d else None), waste=d['waste'])
        if 'mobility_gross' in CR[i][y] and how == 'derived': OUT[i][y].update(mobility=CR[i][y]['mobility_gross'], eco=CR[i][y]['eco_raw'])
        OUT[i][y]['ind_addback'] = CR[i][y]['ind_e_gross'] - CR[i][y]['ind_e']
    OUT[i]['_basis'] = f'REMIND-EU, BECCS split {how}'
for i, o in R('remind32_raw.json').items():
    OUT[i] = {y: dict(supply_net=o[y]['supply_net'], beccs_sup=o[y].get('cap_bio', 0.0), beccs_ind=o[y].get('seq_bio', 0.0) - o[y].get('cap_bio', 0.0),
                      daccs=o[y].get('dac', 0.0), synfuel=None, plastics=None, waste=W1[i][y]['waste']) for y in Y}
    for y in Y: OUT[i][y]['other_cdr'] = -CR[i][y].get('cdr_tot', 0.0) - o[y].get('seq_bio', 0.0) - o[y].get('dac', 0.0)
    OUT[i]['_basis'] = 'REMIND 3.2, industry BECCS derived'
    for y in Y: assert abs(o[y].get('cdr_geo', 0.0) + o[y].get('seq_bio', 0.0)) < 0.05, (i, y)   # Carbon Removal|Geological Storage = −Carbon Sequestration|CCS|Biomass
for i, o in R('remind21_raw.json').items():
    c = CR[i]
    OUT[i] = {y: dict(supply_net=o[y]['supply_net'], beccs_sup=o[y].get('cap_bio', 0.0), beccs_ind=-o[y].get('cdr_geo', 0.0) - o[y].get('dac', 0.0) - o[y].get('cap_bio', 0.0),
                      daccs=o[y].get('dac', 0.0), synfuel=None, plastics=None, waste=W1[i][y]['waste'],
                      ind_addback=c[y]['ind_e_gross'] - c[y]['ind_e'], other_cdr=-(c[y]['cdr_tot'] - c[y]['cdr_land'] - c[y]['cdr_geo'])) for y in Y}
    OUT[i]['_basis'] = 'REMIND 2.1, reported (gross variables)'
    for y in Y: assert abs(c[y]['supply_gross'] - c[y]['supply_net'] - o[y].get('cap_bio', 0.0)) < 0.01, (i, y)     # supply BECCS = gross − net supply
for i, o in R('rodrigues_raw.json').items():
    OUT[i] = {y: dict(supply_net=o[y]['supply_net'], beccs_sup=-o[y]['beccs'] + o[y]['beccs_ind'], beccs_ind=-o[y]['beccs_ind'], daccs=-o[y]['daccs'],
                      synfuel=-o[y]['synfuel'], plastics=-o[y]['plastics'], waste=o[y]['waste'],
                      buildings=o[y]['buildings'], mobility=o[y]['mobility'], agri=o[y]['ch4_agri'] * 28 + o[y]['n2o_agri'] * 265 / 1000, eco=o[y]['eco']) for y in Y}
    for y in Y: OUT[i][y]['ind_addback'] = o[y]['ind_e_gross'] - o[y]['ind_e']
    OUT[i]['_basis'] = 'REMIND-EU (Rodrigues 2026), supply BECCS derived'
for i, o in OUT.items():
    for y in Y:
        assert o[y]['beccs_sup'] >= -0.05 and o[y]['beccs_ind'] >= -0.05, (i, y, o[y])
        if 'ind_addback' in o[y]: o[y]['not_counted'] = o[y]['ind_addback'] - o[y]['beccs_ind'] - (o[y]['synfuel'] or 0.0)
OUT['_note'] = __doc__.strip()
json.dump(OUT, open(os.path.join(H, 'components.json'), 'w'), indent=1)
for i, o in OUT.items():
    if i[0] != '_': print(i, o['_basis'], {k: round(v, 1) for k, v in o['2050'].items() if v is not None and k in ('supply_net', 'beccs_sup', 'beccs_ind', 'daccs', 'synfuel', 'plastics', 'waste', 'ind_addback', 'not_counted', 'other_cdr', 'mobility', 'eco')})
