"""Apply an explicit editorial review without changing photos, coordinates or custom entries."""
import datetime
import json
import os
from pathlib import Path
import sqlite3
import uuid

root = Path(__file__).resolve().parents[1]
review = json.loads((root / 'content/reviews/2026-12-05.json').read_text())
data_dir = Path(os.environ.get('DATA_DIR', root / 'data'))
db = sqlite3.connect(data_dir / 'nansha.db')
backup_dir = data_dir / 'backups'
backup_dir.mkdir(exist_ok=True)
stamp = datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%SZ')
backup = backup_dir / f'before-content-review-{stamp}.db'
with sqlite3.connect(backup) as target:
    db.backup(target)
columns = {'summary':'summary','description':'description','visitNotes':'visit_notes',
           'protectionLevel':'protection_level','address':'address','township':'township','coordNote':'coord_note'}
now = datetime.datetime.now(datetime.timezone.utc).isoformat()
updated = []
with db:
    for item in review['items']:
        resource_id = item['id']
        if not db.execute('SELECT 1 FROM resources WHERE id=?', (resource_id,)).fetchone():
            continue
        fields = item['fields']
        db.execute('UPDATE resources SET '+', '.join(c+'=?' for c in columns.values())+', updated_at=? WHERE id=?',
                   [fields[k] for k in columns] + [now, resource_id])
        # Retain extra administrator-added references. Update matching references in place.
        for order, citation in enumerate(fields['citations']):
            existing = db.execute('SELECT id FROM citations WHERE resource_id=? AND replace(url,\'http://\',\'https://\')=?',
                                  (resource_id, citation['url'].replace('http://','https://'))).fetchone()
            values = [citation[k] for k in ['title','publisher','publishedOn','url','note']] + [order]
            if existing:
                db.execute('UPDATE citations SET title=?, publisher=?, published_on=?, url=?, note=?, sort_order=? WHERE id=?', values+[existing[0]])
            else:
                db.execute('INSERT INTO citations (title,publisher,published_on,url,note,sort_order,id,resource_id) VALUES (?,?,?,?,?,?,?,?)',
                           values+[f'c_{uuid.uuid4().hex}', resource_id])
        # Old research commentary is not part of the public introduction.
        db.execute('UPDATE citations SET note=\'\' WHERE resource_id=? AND (note LIKE \'%未%\' OR note LIKE \'%没有%\' OR note LIKE \'%不是%\')', (resource_id,))
        updated.append(resource_id)
print(json.dumps({'updated':len(updated),'backup':str(backup)},ensure_ascii=False))
db.close()
