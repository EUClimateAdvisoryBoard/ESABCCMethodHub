"""REMIND-EU pathways on a gross basis for the industry figure (reviewer request, 2 Dec 2026).

REMIND-EU reports industry energy CO2 (Emi|CO2|Energy|Demand|+|Industry) NET of three removal terms that the model books
to industry: BECCS in industry, CCS on synthetic fuels used in industry, and carbon stored in plastics made from biomass or
synthetic feedstock. The gross variable (Emi|CO2|Gross|Energy|Demand|+|Industry) excludes them; fossil and process CCS stay
netted, as in the inventory. The EC impact assessment and Agora report industry gross with removals separately.
OPEN POINT: the ESABCC 2023 REMIND 3.2 runs (767-780) publish only the net variable Emissions|CO2|Energy|Demand|Industry,
with no gross variable and no industry BECCS split. Six of the seven are negative in 2050 as reported (-12 to -31 Mt; run
779 is +7 Mt), so they are probably also net of industry removals, but they cannot be corrected from the published data
and are left as reported (correction of 2 Dec 2026: an earlier note said they book BECCS to supply, based on run 779 only).

Method: the removals are added back onto the stored, already harmonised values, scaled by each run's own harmonisation
factor (inventory 2020 / model energy+process CO2 in 2020). The 2020 (base-year) value is unchanged.
  add_back(y) = (gross_energy(y) - net_energy(y)) * 607.5 / (net_energy(2020) + process(2020))
Raw values (Mt CO2, EU27) from:
  Schreyer et al. 2025, Zenodo 10.5281/zenodo.17132530, AllScenarioData.mif
  Schreyer et al. 2024, Zenodo 10.5281/zenodo.10853459, ScenarioData.mif
  Rodrigues et al. 2026, data/2025_12_16/data.rds (variables without the '+' notation)
AI-compiled - pending Secretariat verification."""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); INV2020 = 607.5
# id: scenario, {year: (net energy, gross energy)}, process 2020
RAW = {
 1257: ('07_NZ_CCS110_highImp', {2020: (548.0108, 550.1809), 2030: (298.4846, 314.5431), 2040: (25.5606, 63.9942), 2050: (-50.4099, 6.4010)}, 98.9816),
 1260: ('07_NZ_CCS180',         {2020: (548.0108, 550.1809), 2030: (298.4825, 314.1698), 2040: (-4.2809, 46.4237), 2050: (-49.8191, 9.6248)}, 98.9816),
 1266: ('07_NZ_CCS180_highImp', {2020: (548.0108, 550.1809), 2030: (297.9818, 313.8734), 2040: (35.9935, 77.4468), 2050: (-47.3674, 15.0959)}, 98.9816),
 1268: ('07_NZ_CCS350',         {2020: (548.0108, 550.1809), 2030: (302.9999, 318.6404), 2040: (12.2275, 59.2174), 2050: (-44.9831, 17.0520)}, 98.9816),
 1275: ('07_NZ_CCS350_highImp', {2020: (548.0108, 550.1809), 2030: (300.6358, 316.0144), 2040: (43.5873, 83.8823), 2050: (-44.5922, 23.9941)}, 98.9816),
 1321: ('Elec_imp_Ag280',       {2020: (625.6675, 625.6675), 2030: (465.6896, 465.6896), 2040: (43.3715, 98.6928), 2050: (-73.1403, 41.3143)}, 87.7017),
 1322: ('H2_dom_Ag280',         {2020: (625.6675, 625.6675), 2030: (498.1816, 498.1816), 2040: (107.0150, 139.4212), 2050: (-20.4270, 45.1256)}, 87.7017),
 1325: ('Synf_imp_Ag280',       {2020: (625.6675, 625.6675), 2030: (468.9187, 470.8575), 2040: (11.0023, 100.3050), 2050: (-68.0353, 26.0700)}, 87.7017),
 3162: ('14_Nzero_57_bio7p5',   {2020: (530.6, 532.9), 2030: (366.8, 372.1), 2040: (178.9, 197.8), 2050: (11.8, 63.6)}, 98.7),
}
OUT = {}
for i, (sc, v, p20) in RAW.items():
    f = INV2020 / (v[2020][0] + p20)
    OUT[str(i)] = {'scenario': sc, 'factor': round(f, 4), 'add_back': {str(y): round((v[y][1] - v[y][0]) * f, 2) for y in (2030, 2040, 2050)}}
json.dump({'_note': __doc__.strip(), 'rows': OUT}, open(os.path.join(H, 'remind_gross.json'), 'w'), indent=1)
for i, o in OUT.items(): print(i, o['scenario'], o['add_back'])
