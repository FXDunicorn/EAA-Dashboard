"""Prepare only explicit Codometro evidence; do not import or change outcomes."""
from pathlib import Path
import hashlib
import json
import re
import shutil
from source_workbooks import read_sources, value

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path.home() / 'Downloads/EAA_Analisi_Codometro.xlsx'
FILES = Path.home() / 'Downloads/OneDrive_1_12-11-2026'
sheet = next(s for s in read_sources(ROOT, [SOURCE]) if s['name'] == 'Prodotto - Codometro')
catalog = json.loads((ROOT / 'src/data/catalog.json').read_text())
checks = json.loads((ROOT / 'src/data/analysis-seed.json').read_text())['analyses']['product']['checks']
normalize = lambda text: re.sub(r'[^a-z0-9]', '', text.lower())
files, associations = {}, []
for cell, name in sheet['values'].items():
    if not re.fullmatch(r'I\d+', cell) or name not in {'ManualeCodometro_1.pdf', 'Codometro_video.MP4', 'Codometro_1.JPG'}:
        continue
    row = re.sub(r'\D', '', cell)
    criterion = re.match(r'(UNI|WCAG)\s+(\d+(?:\.\d+)+)', value(sheet, 'F' + row, True))
    if not criterion:
        raise ValueError(f'Missing criterion: {cell}')
    cid = criterion[1].lower() + '-' + criterion[2]
    refs = [r for r in catalog['references'] if r['scope'] == 'Prodotti'
            and normalize(r['code']) == normalize(value(sheet, 'C' + row, True))
            and normalize(r['description']) == normalize(value(sheet, 'D' + row, True))]
    refs = [r for r in refs if any(c['requirementId'] == r['id'] and c['criterionId'] == cid and not c.get('technicalTable') for c in checks)]
    if len(refs) != 1:
        raise ValueError(f'Ambiguous reference: {cell}')
    if name not in files:
        original = (FILES / name).read_bytes()
        sha = hashlib.sha256(original).hexdigest()
        url = '/evidence/codometro/' + sha[:16] + Path(name).suffix.lower()
        dest = ROOT / 'public' / url.lstrip('/')
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(FILES / name, dest)
        assert dest.read_bytes() == original
        files[name] = dict(id='evidence-' + sha[:16], name=name,
                           kind={'.pdf': 'pdf', '.mp4': 'video', '.jpg': 'image'}[Path(name).suffix.lower()],
                           url=url, size=len(original), sha256=sha)
    associations.append(dict(requirementId=refs[0]['id'], criterionId=cid, channel='Prodotto',
                             evidenceId=files[name]['id'], sourceCell=cell))
manifest = dict(sourceFile=SOURCE.name, sourceSheet=sheet['name'], workbookSha256=sheet['sha256'],
                files=list(files.values()), associations=associations)
(ROOT / 'src/data/codometro-evidence.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
print(f'{len(files)} files, {len(associations)} explicit associations')
