"""Copy supplied evidence only where the XME workbook names that exact file.
Original files and workbooks are never modified. Run after prepare_xme_results.
"""
from pathlib import Path
import hashlib
import json
import shutil

ROOT = Path(__file__).resolve().parents[1]
DOWNLOADS = Path.home() / 'Downloads'
CANDIDATES = [
    DOWNLOADS / 'OneDrive_1_12-11-2026/FilialeDigitale.jpeg',
    DOWNLOADS / 'ASSESSMENT/AssessmentWeb.zip',
]
snapshot = json.loads((ROOT / 'src/data/xme-results.json').read_text())
files, associations = [], []
for path in CANDIDATES:
    records = [c for c in snapshot['checks'] if (c.get('evidence') or '').strip() == path.name]
    if not records:
        raise ValueError(f'No explicit workbook association for {path.name}')
    original = path.read_bytes()
    digest = hashlib.sha256(original).hexdigest()
    name = digest[:16] + path.suffix.lower()
    destination = ROOT / 'public/evidence/xme' / name
    destination.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(path, destination)
    assert destination.read_bytes() == original
    attachment = dict(id='evidence-' + digest[:16], name=path.name,
                      kind='image' if path.suffix.lower() == '.jpeg' else 'file',
                      url='/evidence/xme/' + name, size=len(original))
    files.append(dict(**attachment, sha256=digest))
    for c in records:
        associations.append(dict(sheet=c['source']['sheet'], cell=c['source']['cell'],
                                 criterionId=c['criterionId'], channel=c['channel'],
                                 evidenceId=attachment['id']))
manifest = dict(workbookSha256=snapshot['sha256'], files=files, associations=associations)
(ROOT / 'src/data/xme-evidence.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
print(f'{len(files)} files, {len(associations)} explicit criterion associations')
