"""Render the button's vector paths at browser toolbar resolutions."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json
paths=json.loads(Path('src/filter.js').read_text().split('const parts = ',1)[1].split(';',1)[0])
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    page=browser.new_page()
    for size in (16,32,48,128):
        page.set_viewport_size(dict(width=size,height=size))
        page.set_content('<style>body{margin:0}</style><svg viewBox="0 0 24 24">'+
            ''.join(f'<path fill="{color}" d="{d}"/>' for color,d in paths)+'</svg>')
        page.screenshot(path=f'src/{size}.png',omit_background=True)
    browser.close()
