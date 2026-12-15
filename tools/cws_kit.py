"""Bundle everything needed for a Chrome Web Store submission into dist/cws-kit-<version>.zip.

Run tools/package.py first; this script refuses to use a package that is older than ext/.
"""
import json
import pathlib
import sys
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
VERSION = json.loads((ROOT / "ext" / "manifest.json").read_text())["version"]
PKG = ROOT / "dist" / f"owndemo-{VERSION}.zip"
OUT = ROOT / "dist" / f"cws-kit-{VERSION}.zip"

FILES = [
    (PKG, PKG.name),
    (ROOT / "store" / "store-icon-128.png", "store-icon-128.png"),
    *[(ROOT / "store" / f"screenshot-{i}.png", f"screenshot-{i}.png") for i in range(1, 6)],
    (ROOT / "store" / "promo-small-440x280.png", "promo-small-440x280.png"),
    (ROOT / "store" / "promo-marquee-1400x560.png", "promo-marquee-1400x560.png"),
    (ROOT / "docs" / "STORE_LISTING.md", "STORE_LISTING.md"),
    (ROOT / "docs" / "CWS_SUBMIT.md", "CWS_SUBMIT.md"),
]


def main():
    missing = [str(p) for p, _ in FILES if not p.exists()]
    if missing:
        sys.exit("missing: " + ", ".join(missing))
    newest_src = max(p.stat().st_mtime for p in (ROOT / "ext").rglob("*") if p.is_file())
    if PKG.stat().st_mtime < newest_src:
        sys.exit(f"{PKG.name} is older than ext/ — run tools/package.py first")
    if f"v{VERSION}" not in (ROOT / "docs" / "STORE_LISTING.md").read_text():
        sys.exit(f"docs/STORE_LISTING.md does not mention v{VERSION}")
    with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED) as z:
        for src, name in FILES:
            z.write(src, f"cws-kit-{VERSION}/{name}")
    print(f"{OUT.relative_to(ROOT)}  {OUT.stat().st_size:,} bytes, {len(FILES)} files")


if __name__ == "__main__":
    main()
