"""Launch-day switch for the site: point the install buttons at the Chrome Web Store and open Pro checkout.

    python3 tools/go_live.py --check                      # before launch: every marker is still in place
    python3 tools/go_live.py https://chromewebstore.google.com/detail/owndemo/<32-letter id>

Edits site/index.html and site/compare.html in place; then deploy with tools/deploy_site.py.
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
CHECKOUT = re.search(r"CHECKOUT_URL:\s*'([^']+)'", (ROOT / "ext" / "config.js").read_text()).group(1)

EDITS = {
    "index.html": [
        ('<a class="btn small" href="#demo">Try the demo</a>',
         '<a class="btn small" href="{store}">Add to Chrome</a>'),
        ('<a class="btn" id="get" href="#demo">Try the interactive demo ↓</a>\n      <a class="btn ghost" href="#pricing">See pricing</a>',
         '<a class="btn" id="get" href="{store}">Add to Chrome — it’s free</a>\n      <a class="btn ghost" href="#demo">Try the demo ↓</a>'),
        ('<a class="btn ghost full" href="#demo">Try the demo</a>',
         '<a class="btn ghost full" href="{store}">Add to Chrome</a>'),
        ('<p class="note">Upgrade any time from OwnDemo’s settings in Chrome.</p>',
         '<a class="btn full" href="{checkout}">Get Pro — $29 once</a>\n        <p class="note">You can also upgrade from OwnDemo’s settings in Chrome.</p>'),
    ],
    "compare.html": [
        ('<a class="btn primary" href="/#pricing">See OwnDemo’s plans</a>',
         '<a class="btn primary" href="{store}">Add OwnDemo to Chrome — free</a>'),
    ],
}


def main():
    args = sys.argv[1:]
    check = args == ["--check"]
    if not check and (len(args) != 1 or not re.fullmatch(r"https://chromewebstore\.google\.com/detail/(?:[\w-]+/)?[a-p]{32}", args[0])):
        sys.exit(__doc__)
    store = None if check else args[0]
    for name, pairs in EDITS.items():
        path = SITE / name
        text = path.read_text()
        for old, new in pairs:
            if old not in text:
                sys.exit(f"{name}: marker not found (already switched, or the page changed): {old[:60]!r}")
            if not check:
                text = text.replace(old, new.format(store=store, checkout=CHECKOUT), 1)
        if not check:
            path.write_text(text)
        print(f"{'ok' if check else 'switched'} {name}: {len(pairs)} button(s)")


if __name__ == "__main__":
    main()
