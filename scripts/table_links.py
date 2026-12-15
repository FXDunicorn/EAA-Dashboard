"""Resolve explicit ZB pointers; keep catalog rows separate from recorded outcomes."""
import re
from catalog_relations import canonical, normalized, criterion_id
from source_workbooks import value


def resolve_table_links(sheets, references, mappings, known):
    links = []
    for sheet in sheets:
        if not sheet['name'].startswith(('Servizio -', 'Prodotto -')):
            continue
        for address, label in sheet['values'].items():
            if not re.fullmatch(r'F\d+', address) or not (match := re.search(r'ZB\s*([1245])', label, re.I)):
                continue
            row = address[1:]
            code, detail = value(sheet, 'C'+row, True), value(sheet, 'D'+row, True)
            parents = [r for r in references if r['kind'] == 'direct' and r['sourceFile'] == sheet['file'] and r['sourceSheet'] == sheet['name'] and canonical(r['code']) == canonical(code)]
            exact = [r for r in parents if any(normalized(d) == normalized(detail) for d in r['descriptionVariants'])]
            if len(exact) == 1:
                parents = exact
            if len(parents) != 1:
                continue
            parent = parents[0]
            table = 'ZB'+match[1]
            candidates = [s for s in sheets if re.fullmatch(r'(?:Tab\. )?'+table, s['name'])]
            local = [s for s in candidates if s['file'] == sheet['file']]
            candidates = local or candidates
            if len(candidates) != 1:
                continue  # Do not choose between ambiguous source tables.
            target = candidates[0]
            chapter = '10' if 'documento' in label.lower() else '11' if 'software' in label.lower() else '9' if 'web' in label.lower() else None
            eligible = {m['criterionId'] for m in mappings if m['kind'] == 'matrix' and m['sourceFile'] == target['file'] and m['sourceSheet'] == target['name'] and m['included'] and (chapter is None or m['context'].startswith('Criteri '+chapter+' '))}
            criteria = []
            for cell, text in target['values'].items():
                cid = criterion_id(text, known) if re.fullmatch(r'A\d+', cell) else None
                if cid and (chapter is None or cid in eligible):
                    criteria.append({'criterionId': cid, 'cell': cell})
            if not criteria:
                continue
            links.append({'referenceId': parent['id'], 'label': label, 'table': table, 'chapter': chapter,
                          'linkFile': sheet['file'], 'linkSheet': sheet['name'], 'linkCell': address,
                          'file': target['file'], 'sheet': target['name'], 'sha256': target['sha256'],
                          'externalWorkbook': target['file'] != sheet['file'], 'criteria': criteria})
            if label in parent['unresolvedLinks']:
                parent['unresolvedLinks'].remove(label)
    return links
