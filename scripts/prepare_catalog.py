"""Prepara soltanto il catalogo iniziale. Legge gli XLSX senza modificarli.

Nessun esito operativo viene importato. Nessuna libreria esterna richiesta.
Eseguire dalla radice con: npm run prepare:catalog
"""
import hashlib
import json
import re
import posixpath
import xml.etree.ElementTree as ET
from pathlib import Path
from zipfile import ZipFile
from catalog_relations import build_relations
from source_workbooks import read_sources
from table_links import resolve_table_links

ROOT = Path(__file__).resolve().parents[1]
NS = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
by_code = {}
source_files = []
component_ids = set()
sheet_records = []
for source in sorted((ROOT / 'references').glob('*.xlsx')):
    sha = hashlib.sha256(source.read_bytes()).hexdigest()
    source_files.append({'name': source.name, 'sha256': sha})
    with ZipFile(source) as archive:
        shared = [''.join(t.text or '' for t in s.findall('.//m:t', NS))
                  for s in ET.fromstring(archive.read('xl/sharedStrings.xml'))]
        wb = ET.fromstring(archive.read('xl/workbook.xml'))
        relationships = ET.fromstring(archive.read('xl/_rels/workbook.xml.rels'))
        rels = {r.get('Id'): r.get('Target') for r in relationships}
        for sheet in wb.findall('m:sheets/m:sheet', NS):
            name = sheet.get('name')
            primary = name.startswith(('Servizio -', 'Prodotto -')) or name == 'FPC'
            column = 'F' if primary else 'A'
            rel_id = sheet.get('{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id')
            target = rels[rel_id]
            path = target.lstrip('/') if target.startswith('/') else posixpath.normpath('xl/' + target)
            cells = ET.fromstring(archive.read(path)).findall('.//m:sheetData/m:row/m:c', NS)
            values = {}
            for cell in cells:
                value = cell.find('m:v', NS)
                if value is not None:
                    values[cell.get('r')] = shared[int(value.text)] if cell.get('t') == 's' else value.text or ''
            formulas = {cell.get('r'): cell.find('m:f', NS).text or '' for cell in cells if cell.find('m:f', NS) is not None}
            sheet_records.append({'file': source.name, 'name': name, 'sha256': sha, 'values': values, 'formulas': formulas})
            if name.startswith('Dashboard'):
                continue
            for cell in cells:
                address = cell.get('r', '')
                if not re.fullmatch(column + r'\d+', address):
                    continue
                value = cell.find('m:v', NS)
                if value is None:
                    continue
                raw = shared[int(value.text)] if cell.get('t') == 's' else value.text or ''
                # Solo codici dichiarati: nessuna interpretazione dei rimandi in prosa.
                match = re.match(r'^(WCAG|UNI)\s+(\d+(?:\.\d+)+)\s+(.+)', raw.strip(), re.S)
                if not match:
                    continue
                family, code, title = match.groups()
                key = family.lower() + '-' + code
                origin = {'file': source.name, 'sheet': name, 'cell': address,
                          'label': raw, 'sha256': sha}
                if key not in by_code:
                    by_code[key] = {'id': key, 'family': family, 'code': code,
                                    'title': title.strip().split('\n')[0].strip(),
                                    'originalLabel': raw, 'sourceFile': source.name,
                                    'sourceSha256': sha, 'sourceCell': address,
                                    'sourceSheet': name, 'edition': None,
                                    'validation': 'Da validare', 'sources': [], 'description': '', 'descriptions': []}
                by_code[key]['sources'].append(origin)
                row = re.sub(r'\D', '', address)
                description_column = 'N' if primary else 'B' if name in ('WCAG - Web', 'WCAG - App') else None
                if description_column:
                    description = values.get(description_column + row, '').strip()
                    evaluate = values.get('O' + row, '').strip() if primary else ''
                    if description:
                        entry = {'text': description, 'evaluate': evaluate, 'file': source.name,
                                 'sheet': name, 'cell': description_column + row}
                        if entry not in by_code[key]['descriptions']:
                            by_code[key]['descriptions'].append(entry)
                        if not by_code[key]['description']:
                            by_code[key]['description'] = description
                if 'Componenti' in source.name:
                    component_ids.add(key)

# Le colonne descrittive possono contenere varianti o errori editoriali.
# Per WCAG si privilegia la spiegazione esplicita del foglio WCAG; si conservano tutte le varianti.
for criterion in by_code.values():
    criterion['descriptions'].sort(key=lambda d: (not d['sheet'].startswith('WCAG -'), d['file'], d['sheet'], d['cell']))
    criterion['description'] = criterion['descriptions'][0]['text'] if criterion['descriptions'] else ''

# Raggruppamento di codici raw per consultazione; non prova equivalenza di edizioni.
criteria = sorted(by_code.values(), key=lambda c: (c['family'] != 'WCAG', tuple(map(int, c['code'].split('.')))))
assert len(criteria) == 258
assert len(component_ids) == 111
references, mappings = build_relations(sheet_records, by_code)
table_links = resolve_table_links(read_sources(ROOT), references, mappings, by_code)
result = {'tableLinks': table_links, 'sourceFiles': source_files, 'criterionCount': len(criteria),
          'wcagCount': sum(c['family'] == 'WCAG' for c in criteria),
          'uniCount': sum(c['family'] == 'UNI' for c in criteria),
          'componentChecklistCount': len(component_ids),
          'componentCriterionIds': sorted(component_ids), 'criteria': criteria,
          'references': references, 'mappings': mappings}
destination = ROOT / 'src' / 'data' / 'catalog.json'
destination.parent.mkdir(parents=True, exist_ok=True)
destination.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
print(f'Catalogo: {len(criteria)} codici distinti da {len(source_files)} fonti; checklist componenti: {len(component_ids)}. Originali invariati.')
print(f'Relazioni: {len(references)} riferimenti contestuali, {len(mappings)} associazioni documentali.')
