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

    # Security baseline (docs/CEO_LOG.md D13): strict CSP, no remote or dynamic code, no new
    # surfaces reachable from web pages, no tokens or real license keys in the package.
    csp = (manifest.get("content_security_policy") or {}).get("extension_pages", "")
    script_src = csp.split("script-src", 1)[1].split(";", 1)[0] if "script-src" in csp else ""
    if script_src.strip() != "'self'":
        problems.append("extension_pages CSP missing or loosened (script-src must be 'self' only)")
    for key in ("externally_connectable", "web_accessible_resources", "content_scripts"):
        if key in manifest:
            problems.append(f"manifest declares {key}: review the security impact before shipping")
    for f in sorted(list(EXT.rglob("*.js")) + list(EXT.rglob("*.html"))):
        text = f.read_text()
        if re.search(r"\beval\s*\(|new\s+Function\s*\(|set(?:Timeout|Interval)\s*\(\s*['\"`]", text):
            problems.append(f"{f.name}: dynamic code (eval, new Function or a string timer)")
        if re.search(r"<script[^>]+src=[\"']?https?:", text, re.I):
            problems.append(f"{f.name}: remote script")
        if re.search(r"polar_(?:oat|at|pat|sk)_|OWNDEMO-(?!0{8})[0-9A-F]{8}-[0-9A-F]{4}", text):
            problems.append(f"{f.name}: looks like a token or a real license key")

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
