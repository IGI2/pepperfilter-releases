"""Assemble the desktop and source archives from an already built checkout."""
import argparse
import json
from pathlib import Path
import subprocess
import zipfile

root = Path(__file__).resolve().parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--dist", type=Path, default=root / "dist")
args = parser.parse_args()
dist = args.dist.resolve()
version = json.loads((root / "package.json").read_text(encoding="utf-8"))["version"]
targets = {"firefox": "Firefox", "chromium": "Chrome-Edge", "safari": None}
desktop = dist / f"pepperfilter-Desktop-{version}.zip"
source = dist / f"pepperfilter-{version}-source.zip"
for target in (desktop, source):
    if target.exists():
        raise FileExistsError(target)
for target in targets:
    with zipfile.ZipFile(dist / f"pepperfilter-{target}-{version}.zip") as archive:
        manifest = json.loads(archive.read("manifest.json"))
        if manifest["version"] != version:
            raise ValueError(f"Incorrect version in {target}")
        if archive.testzip() is not None:
            raise ValueError(f"Corrupt ZIP: {target}")

start = f"""pepperfilter {version} Beta 1
Przed aktualizacją wyeksportuj ustawienia do JSON i wyłącz poprzednią kopię.
Firefox: about:debugging#/runtime/this-firefox -> Wczytaj tymczasowy dodatek
-> Firefox/manifest.json. Powtórz po restarcie Firefoksa.
Chrome: chrome://extensions/ -> Tryb dewelopera -> Załaduj rozpakowane
-> folder Chrome-Edge.
Edge: edge://extensions/ -> Tryb dewelopera -> Załaduj rozpakowane
-> folder Chrome-Edge.
Wszystkie ustawienia → Tematy → zaznacz Last minute i Samochody.
Instrukcje: https://github.com/erjot74/pepperfilter-releases/blob/main/docs/instalacja.md
"""
with zipfile.ZipFile(desktop, "x") as archive:
    archive.writestr(zipfile.ZipInfo("START.txt"), start.encode("utf-8"), compress_type=zipfile.ZIP_DEFLATED)
    for target, folder in targets.items():
        if not folder:
            continue
        with zipfile.ZipFile(dist / f"pepperfilter-{target}-{version}.zip") as built:
            for name in sorted(built.namelist()):
                archive.writestr(zipfile.ZipInfo(f"{folder}/{name}"), built.read(name), compress_type=zipfile.ZIP_DEFLATED)

subprocess.run(["git", "archive", "--format=zip", f"--output={source}", "HEAD"], cwd=root, check=True)
with zipfile.ZipFile(source) as archive:
    if json.loads(archive.read("package.json"))["version"] != version:
        raise ValueError("Source archive version does not match package version")
    if archive.testzip() is not None:
        raise ValueError("Corrupt source archive")
