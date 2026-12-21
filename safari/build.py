"""Rebuild the Safari ZIP from the published Chromium 2.1.7 Beta 1 package."""

import argparse
import hashlib
import io
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import zipfile

HERE = Path(__file__).resolve().parent
CHROMIUM_SHA256 = "7af545cf460d59f1adbe98e6f796983e12f54c3534e8a6730d5a0db7a7f09030"


def build(source, output):
    data = source.read_bytes()
    if hashlib.sha256(data).hexdigest() != CHROMIUM_SHA256:
        raise SystemExit("Expected the original pepperfilter-chromium-2.1.7.zip (SHA-256 mismatch).")

    with tempfile.TemporaryDirectory() as temp:
        root = Path(temp)
        with zipfile.ZipFile(io.BytesIO(data)) as archive:
            archive.extractall(root)

        manifest = root / "manifest.json"
        config = json.loads(manifest.read_text(encoding="utf-8"))
        del config["options_ui"]["open_in_tab"]
        config["host_permissions"] = config["content_scripts"][0]["matches"]
        manifest.write_bytes(json.dumps(config, ensure_ascii=False, indent=2).encode("utf-8"))

        subprocess.run(["git", "apply", "--no-index", str(HERE / "panel.patch")],
                       cwd=root, check=True)
        shutil.copyfile(root / "panel.html", root / "options.html")
        # Match the original source archive's final blank line.
        license_text = (HERE / "LICENSE").read_text(encoding="utf-8").rstrip()
        (root / "PepperFilter-LICENSE.txt").write_bytes((license_text + "\n\n").encode("utf-8"))

        # Use the same ordering and fixed ZIP timestamps as the upstream build.
        with zipfile.ZipFile(output, "x") as archive:
            for path in sorted(root.iterdir()):
                archive.writestr(zipfile.ZipInfo(path.name), path.read_bytes(),
                                 compress_type=zipfile.ZIP_DEFLATED)
    print(hashlib.sha256(output.read_bytes()).hexdigest(), output)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("chromium_zip", type=Path)
    parser.add_argument("output_zip", type=Path, help="New file to create")
    args = parser.parse_args()
    build(args.chromium_zip, args.output_zip)
