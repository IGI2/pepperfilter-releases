from pathlib import Path
import json, zipfile, shutil, subprocess, sys
international = "--international" in sys.argv
root = Path(__file__).resolve().parent
from datetime import datetime, timezone
dist = root/'dist'
backup = dist/'archiwum'/datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S.%fZ')

def archive(path):
    if path.exists() or path.is_symlink():
        backup.mkdir(parents=True, exist_ok=True)
        old = backup/path.name
        if old.exists() or old.is_symlink():
            raise FileExistsError(old)
        path.rename(old)
        print(f'{path} -> {old}')

archive(dist/'engine.js')
subprocess.run(['node','bundle.cjs'],cwd=root,check=True)
for target in ('firefox', 'chromium', 'safari'):
    dest = root/'dist'/(target + ('-intl' if international else ''))
    archive(dest)
    shutil.copytree(root/'src',dest,ignore=shutil.ignore_patterns('common.js'))
    shutil.copyfile(root/'dist/engine.js',dest/'engine.js')
    shutil.copyfile(root/'node_modules/re2js/LICENSE',dest/'RE2JS-LICENSE.txt')
    shutil.copyfile(dest/'panel.html',dest/'options.html')
    manifest=dest/'manifest.json'
    data=json.loads(manifest.read_text(encoding='utf8'))
    if international:
        data['name']='pepperfilter · international beta'
        data['content_scripts'][0]['matches'] += ['https://www.'+name+'/*' for name in ['mydealz.de','dealabs.com','hotukdeals.com']]
        data['browser_specific_settings']['gecko']['id']='{f794b81e-7de7-45db-a077-e47c3f72e21c}'
        for file in ['panel.html','options.html']:
            f=dest/file
            f.write_text(f.read_text(encoding='utf8').replace('PEPPER.PL','INTERNATIONAL'),encoding='utf8')
    if target in ('chromium', 'safari'):
        data['background'] = {'service_worker': 'background.js'}
        del data['browser_specific_settings']
    if target=='safari':
        data['options_ui'].pop('open_in_tab', None)
        data['host_permissions'] = data['content_scripts'][0]['matches']
        shutil.copyfile(root/'LICENSE',dest/'PepperFilter-LICENSE.txt')
    manifest.write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
    output = dest.parent/f"pepperfilter-{dest.name}-{data['version']}.zip"
    archive(output)
    with zipfile.ZipFile(output,'x') as z:
        for p in sorted(dest.iterdir()):
            z.writestr(zipfile.ZipInfo(p.name),p.read_bytes(),compress_type=zipfile.ZIP_DEFLATED)
