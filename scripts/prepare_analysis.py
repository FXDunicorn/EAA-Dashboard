"""Prepare local analysis data from original source cells. Does not modify XLSX files."""
from pathlib import Path
from collections import Counter
import json,re
from datetime import datetime,timedelta
from source_workbooks import read_sources,value,colname,colnum
from catalog_relations import canonical,normalized
ROOT=Path(__file__).resolve().parents[1]
cat=json.loads((ROOT/'src/data/catalog.json').read_text())
known={c['id'] for c in cat['criteria']}; sheets=read_sources(ROOT); refs=cat['references'];issues=[]
analyses={k:{'checks':[],'references':{}} for k in ['service','Web','iOS','Android','product','identification','signature','security','payments']}
valid={'conforme':'Conforme','non conforme':'Non conforme','non applicabile':'Non applicabile'}
def outcome(raw):
    return valid.get(raw.strip().lower())
def applicability(raw):
    return 'Sì' if raw.lower() in ['sì','si'] else 'No' if raw.lower()=='no' else 'Da definire'
def criterion(raw):
    m=re.match(r'^(WCAG|UNI)\s+(\d+(?:\.\d+)+)\s+',raw.strip());key=m[1].lower()+'-'+m[2] if m else None
    return key if key in known else None
def source(s,cell,raw):return {'file':s['file'],'sheet':s['name'],'cell':cell,'sha256':s['sha256'],'originalOutcome':raw}
def direct_ref(s,row):
    code=value(s,'C'+str(row),True);detail=value(s,'D'+str(row),True);title=value(s,'B'+str(row),True)
    candidates=[r for r in refs if r['sourceFile']==s['file'] and r['sourceSheet']==s['name'] and r['kind']=='direct' and canonical(r['code'])==canonical(code)]
    exact=[r for r in candidates if any(normalized(x)==normalized(detail) for x in r['descriptionVariants'])]
    if len(exact)==1:return exact[0]
    titled=[r for r in candidates if normalized(r['title'])==normalized(title)]
    if len(titled)==1:return titled[0]
    if len(candidates)==1:return candidates[0]
    return None
def decision(key,r,app='Da definire',note='',src=None,raw=''):
    existing=analyses[key]['references'].get(r['id'])
    if existing is None:
        analyses[key]['references'][r['id']]={'referenceId':r['id'],'applicability':app,'note':note,'source':src,'outcome':outcome(raw),'originalOutcome':raw}
    else:
        if existing['applicability']=='Da definire' and app!='Da definire':existing['applicability']=app
        if raw and not existing['originalOutcome']:existing.update(outcome=outcome(raw),originalOutcome=raw,note=note,source=src)
def add(key,s,cell,cid,r,context,note='',evidence='',app='Da definire',raw=None):
    raw=value(s,cell) if raw is None else raw
    if raw in ['-','–']:return
    if raw and raw.lower() not in valid and raw.lower()!='non verificabile':issues.append({'source':source(s,cell,raw),'reason':'Esito sconosciuto'})
    src=source(s,cell,raw)
    row=re.sub(r'\D','',cell)
    primary=s['name'].startswith(('Servizio -','Prodotto -')) or s['name']=='FPC'
    action_col='J' if primary else 'E' if 'Componenti' in s['file'] else colname(colnum(cell)+2)
    owner_col='K' if primary else 'F' if 'Componenti' in s['file'] else colname(colnum(cell)+3)
    due_col='L' if primary else 'G' if 'Componenti' in s['file'] else colname(colnum(cell)+4)
    src['action']=value(s,action_col+row);src['owner']=value(s,owner_col+row)
    due=value(s,due_col+row)
    try:src['due']=(datetime(1899,12,30)+timedelta(days=float(due))).date().isoformat() if due else ''
    except ValueError:src['due']=''
    analyses[key]['checks'].append({'criterionId':cid,'channel':context,'requirementId':r['id'],'referenceIds':[r['id']],'applicability':app,'outcome':outcome(raw),'note':note,'evidence':evidence or None,'attachments':[],'source':src})
# Explicit decisions and observations from the main sheets and FPC.
for s in sheets:
    if not (s['name'].startswith(('Servizio -','Prodotto -')) or s['name']=='FPC'):continue
    key='product' if 'Prodotto_' in s['file'] else 'service'
    rows=sorted({int(re.sub(r'\D','',a)) for a in s['values']})
    for row in rows:
        r=direct_ref(s,row)
        if r is None:continue
        app=applicability(value(s,'E'+str(row),True));raw=value(s,'G'+str(row));label=value(s,'F'+str(row));cid=criterion(label)
        decision(key,r,app)
        if cid:add(key,s,'G'+str(row),cid,r,'Servizio' if key=='service' else 'Prodotto',value(s,'H'+str(row)),value(s,'I'+str(row)),app)
        elif raw:decision(key,r,app,value(s,'H'+str(row)),source(s,'G'+str(row),raw),raw)
# The digital tests are independent and gated by III c) in the source dashboard.
service_ref=next(r for r in refs if r['sourceSheet']=='Servizio - Conto di Pagamento' and r['code']=='Allegato 1, Sezione III, c)')
service_app=analyses['service']['references'][service_ref['id']]['applicability']
for s in sheets:
    if s['name'] not in ['WCAG - Web','WCAG - App']:continue
    contexts=[('Web','C','D')] if s['name']=='WCAG - Web' else [('iOS','C','D'),('Android','I','J')]
    for key,col,note_col in contexts:
        decision(key,service_ref,service_app)
        for address,label in s['values'].items():
            if re.fullmatch(r'A\d+',address) and (cid:=criterion(label)):
                row=re.sub(r'\D','',address);add(key,s,col+row,cid,service_ref,key,value(s,note_col+row),app=service_app)
# Matrix cells: import once per physical test cell, never once per expanded cross-reference.
for s in sheets:
    if not re.fullmatch(r'(?:Tab\. )?ZB[1245]',s['name']):continue
    key='product' if 'Prodotto_' in s['file'] else 'service'
    mappings=[m for m in cat['mappings'] if m['kind']=='matrix' and m['sourceFile']==s['file'] and m['sourceSheet']==s['name']]
    seen=set()
    for m in mappings:
        cell=m['sourceCell']
        if cell in seen:continue
        seen.add(cell);raw=value(s,cell)
        if raw in ['-','–']:continue
        r=next(r for r in refs if r['id']==m['referenceId'])
        parents=[d for id,d in analyses[key]['references'].items() if canonical(next(r for r in refs if r['id']==id)['code'])==canonical(r['code'])]
        states=[d['applicability'] for d in parents]
        # ZB1 is explicitly a common block: active when any parent information point is active.
        if s['name']=='ZB1':states=[d['applicability'] for id,d in analyses[key]['references'].items() if re.search(r'sezioneibi',canonical(next(r for r in refs if r['id']==id)['code']))]
        app='Sì' if 'Sì' in states else 'No' if states and all(x=='No' for x in states) else 'Da definire'
        # A bare COUNTIF (without an IF gate) is always counted by the source dashboard.
        # Service ZB4 III d) is such an unconditional block; retain that proven source behavior.
        dashboards=[d for d in sheets if d['file']==s['file'] and d['name'].startswith('Dashboard')]
        if app=='Da definire':
            column=re.match('[A-Z]+',cell)[0]
            target="COUNTIF('"+s['name']+"'!$"+column+"$"
            formulas=[f for d in dashboards for f in d['formulas'].values() if target in f]
            for f in formulas:
                # Isolated per-reference formula: one explicit parent gate and this exact result column.
                gates=re.findall(r"'(?:Prodotto - Codometro|Servizio - Conto di Pagamento)'!\$E\$(\d+)",f)
                if gates and len(set(gates))==1:
                    parent=next(d for d in sheets if d['file']==s['file'] and d['name'].startswith(('Prodotto -','Servizio -')))
                    gate_app=applicability(value(parent,'E'+gates[0],True))
                    if gate_app!='Da definire':app=gate_app;break
            if app=='Da definire' and s['name']=='Tab. ZB4' and column=='CO' and any('),'+target in f for f in formulas):app='Sì'
        decision(key,r,app)
        row=re.sub(r'\D','',cell);note=value(s,colname(colnum(cell)+1)+row)
        add(key,s,cell,m['criterionId'],r,m['context'],note,app=app)
# Four component sheets contain no completed outcomes; preserve their empty decisions.
category={'Metodi di identificazione':'identification','Firme elettroniche':'signature','Sicurezza':'security','Servizi di pagamento':'payments'}
for s in sheets:
    if 'Componenti' not in s['file'] or s['name'] not in category:continue
    key=category[s['name']];r=next(r for r in refs if r['scope']=='Componenti' and r['sourceSheet']==s['name'])
    decision(key,r)
    for address,label in s['values'].items():
        if re.fullmatch(r'A\d+',address) and (cid:=criterion(label)):
            row=re.sub(r'\D','',address);add(key,s,'B'+row,cid,r,'Componente',value(s,'C'+row),value(s,'D'+row))
for key,a in analyses.items():
    a['references']=list(a['references'].values())
    # Use source decision for every occurrence of a criterion under this reference.
    states={d['referenceId']:d['applicability'] for d in a['references']}
    for c in a['checks']:c['applicability']=states[c['requirementId']]
    a['counts']=dict(Counter(c['source']['originalOutcome'] or 'Vuoto' for c in a['checks']))
    print(key,len(a['checks']),a['counts'])
result={'analyses':analyses,'issues':issues,'sourceFiles':cat['sourceFiles']}
(ROOT/'src/data/analysis-seed.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print('Originali invariati. Issue:',len(issues))
