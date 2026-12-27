"""Package the compiled server plugin and generate a Jellyfin repository."""
import datetime
import hashlib
import json
from pathlib import Path
import re
import shutil
import sys
import zipfile

repo, tag = sys.argv[1:]
if not re.fullmatch(r'[\w.-]+/[\w.-]+', repo) or not re.fullmatch(r'v\d+\.\d+\.\d+\.\d+', tag):
    sys.exit('Expected OWNER/REPO and v1.0.1.0')
out = Path('dist')
out.mkdir(exist_ok=True)
archive = out / f'BandMembers-{tag[1:]}.zip'
with zipfile.ZipFile(archive, 'w', zipfile.ZIP_DEFLATED) as package:
    package.write('src/bin/Release/net10.0/BandMembers.dll', 'BandMembers.dll')
shutil.copyfile('web/BandMembers.js', out / 'BandMembers.js')
manifest = [{
    'guid': 'cf10201d-b22d-4dd9-b244-3b4504bb883f',
    'name': 'Band Members',
    'owner': repo.split('/')[0],
    'category': 'General',
    'overview': 'Add editable band lineups to music artist pages.',
    'description': 'Manage members in the dashboard. Install the matching BandMembers.js with JavaScript Injector for Jellyfin Web cards.',
    'versions': [{
        'version': tag[1:],
        'targetAbi': '12.4.0.0',
        'sourceUrl': f'https://github.com/{repo}/releases/download/{tag}/{archive.name}',
        'checksum': hashlib.md5(archive.read_bytes(), usedforsecurity=False).hexdigest(),
        'timestamp': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
        'changelog': f'https://github.com/{repo}/releases/tag/{tag}'
    }]
}]
(out / 'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
