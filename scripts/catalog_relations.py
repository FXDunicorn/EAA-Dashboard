"""Relazioni documentali: non deduce equivalenze o conformità dagli esiti."""
import hashlib
import re


def normalized(value):
    return ' '.join(value.split())


def canonical(value):
    return re.sub(r'[^a-z0-9]', '', value.lower())


def column_number(address):
    number = 0
    for letter in re.match(r'[A-Z]+', address).group():
        number = number * 26 + ord(letter) - 64
    return number


def column_name(number):
    out = ''
    while number:
        number, remainder = divmod(number - 1, 26)
        out = chr(65 + remainder) + out
    return out


def criterion_id(value, known):
    match = re.match(r'^(WCAG|UNI)\s+(\d+(?:\.\d+)+)\s+', value.strip())
    key = match[1].lower() + '-' + match[2] if match else None
    return key if key in known else None


def build_relations(sheets, known):
    references, mappings, pending_links = {}, [], []

    def reference(sheet, code, detail, title, kind, cell):
        discriminator = normalized(detail)
        if kind == 'direct':
            compact = canonical(code)
            if compact.startswith('allegato4'):
                point = re.match(r'^\s*(\d+)\.', detail)
                discriminator = point[1] if point else normalized(detail)
            elif 'sezioneiqi' not in compact:
                # Varianti del testo dello stesso punto non creano nuovi requisiti.
                # I sottopunti q)(i), invece, conservano la descrizione come discriminatore.
                discriminator = normalized(title)
        key = '|'.join([sheet['file'], sheet['name'], canonical(code), discriminator])
        identity = 'ref-' + hashlib.sha256(key.encode()).hexdigest()[:16]
        if identity not in references:
            references[identity] = {'id': identity, 'code': normalized(code),
                                    'title': normalized(title) or normalized(code),
                                    'description': detail.strip(), 'kind': kind,
                                    'scope': 'Componenti' if 'Componenti' in sheet['file'] else 'Prodotti' if 'Prodotto_' in sheet['file'] else 'Servizi',
                                    'sourceFile': sheet['file'], 'sourceSheet': sheet['name'],
                                    'sourceCell': cell, 'sourceSha256': sheet['sha256'],
                                    'validation': 'Edizione da validare', 'unresolvedLinks': [],
                                    'codeVariants': [], 'descriptionVariants': []}
        if code.strip() not in references[identity]['codeVariants']:
            references[identity]['codeVariants'].append(code.strip())
        if detail.strip() and detail.strip() not in references[identity]['descriptionVariants']:
            references[identity]['descriptionVariants'].append(detail.strip())
        return identity

    def mapping(sheet, ref_id, criterion, address, kind, context='', included=True, via=None):
        mappings.append({'referenceId': ref_id, 'criterionId': criterion, 'kind': kind,
                         'context': context, 'included': included, 'viaReferenceId': via,
                         'sourceFile': sheet['file'], 'sourceSheet': sheet['name'],
                         'sourceCell': address})

    for sheet in sheets:
        name, values = sheet['name'], sheet['values']
        if name.startswith('Dashboard'):
            continue
        primary = name.startswith(('Servizio -', 'Prodotto -')) or name == 'FPC'
        if primary:
            rows = sorted({int(re.sub(r'\D', '', a)) for a in values})
            for row in rows:
                code, detail = values.get(f'C{row}', ''), values.get(f'D{row}', '')
                if not code.strip().startswith('Allegato'):
                    continue
                ref_id = reference(sheet, code, detail, values.get(f'B{row}', ''), 'direct', f'C{row}')
                label = values.get(f'F{row}', '')
                criterion = criterion_id(label, known)
                if criterion:
                    mapping(sheet, ref_id, criterion, f'F{row}', 'direct')
                elif re.search(r'ZB\s*[1245]', label, re.I):
                    pending_links.append((sheet, ref_id, label, f'F{row}'))
        elif re.fullmatch(r'(?:Tab\. )?ZB[1245]', name):
            headers = sorted([(column_number(a), v) for a, v in values.items()
                              if re.fullmatch(r'[A-Z]+2', a) and v.strip().startswith('Allegato')])
            status_row = 5 if name == 'Tab. ZB4' else 4
            blocks = [(column_number(a), v) for a, v in values.items()
                      if re.fullmatch(r'[A-Z]+3', a) and v.startswith('Criteri ')]
            for col, context in sorted(blocks):
                parent_col, code = next(((c, v) for c, v in reversed(headers) if c <= col), (None, None))
                if code is None:
                    continue
                ref_id = reference(sheet, code, '', name, 'matrix', column_name(parent_col) + '2')
                for address, value in values.items():
                    if not re.fullmatch(r'A\d+', address) or int(address[1:]) <= status_row:
                        continue
                    criterion = criterion_id(value, known)
                    if criterion:
                        result_address = column_name(col) + address[1:]
                        # Il trattino descrive esclusivamente la selezione del collegamento.
                        included = values.get(result_address, '').strip() not in ('-', '–')
                        mapping(sheet, ref_id, criterion, result_address, 'matrix', context, included)
        elif 'Componenti' in sheet['file']:
            ref_id = reference(sheet, values.get('B1', ''), '', values.get('B2', name), 'checklist', 'B1')
            for address, value in values.items():
                if re.fullmatch(r'A\d+', address) and (criterion := criterion_id(value, known)):
                    mapping(sheet, ref_id, criterion, address, 'checklist', values.get('B2', name))

    # Espansione solo di rimandi espliciti a una matrice compatibile.
    matrix_items = list(mappings)
    for parent in list(references.values()):
        if parent['kind'] != 'direct':
            continue
        targets = [r for r in references.values() if r['kind'] == 'matrix'
                   and r['sourceFile'] == parent['sourceFile']
                   and canonical(r['code']) == canonical(parent['code'])]
        for target in targets:
            for item in matrix_items:
                if item['referenceId'] == target['id']:
                    mappings.append({**item, 'referenceId': parent['id'],
                                     'kind': 'matrix_reference', 'viaReferenceId': target['id']})
    for sheet, ref_id, label, address in pending_links:
        table = re.search(r'ZB\s*([1245])', label, re.I)[1]
        parent = references[ref_id]
        candidates = [r for r in references.values() if r['kind'] == 'matrix'
                      and r['sourceFile'] == sheet['file']
                      and re.search(r'ZB' + table + r'$', r['sourceSheet'])
                      and (canonical(r['code']) == canonical(parent['code']) or table == '1')]
        if not candidates:
            if label not in parent['unresolvedLinks']:
                parent['unresolvedLinks'].append(label)
            continue
        lower = label.lower()
        chapter = '10' if 'documento' in lower else '11' if 'software' in lower else '9' if 'web' in lower else None
        for candidate in candidates:
            for item in matrix_items:
                if item['referenceId'] == candidate['id'] and (chapter is None or item['context'].startswith('Criteri ' + chapter + ' ')):
                    mapping(sheet, ref_id, item['criterionId'], address, 'cross_reference',
                            item['context'], item['included'], candidate['id'])

    # I fogli WCAG sono collegati al requisito del servizio dal gate della dashboard.
    # Si usa la formula effettiva, non un'equivalenza dedotta dal titolo del criterio.
    for dashboard in sheets:
        if dashboard['name'] != 'Dashboard servizio':
            continue
        primary = next(s for s in sheets if s['file'] == dashboard['file'] and s['name'] == 'Servizio - Conto di Pagamento')
        for address, formula in dashboard['formulas'].items():
            parent = re.search(r"'Servizio - Conto di Pagamento'!\$E\$(\d+)", formula)
            if not parent or 'COUNTIF(' not in formula:
                continue
            code = primary['values'].get('C' + parent[1], '')
            detail = primary['values'].get('D' + parent[1], '')
            ref = next((r for r in references.values() if r['sourceFile'] == dashboard['file']
                        and r['sourceSheet'] == primary['name'] and r['code'] == normalized(code)
                        and normalized(r['description']) == normalized(detail)), None)
            if ref is None:
                continue
            for target in sheets:
                if target['file'] != dashboard['file'] or target['name'] not in ('WCAG - Web', 'WCAG - App'):
                    continue
                if "'" + target['name'] + "'!" not in formula:
                    continue
                if target['name'] == 'WCAG - Web':
                    context = 'Web'
                elif "'WCAG - App'!$I$" in formula:
                    context = 'Android'
                elif "'WCAG - App'!$C$" in formula:
                    context = 'iOS'
                else:
                    continue
                for cell, label in target['values'].items():
                    if re.fullmatch(r'A\d+', cell) and (criterion := criterion_id(label, known)):
                        mapping(dashboard, ref['id'], criterion, address, 'assessment_reference', context)

    # Deduplicazione dei medesimi archi preservando fonte e contesto.
    distinct = {}
    for item in mappings:
        key = (item['referenceId'], item['criterionId'], item['context'], item['included'])
        if key not in distinct:
            distinct[key] = item
    return list(references.values()), list(distinct.values())
