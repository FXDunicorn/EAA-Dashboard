"""Read Codometro results using verified source-cell identities. Never edit originals."""
from pathlib import Path
from collections import Counter
from datetime import datetime, timedelta
import json, re
from source_workbooks import read_sources, value, colnum, colname
from catalog_relations import canonical
normalized = lambda text: re.sub(r"[^a-z0-9]", "", text.lower())

ROOT = Path(__file__).resolve().parents[1]
workbook = Path.home() / 'Downloads/EAA_Analisi_Codometro.xlsx'
sheets = {s['name']: s for s in read_sources(ROOT, [workbook])}
catalog = json.loads((ROOT / 'src/data/catalog.json').read_text())
seed = json.loads((ROOT / 'src/data/analysis-seed.json').read_text())['analyses']['product']
refs = {r['id']: r for r in catalog['references']}
main = sheets['Prodotto - Codometro']
valid = {'Conforme', 'Non conforme', 'Non applicabile'}
issues, decisions, records = [], {}, []
app = lambda raw: {'sì':'Sì','si':'Sì','no':'No'}.get(raw.lower(), 'Da definire')

def source(sheet, cell, raw=''):
    return dict(file=workbook.name, sheet=sheet['name'], cell=cell, sha256=sheet['sha256'], originalOutcome=raw)

for old in seed['references']:
    ref = refs[old['referenceId']]
    if ref['kind'] != 'direct': continue
    sheet = sheets[ref['sourceSheet']]
    start = int(re.sub(r'\D', '', ref['sourceCell']))
    if canonical(value(sheet, f'C{start}', True)) != canonical(ref['code']) or normalized(value(sheet, f'D{start}', True)) not in [normalized(d) for d in ref['descriptionVariants']]:
        raise ValueError(f'Reference changed: {ref["id"]}')
    # The catalog can separate a heading and its first criterion while their
    # normative text is identical: use the initial applicability of that text.
    peers = [r for r in refs.values() if r['kind']=='direct' and r['scope']=='Prodotti' and r['sourceSheet']==ref['sourceSheet']
             and canonical(r['code'])==canonical(ref['code']) and normalized(r['description'])==normalized(ref['description'])]
    header = min(int(re.sub(r'\D','',r['sourceCell'])) for r in peers)
    raw = value(sheet, f'E{header}', True)
    state = app(raw)
    decisions[ref['id']] = dict(referenceId=ref['id'], applicability=state, note='', source=source(sheet, f'E{header}',raw))

# Matrix applicability follows the parent's source gate, as used by the workbook.
for old in seed['references']:
    ref = refs[old['referenceId']]
    if ref['kind'] != 'matrix': continue
    sheet = sheets[ref['sourceSheet']]
    code = canonical(ref['code'])
    parents = [d for rid,d in decisions.items() if canonical(refs[rid]['code'])==code]
    if ref['sourceSheet']=='ZB1':
        parents = [d for rid,d in decisions.items() if re.search(r'sezioneibi',canonical(refs[rid]['code']))]
    states = {d['applicability'] for d in parents}
    state = 'Sì' if 'Sì' in states else 'No' if states=={'No'} else 'Da definire'
    if state=='Da definire':
        column = re.match('[A-Z]+',ref['sourceCell'])[0]
        target = "COUNTIF('" + sheet['name'] + "'!$" + column + "$"
        for formula in sheets['Dashboard prodotto']['formulas'].values():
            if target not in formula: continue
            gates = re.findall(r"'Prodotto - Codometro'!\$E\$(\d+)",formula)
            if gates and len(set(gates))==1:
                raw = value(main,'E'+gates[0],True)
                if app(raw)!='Da definire': state=app(raw); break
    decisions[ref['id']] = dict(referenceId=ref['id'], applicability=state, note='', source=source(sheet,ref['sourceCell'],ref['code']))

for old in seed['checks']:
    sheet = sheets[old['source']['sheet']]
    cell = old['source']['cell']; row = re.sub(r'\D','',cell)
    direct = sheet['name'] in ['Prodotto - Codometro','FPC']
    label = value(sheet,('F' if direct else 'A')+row)
    match = re.match(r'^(UNI|WCAG)\s+(\d+(?:\.\d+)+)(?:\s|$)',label)
    if not match or match[1].lower()+'-'+match[2] != old['criterionId']:
        raise ValueError('Criterion changed: '+sheet['name']+'!'+cell)
    ref=refs[old['requirementId']]
    if direct:
        if canonical(value(sheet,'C'+row,True))!=canonical(ref['code']) or normalized(value(sheet,'D'+row,True))!=normalized(ref['description']):
            raise ValueError('Direct reference changed: '+cell)
    else:
        column=re.match('[A-Z]+',cell)[0]
        if canonical(value(sheet,column+'2',True))!=canonical(ref['code']) or value(sheet,column+'3',True)!=old['channel']:
            raise ValueError('Matrix header changed: '+cell)
    raw = value(sheet,cell)
    if raw in ['-','–']: continue
    if raw and raw not in valid: raise ValueError('Unsupported outcome: '+cell+' '+raw)
    adjacent=lambda n:value(sheet,colname(colnum(cell)+n)+row)
    note=value(sheet,'H'+row) if direct else adjacent(1)
    action=value(sheet,'J'+row) if direct else adjacent(2)
    owner=value(sheet,'K'+row) if direct else adjacent(3)
    due=value(sheet,'L'+row) if direct else adjacent(4)
    status=value(sheet,'M'+row) if direct else adjacent(5)
    if due:
        try: due=(datetime(1899,12,30)+timedelta(days=float(due))).date().isoformat()
        except ValueError: raise ValueError('Unsupported date: '+due)
    records.append(dict(criterionId=old['criterionId'],requirementId=ref['id'],channel=old['channel'],
                        technicalTable=None if direct else sheet['name'],outcome=raw or None,note=note,
                        evidence=value(sheet,'I'+row) or None if direct else None,
                        source={**source(sheet,cell,raw),'action':action,'owner':owner,'due':due},interventionStatus=status))
# FPC 4.2.4 is blank in both source versions and was absent from the old seed.
ref = next(r for r in refs.values() if r['scope']=='Prodotti' and r['sourceSheet']=='FPC' and r['code']=='Allegato 1, Sezione VII, d)')
assert value(sheets['FPC'],'F11').startswith('UNI 4.2.4') and not value(sheets['FPC'],'G11')
records.append(dict(criterionId='uni-4.2.4',requirementId=ref['id'],channel='FPC',technicalTable=None,outcome=None,note='',evidence=None,
                    source=source(sheets['FPC'],'G11'),interventionStatus=''))
# Audit every completed source cell independently of the seed mapping.
covered={(r['source']['sheet'],r['source']['cell']) for r in records}
for sheet in sheets.values():
    if sheet['name']=='Dashboard prodotto': continue
    for cell,raw in sheet['values'].items():
        if raw not in valid: continue
        if sheet['name'] in ['Prodotto - Codometro','FPC'] and not re.fullmatch(r'G\d+',cell): continue
        if (sheet['name'],cell) not in covered:
            label=value(sheet,'F'+re.sub(r'\D','',cell)) if sheet['name'].startswith('Prodotto') else ''
            if not re.match(r'^(UNI|WCAG)\s+\d',label) and sheet['name'].startswith('Prodotto'):
                issues.append(dict(kind='overall-control',source=source(sheet,cell,raw)));continue
            raise ValueError('Unmapped completed source cell: '+sheet['name']+'!'+cell)
identities=[(r['requirementId'],r['technicalTable'],r['channel'],r['criterionId']) for r in records]
assert len(identities)==len(set(identities))
result=dict(sourceFile=workbook.name,sha256=main['sha256'],references=list(decisions.values()),checks=records,issues=issues)
(ROOT/'src/data/codometro-results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print('Records',len(records),'References',len(decisions),'Issues',len(issues))
for table in [None,'ZB1','ZB2']:
    selected=[r for r in records if r['technicalTable']==table]
    print(table,len(selected),Counter(r['outcome'] or 'Da valutare' for r in selected))
print('Unresolved references',[(refs[k]['code'],k) for k,d in decisions.items() if d['applicability']=='Da definire'])
