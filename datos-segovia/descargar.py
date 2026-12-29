import json,urllib.request,urllib.parse,time,os,csv,datetime
B='https://services-eu1.arcgis.com/yR4Gg2FUclmSQybl/arcgis/rest/services/'
out='/mnt/project-files/datos-segovia/';os.makedirs(out,exist_ok=True)
S={'gasto_turistico':'Gasto_reducido_Union','codigos_postales':'DistritosPostales','lugares_interes':'BTN_Segovia','rehabilitacion_energetica':'Urban3R_Segovia','arbolado':'Arbolado','poblacion_secciones':'SeccionCensal2023','catastro_edificios':'Catastro_2026','limite_municipal':'limite_segovia'}
def get(u,p):
    for i in range(4):
        try:
            j=json.load(urllib.request.urlopen(u+'?'+urllib.parse.urlencode(p),timeout=90))
            if 'error' in j: raise RuntimeError(j['error'])
            return j
        except Exception as e:
            if i==3: raise
            time.sleep(2**i)
man=[]
for n,s in S.items():
    L=B+s+'/FeatureServer/0'
    m=get(L,{'f':'json'}); oid=m['objectIdField']; exp=get(L+'/query',{'where':'1=1','returnCountOnly':'true','f':'json'})['count']
    ids=sorted(get(L+'/query',{'where':'1=1','returnIdsOnly':'true','f':'json'})['objectIds'])
    F=[];step=min(1000,m.get('maxRecordCount',1000))
    for i in range(0,len(ids),step):
        c=ids[i:i+step]
        F+=get(L+'/query',{'where':f'{oid}>={c[0]} AND {oid}<={c[-1]}','outFields':'*','outSR':4326,'f':'geojson'})['features']
    got={f['properties'][oid] for f in F}
    assert len(F)==exp==len(got),(n,len(F),exp,len(got))
    json.dump({'type':'FeatureCollection','features':F},open(out+n+'.geojson','w'),ensure_ascii=False,separators=(',',':'))
    man.append({'archivo':n+'.geojson','servicio':L,'registros':exp,'geometria':m['geometryType'],'descargado':datetime.date.today().isoformat(),'licencia':m.get('copyrightText') or 'no declarada','campos':[{'nombre':f['name'],'tipo':f['type'].replace('esriFieldType',''),'alias':f['alias']} for f in m['fields']]})
    print(n,exp,os.path.getsize(out+n+'.geojson'))
json.dump(man,open(out+'manifest.json','w'),ensure_ascii=False,indent=1)
