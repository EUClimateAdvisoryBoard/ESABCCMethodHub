# REMIND-EU components for the re-scoped sector deck: gross/net supply, removals by type, waste; plus sector values for validation.
import json, glob, sys
R='/tmp/claude-0/-home-user-ESABCCMethodHub/824746f2-f863-56aa-9a99-d0f80d74dff6/scratchpad/deck/raw_ct/'
files={'2025':R+'schreyer2025/data/AllScenarioData.mif','2024':glob.glob(R+'schreyer2024/**/ScenarioData.mif',recursive=True)[0]}
ids={'07_NZ_CCS110_highImp':1257,'07_NZ_CCS180':1260,'07_NZ_CCS180_highImp':1266,'07_NZ_CCS350':1268,'07_NZ_CCS350_highImp':1275,'Elec_imp_Ag280':1321,'H2_dom_Ag280':1322,'Synf_imp_Ag280':1325}
V={'Emi|CO2|Energy|+|Supply':'supply_net','Emi|CO2|Gross|Energy|+|Supply':'supply_gross','Emi|CO2|CDR|BECCS':'beccs','Emi|CO2|CDR|BECCS|Pe2Se':'beccs_sup','Emi|CO2|CDR|BECCS|Industry':'beccs_ind',
   'Emi|CO2|CDR|DACCS':'daccs','Emi|CO2|CDR|Industry CCS|Synthetic Fuels':'synfuel','Emi|CO2|CDR|Materials|+|Plastics':'plastics','Emi|GHG|+++|Waste':'waste',
   'Emi|CO2|Energy|Demand|+|Buildings':'buildings','Emi|CO2|Energy|Demand|+|Transport':'mobility','Emi|CH4|+|Agriculture':'ch4_agri','Emi|N2O|+|Agriculture':'n2o_agri',
   'Emi|CO2|Land-Use Change|LULUCF national accounting':'eco','Emi|CO2|+|Land-Use Change':'eco_raw','Emi|CO2|CDR|EW':'ew'}
out={}
for k,f in files.items():
    h=open(f).readline().rstrip(';\n').split(';')
    for line in open(f):
        p=line.rstrip('\n').split(';')
        if len(p)>10 and p[1] in ids and p[2]=='EU27' and p[3] in V:
            o=out.setdefault(str(ids[p[1]]),{str(y):{} for y in (2020,2030,2040,2050)}); 
            for y in (2020,2030,2040,2050):
                v=p[h.index(str(y))]
                if v not in ('','N/A'): o[str(y)][V[p[3]]]=float(v)
            o['_unit_'+V[p[3]]]=p[4]
json.dump(out,open('remind_eu_raw.json','w'),indent=1)
for i,o in out.items():
    y='2050'; print(i,{k:round(v,1) for k,v in o[y].items()})
print({k:v for k,v in out['1266'].items() if k.startswith('_unit')})
