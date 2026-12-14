"""Keep the site's Content-Security-Policy in step with its inline scripts.

The site allows scripts from its own origin plus the exact inline scripts it ships (the demo player
in demo.html), by SHA-256 hash. Re-recording the demo changes that script, so its hash must change too.

  python3 tools/site_csp.py           write the current policy into site/_headers
  python3 tools/site_csp.py --check   exit 1 if site/_headers is out of date (deploy_site.py runs this)

Inline event handlers (onclick=...) and javascript: links are refused outright: the policy blocks them.
"""
import base64
import hashlib
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
HEADERS = SITE / "_headers"

SCRIPT = re.compile(r"<script(?P<attrs>[^>]*)>(?P<body>.*?)</script>", re.S | re.I)
HANDLER = re.compile(r"<[^>]+\son[a-z]+\s*=", re.I)
JS_URL = re.compile(r"""(?:href|src|action)\s*=\s*["']?\s*javascript:""", re.I)


def inline_hashes():
    hashes, problems = [], []
    for page in sorted(SITE.rglob("*.html")):
        text = page.read_text(encoding="utf-8")
        for m in SCRIPT.finditer(text):
            if re.search(r"\ssrc\s*=", m.group("attrs"), re.I):
                continue
            if re.search(r"""type\s*=\s*["']?application/(?:ld\+)?json""", m.group("attrs"), re.I):
                continue  # data blocks don't run
            digest = hashlib.sha256(m.group("body").encode("utf-8")).digest()
            h = "'sha256-" + base64.b64encode(digest).decode() + "'"
            if h not in hashes:
                hashes.append(h)
        rel = page.relative_to(SITE)
        if HANDLER.search(text):
            problems.append(f"{rel}: inline event handler attribute")
        if JS_URL.search(text):
            problems.append(f"{rel}: javascript: URL")
    return hashes, problems


def policy():
    hashes, problems = inline_hashes()
    if problems:
        sys.exit("CSP would break these:\n  " + "\n  ".join(problems))
    return "; ".join([
        "default-src 'none'",
        "script-src " + " ".join(["'self'"] + hashes),
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data:",
        "font-src 'self'",
        "frame-src 'self'",
        "frame-ancestors 'self'",
        "base-uri 'none'",
        "form-action 'none'",
    ])


def current():
    m = re.search(r"^\s*Content-Security-Policy:\s*(.+)$", HEADERS.read_text(), re.M)
    return m.group(1).strip() if m else None


def write():
    want = policy()
    text = HEADERS.read_text()
    line = f"  Content-Security-Policy: {want}"
    if current() is None:
        text = text.rstrip("\n") + "\n" + line + "\n"
    else:
        text = re.sub(r"^\s*Content-Security-Policy:.*$", line, text, count=1, flags=re.M)
    HEADERS.write_text(text)
    print(want)


if __name__ == "__main__":
    if "--check" in sys.argv:
        if current() != policy():
            sys.exit("site/_headers CSP is out of date: run python3 tools/site_csp.py")
        print("site CSP up to date")
    else:
        write()
