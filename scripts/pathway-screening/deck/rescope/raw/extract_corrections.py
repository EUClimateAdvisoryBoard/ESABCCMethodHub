"""Extra raw values for the correction pass after the fact-check of 8 Dec 2026 (findings F-1 to F-6 of
docs-internal/sectors-new-boundaries-factcheck-2026-12-08.md). Writes corrections_raw.json next to this script.
The earlier raw files are left untouched. Mt CO2 per year, EU27, as reported.
  REMIND-EU (Schreyer et al. 2024, 2025 .mif): gross and net industry energy CO2, gross transport CO2, land-use CO2,
      carbon stored in industry from synthetic fuels and from biomass (Carbon Management|Storage|Industry Energy|+|...).
  REMIND 2.1 (ECEMF csv, run 862): gross industry and supply CO2, Carbon Removal and Carbon Removal|Land Use.
  REMIND 3.2 (IIASA eu-climate-advisory-board, fresh pull of 8 Dec 2026 by the fact-check): Carbon Removal (total),
      Carbon Removal|Geological Storage, Carbon Sequestration|Direct Air Capture, Carbon Capture|Usage|Liquids.
Usage: python3 extract_corrections.py <scratchpad>   (the session scratchpad that holds the downloaded source files)
AI-compiled - pending Secretariat verification."""
import csv, glob, json, os, sys
S = sys.argv[1].rstrip('/') + '/'; HERE = os.path.dirname(os.path.abspath(__file__)); Y = ('2020', '2030', '2040', '2050'); out = {}
# REMIND-EU
files = [S + 'deck/raw_ct/schreyer2025/data/AllScenarioData.mif', glob.glob(S + 'deck/raw_ct/schreyer2024/**/ScenarioData.mif', recursive=True)[0]]
ids = {'07_NZ_CCS110_highImp': 1257, '07_NZ_CCS180': 1260, '07_NZ_CCS180_highImp': 1266, '07_NZ_CCS350': 1268, '07_NZ_CCS350_highImp': 1275,
       'Elec_imp_Ag280': 1321, 'H2_dom_Ag280': 1322, 'Synf_imp_Ag280': 1325}
V = {'Emi|CO2|Gross|Energy|Demand|+|Industry': 'ind_e_gross', 'Emi|CO2|Energy|Demand|+|Industry': 'ind_e', 'Emi|CO2|Gross|Energy|Demand|+|Transport': 'mobility_gross',
     'Emi|CO2|+|Land-Use Change': 'eco_raw', 'Carbon Management|Storage|Industry Energy|+|Synfuel': 'stor_synf', 'Carbon Management|Storage|Industry Energy|+|Biomass': 'stor_bio'}
for f in files:
    h = open(f).readline().rstrip(';\n').split(';')
    for line in open(f):
        p = line.rstrip('\n').split(';')
        if len(p) > 10 and p[1] in ids and p[2] == 'EU27' and p[3] in V:
            o = out.setdefault(str(ids[p[1]]), {y: {} for y in Y})
            for y in Y:
                v = p[h.index(y)]
                if v not in ('', 'N/A'): o[y][V[p[3]]] = float(v)
# REMIND 2.1
V21 = {'Gross Emissions|CO2|Energy|Demand|Industry': 'ind_e_gross', 'Emissions|CO2|Energy|Demand|Industry': 'ind_e', 'Gross Emissions|CO2|Energy|Supply': 'supply_gross',
       'Emissions|CO2|Energy|Supply': 'supply_net', 'Carbon Removal': 'cdr_tot', 'Carbon Removal|Land Use': 'cdr_land', 'Carbon Removal|Geological Storage': 'cdr_geo'}
out['862'] = {y: {} for y in Y}
for r in csv.DictReader(open(S + 'scen_prod/raw/ecemf_862_allvars_EU27.csv')):
    if r['region'] == 'EU27' and r['variable'] in V21 and r['year'] in Y: out['862'][r['year']][V21[r['variable']]] = float(r['value'])
# REMIND 3.2
SC = {'NZero_bioLim7p5_withICEPhOP': 767, 'def_bioLim7p5_300_withICEPhOP': 771, 'def_bioLim7p5_500_withICEPhOP': 772, 'flex_bioLim7p5_300_withICEPhOP': 775,
      'flex_bioLim7p5_500_withICEPhOP': 776, 'rigid_bioLim7p5_300_withICEPhOP': 779, 'rigid_bioLim7p5_500_withICEPhOP': 780}
V32 = {'Carbon Removal': 'cdr_tot', 'Carbon Removal|Geological Storage': 'cdr_geo', 'Carbon Sequestration|Direct Air Capture': 'dac', 'Carbon Capture|Usage|Liquids': 'ccu_liq'}
pull = glob.glob(S + 'factcheck_rescope/iiasa/*.csv')[0]
for r in csv.DictReader(open(pull)):
    if r['region'] == 'EU27' and r['variable'] in V32 and r['scenario'] in SC:
        o = out.setdefault(str(SC[r['scenario']]), {y: {} for y in Y})
        for y in Y:
            if r.get(y) not in (None, ''): o[y][V32[r['variable']]] = float(r[y])
out['_note'] = __doc__.strip()
json.dump(out, open(os.path.join(HERE, 'corrections_raw.json'), 'w'), indent=1)
for i in sorted(k for k in out if k[0] != '_'): print(i, {k: round(v, 3) for k, v in out[i]['2050'].items()})
