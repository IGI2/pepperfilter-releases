"""Package a verified PepperFilter Safari ZIP for local macOS testing only."""

import argparse
import json
from pathlib import Path
import plistlib
import re
import subprocess
import tempfile
import zipfile


def packager():
    for name in ("safari-web-extension-packager", "safari-web-extension-converter"):
        probe = subprocess.run(["xcrun", "--find", name], capture_output=True, text=True)
        if probe.returncode == 0:
            print(f"Using {name}", flush=True)
            return name
    raise RuntimeError("The selected Xcode has no Safari web extension packager or converter")


def build(archive, output):
    with tempfile.TemporaryDirectory() as work:
        root = Path(work).resolve()
        source = root / "extension"
        with zipfile.ZipFile(archive) as package:
            # Release ZIPs contain one flat directory of extension resources.
            for name in package.namelist():
                if Path(name).name != name or name.startswith("."):
                    raise ValueError(f"Unexpected resource path: {name}")
            manifest = json.loads(package.read("manifest.json"))
            version = manifest["version"]
            if manifest["name"] != "pepperfilter" or not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+", version):
                raise ValueError("Expected a PepperFilter release manifest")
            package.extractall(source)

        output.mkdir(parents=True, exist_ok=True)
        target = output / f"PepperFilter-macOS-test-{version}.zip"
        if target.exists():
            raise FileExistsError(target)

        subprocess.run([
            "xcrun", packager(), str(source),
            "--project-location", str(root), "--app-name", "PepperFilter",
            "--bundle-identifier", "local.testing.PepperFilter",
            "--macos-only", "--swift", "--copy-resources", "--no-open", "--no-prompt",
        ], check=True)
        derived = root / "build"
        subprocess.run([
            "xcodebuild", "-quiet", "-project", str(root / "PepperFilter/PepperFilter.xcodeproj"),
            "-scheme", "PepperFilter", "-configuration", "Release",
            "-destination", "generic/platform=macOS", "-derivedDataPath", str(derived),
            "MACOSX_DEPLOYMENT_TARGET=15.4", f"MARKETING_VERSION={version}",
            "CODE_SIGN_STYLE=Manual", "CODE_SIGN_IDENTITY=-", "DEVELOPMENT_TEAM=",
            "PROVISIONING_PROFILE_SPECIFIER=", "build",
        ], check=True)

        app = derived / "Build/Products/Release/PepperFilter.app"
        extension, = (app / "Contents/PlugIns").glob("*.appex")
        for bundle in (app, extension):
            info = plistlib.loads((bundle / "Contents/Info.plist").read_bytes())
            if info["CFBundleShortVersionString"] != version:
                raise ValueError(f"Wrong version in {bundle.name}")
            signature = subprocess.check_output(
                ["codesign", "-dv", str(bundle)], stderr=subprocess.STDOUT, text=True)
            if "Signature=adhoc" not in signature.splitlines():
                raise ValueError(f"Expected ad hoc signing for {bundle.name}")
        subprocess.run(["codesign", "--verify", "--deep", "--strict", str(app)], check=True)
        resources = extension / "Contents/Resources"
        for item in source.iterdir():
            if item.read_bytes() != (resources / item.name).read_bytes():
                raise ValueError(f"Modified extension resource: {item.name}")

        result = root / target.name
        subprocess.run(["ditto", "-c", "-k", "--keepParent", str(app), str(result)], check=True)
        with result.open("rb") as src, target.open("xb") as dest:
            dest.write(src.read())
        print(target)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path, help="Verified pepperfilter-safari ZIP")
    parser.add_argument("output", type=Path, help="Destination directory")
    args = parser.parse_args()
    build(args.archive, args.output)
