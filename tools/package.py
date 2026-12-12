"""Builds the Chrome Web Store upload zip from ext/ and checks it for launch blockers."""
import json
import pathlib
import re
import sys
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
EXT = ROOT / "ext"
DIST = ROOT / "dist"


def main():
    manifest = json.loads((EXT / "manifest.json").read_text())
    version = manifest["version"]
    problems, warnings = [], []
    if "host_permissions" in manifest:
        problems.append("manifest has host_permissions (test build?) — release builds request access at first recording")
    if len(manifest["description"]) > 132:
        problems.append(f"description is {len(manifest['description'])} chars (max 132)")
    config = (EXT / "config.js").read_text()
    if "REPLACE_WITH_POLAR_ORG_ID" in config:
        warnings.append("POLAR_ORG_ID not set: Pro can’t be activated yet")
    if re.search(r"SUPPORT_EMAIL: ''", config):
        warnings.append("SUPPORT_EMAIL empty: options page links to the website instead")
    for f in EXT.rglob("*.js"):
        if " " in f.read_text() or " " in f.read_text():
            problems.append(f"{f.name} contains a raw line-separator character")

    DIST.mkdir(exist_ok=True)
    out = DIST / f"owndemo-{version}.zip"
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        for f in sorted(EXT.rglob("*")):
            if f.is_file() and not f.name.startswith(".") and f.name != "icon512.png":
                z.write(f, f.relative_to(EXT).as_posix())
    print(f"built {out} ({out.stat().st_size // 1024} KB)")
    for w in warnings:
        print("WARN ", w)
    for p in problems:
        print("BLOCK", p)
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
