"""Read the supplied XME workbook without changing it or the normative catalog.

Prepare observations by reference, table, chapter and criterion, never by the
column positions of an older workbook. Applicability conflicts are reported;
the caller must explicitly choose a policy before preparing a usable snapshot.
"""
from pathlib import Path
from collections import Counter
import argparse
import json
import re
from source_workbooks import read_sources, value, colname, colnum
from catalog_relations import canonical

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('workbook', type=Path)
parser.add_argument('--output', type=Path, required=True)
parser.add_argument('--applicability', choices=['header', 'criteria', 'unresolved'], default='unresolved')
args = parser.parse_args()
sheets = read_sources(ROOT, [args.workbook])
by_name = {s['name']: s for s in sheets}
catalog = json.loads((ROOT / 'src/data/catalog.json').read_text())
known = {c['id'] for c in catalog['criteria']}
references = {r['id']: r for r in catalog['references']}
service = by_name['Servizio - XME Conto Gold']
fpc = by_name['FPC']
issues = []
decisions = {}
observations = []
controls = []
reference_aliases = {}
valid = {'conforme': 'Conforme', 'non conforme': 'Non conforme', 'non applicabile': 'Non applicabile'}

def cid(text):
    match = re.match(r'^(WCAG|UNI)\s+(\d+(?:\.\d+)+)(?:\s|$)', text)
    identity = match[1].lower() + '-' + match[2] if match else None
    return identity if identity in known else None

def app(text):
    return {'si': 'Sì', 'sì': 'Sì', 'no': 'No'}.get(text.lower(), 'Da definire')

def source(s, cell, raw=''):
    return dict(file=s['file'], sheet=s['name'], cell=cell, sha256=s['sha256'], originalOutcome=raw)

def add(s, cell, criterion, ref, channel, table=None, note='', evidence='', action='', owner='', due='', status=''):
    raw = value(s, cell)
    if raw in ['-', '–']:
        return
    outcome = valid.get(raw.lower())
    if raw and outcome is None:
        issues.append(dict(kind='unsupported-outcome', source=source(s, cell, raw)))
    observations.append(dict(criterionId=criterion, requirementId=ref['id'], channel=channel,
                             technicalTable=table, outcome=outcome, note=note, evidence=evidence or None,
                             source={**source(s, cell, raw), 'action': action, 'owner': owner, 'due': due},
                             interventionStatus=status))

# Stable direct-reference identity, checked against the supplied workbook text.
# The catalog's source row is only a locator, not the identity of an outcome.
direct = [r for r in references.values() if r['scope'] == 'Servizi' and r['kind'] == 'direct']
for ref in direct:
    sheet = fpc if ref['sourceSheet'] == 'FPC' else service
    start = int(re.sub(r'\D', '', ref['sourceCell']))
    code = canonical(ref['code'])
    if canonical(value(sheet, 'C' + str(start), True)) != code:
        raise ValueError('Reference changed at ' + sheet['name'] + '!' + ref['sourceCell'])
    next_rows = [int(re.sub(r'\D', '', r['sourceCell'])) for r in direct
                 if r['sourceSheet'] == ref['sourceSheet'] and int(re.sub(r'\D', '', r['sourceCell'])) > start]
    end = min(next_rows) if next_rows else max(int(re.sub(r'\D', '', a)) for a in sheet['values']) + 1
    row_states = [(i, app(value(sheet, 'E' + str(i), True))) for i in range(start, end)
                  if app(value(sheet, 'E' + str(i), True)) != 'Da definire']
    if not row_states and not any(value(sheet, 'F' + str(i)) or value(sheet, 'G' + str(i)) for i in range(start, end)):
        # The source has a section heading, not an applicability decision.
        issues.append(dict(kind='section-heading', referenceId=ref['id'], source=source(sheet, ref['sourceCell'])))
        continue
    header = app(value(sheet, 'E' + str(start), True))
    unique = set(state for _, state in row_states)
    conflict = len(unique) > 1
    chosen = header if header != 'Da definire' else next(iter(unique)) if len(unique) == 1 else 'Da definire'
    if conflict:
        issues.append(dict(kind='applicability-conflict', referenceId=ref['id'], code=ref['code'],
                           headerCell='E' + str(start), states=row_states))
        if args.applicability == 'unresolved':
            chosen = 'Da definire'
        elif args.applicability == 'criteria':
            criteria_states = {app(value(sheet, 'E' + str(i), True)) for i in range(start, end)
                               if cid(value(sheet, 'F' + str(i)))} - {'Da definire'}
            chosen = next(iter(criteria_states)) if len(criteria_states) == 1 else 'Da definire'
    decisions[ref['id']] = dict(referenceId=ref['id'], applicability=chosen, note='',
                                source=source(sheet, 'E' + str(start), value(sheet, 'E' + str(start), True)))
    for row in range(start, end):
        label = value(sheet, 'F' + str(row))
        criterion = cid(label)
        address = str(row)
        if canonical(value(sheet, 'C' + address, True)) != code:
            issues.append(dict(kind='malformed-reference-cell', source=source(sheet, 'C' + address),
                               expected=ref['code'], actual=value(sheet, 'C' + address, True)))
            # Do not infer a reference for a damaged cell. Its empty result is
            # not an imported evaluation; retain the issue for reconciliation.
            if value(sheet, 'G' + address):
                raise ValueError('Result on a row with a damaged normative reference: ' + address)
            continue
        if criterion:
            add(sheet, 'G' + address, criterion, ref, 'Servizio',
                note=value(sheet, 'H' + address), evidence=value(sheet, 'I' + address),
                action=value(sheet, 'J' + address), owner=value(sheet, 'K' + address),
                due=value(sheet, 'L' + address), status=value(sheet, 'M' + address))
        elif value(sheet, 'G' + address):
            # A pointer/overall control is not another technical criterion.
            controls.append(dict(referenceId=ref['id'], label=label, outcome=value(sheet, 'G' + address),
                                 note=value(sheet, 'H' + address), evidence=value(sheet, 'I' + address),
                                 source=source(sheet, 'G' + address, value(sheet, 'G' + address))))

# Resolve matrix parent applicability by the matching normative point. III d)
# is written simply as "Sezione III" on the main sheet, with its d) text in D12.
def parent_decision(ref):
    candidates = [decisions[r['id']] for r in direct if r['id'] in decisions and canonical(r['code']) == canonical(ref['code'])]
    if not candidates and canonical(ref['code']) == canonical('Allegato 1, Sezione III, d)'):
        candidates = [decisions[r['id']] for r in direct if r['id'] in decisions
                      if canonical(r['code']) == canonical('Allegato 1, Sezione III')
                      and re.search(r'\bd\)', value(service, r['sourceCell'].replace('C', 'D')))]
    states = {d['applicability'] for d in candidates}
    return next(iter(states)) if len(states) == 1 else 'Da definire'

for sheet in sheets:
    if sheet['name'] not in ['Tab. ZB4', 'Tab. ZB5']:
        continue
    table = sheet['name'].split()[-1]
    for address, text in sheet['values'].items():
        if not text.startswith('Conformità criteri UNI / WCAG'):
            continue
        column = re.match('[A-Z]+', address)[0]
        code = value(sheet, column + '2', True)
        channel = value(sheet, column + '3', True)
        matches = [r for r in references.values() if r['scope'] == 'Servizi'
                   and r['sourceSheet'] == sheet['name'] and r['kind'] == 'matrix'
                   and canonical(r['code']) == canonical(code)]
        if len(matches) != 1:
            raise ValueError('Ambiguous matrix: ' + sheet['name'] + '!' + address + ' ' + code)
        ref = matches[0]
        if canonical(code) == canonical('Allegato 1, Sezione III, d)'):
            # D12 explicitly contains d): this matrix expands that same source
            # requirement, not an additional normative applicability decision.
            parent = [r for r in direct if r['id'] in decisions
                      and canonical(r['code']) == canonical('Allegato 1, Sezione III')
                      and re.search(r'\bd\)', value(service, r['sourceCell'].replace('C', 'D')))]
            assert len(parent) == 1
            reference_aliases[ref['id']] = parent[0]['id']
            ref = parent[0]
        else:
            decisions[ref['id']] = dict(referenceId=ref['id'], applicability=parent_decision(ref), note='',
                                        source=source(sheet, column + '2', code))
        for a, label in sheet['values'].items():
            if not re.fullmatch(r'A\d+', a) or not (criterion := cid(label)):
                continue
            row = re.sub(r'\D', '', a)
            adjacent = lambda n: value(sheet, colname(colnum(column) + n) + row)
            add(sheet, column + row, criterion, ref, channel, table,
                note=adjacent(1), action=adjacent(2), owner=adjacent(3), due=adjacent(4), status=adjacent(5))

digital_ref = next(r for r in direct if canonical(r['code']) == canonical('Allegato 1, Sezione III, c)'))
for sheet_name, channel, column in [('WCAG - Web', 'Web', 'C'), ('WCAG - App', 'iOS', 'C'), ('WCAG - App', 'Android', 'I')]:
    sheet = by_name[sheet_name]
    for a, label in sheet['values'].items():
        if re.fullmatch(r'A\d+', a) and (criterion := cid(label)):
            row = re.sub(r'\D', '', a)
            adjacent = lambda n: value(sheet, colname(colnum(column) + n) + row)
            add(sheet, column + row, criterion, digital_ref, channel,
                note=adjacent(1), action=adjacent(2), owner=adjacent(3), due=adjacent(4), status=adjacent(5))

keys = [(c['requirementId'], c['technicalTable'], c['channel'], c['criterionId']) for c in observations]
assert len(keys) == len(set(keys)), 'Duplicate observations in source'
result = dict(sourceFile=service['file'], sha256=service['sha256'], applicabilityPolicy=args.applicability,
              references=list(decisions.values()), checks=observations, controls=controls, issues=issues,
              referenceAliases=reference_aliases)
args.output.parent.mkdir(parents=True, exist_ok=True)
args.output.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
print('Observations:', len(observations), 'References:', len(decisions), 'Controls:', len(controls))
for channel in ['Servizio', 'Web', 'iOS', 'Android']:
    records = [c for c in observations if (c['channel'] == channel if channel != 'Servizio' else c['channel'] not in ['Web', 'iOS', 'Android'])]
    active = [c for c in records if decisions[c['requirementId']]['applicability'] != 'No']
    print(channel, 'total', len(records), 'active', len(active), dict(Counter(c['outcome'] or 'Da valutare' for c in active)))
print('Issues:', dict(Counter(i['kind'] for i in issues)))
