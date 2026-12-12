"""Deploy site/ to the Cloudflare Worker `owndemo-site` as static assets (Workers Direct Upload).

Steps 1 and 3 go through the Cloudflare connector (it holds the account's authorization);
step 2 runs here, so the file bytes go straight from this machine to Cloudflare.

  1. python3 tools/deploy_site.py manifest
       → POST /accounts/{account}/workers/scripts/owndemo-site/assets-upload-session  {"manifest": <output>}
  2. python3 tools/deploy_site.py upload SESSION.json      (needs OD_CF_ACCOUNT)
       SESSION.json is that call's result ({"jwt", "buckets"}). Uploads only the files Cloudflare
       doesn't have yet and prints the completion token. The upload JWT expires after one hour.
  3. python3 tools/deploy_site.py metadata TOKEN
       → PUT /accounts/{account}/workers/scripts/owndemo-site, multipart with one part "metadata" = <output>
  4. python3 tools/deploy_site.py verify
       → fetches every page from https://owndemo.cloud and compares it with site/

Assets-only Worker: requests that match a file never run a script, so they are free and unlimited.
"""
import base64
import json
import mimetypes
import os
import pathlib
import sys
import urllib.error
import urllib.request

from blake3 import blake3

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
BUILD = ROOT / "build"
SKIP = {".netlify", "netlify.toml", "_headers", "_redirects", ".DS_Store"}
ORIGIN = "https://owndemo.cloud"
COMPATIBILITY_DATE = "2026-12-01"
mimetypes.add_type("text/javascript", ".js")


def files():
    for p in sorted(SITE.rglob("*")):
        if p.is_file() and not set(p.relative_to(SITE).parts) & SKIP:
            yield "/" + p.relative_to(SITE).as_posix(), p


def asset_hash(p):
    # Same as Wrangler: BLAKE3 of the base64 content plus the extension, first 32 hex characters.
    data = base64.b64encode(p.read_bytes()).decode() + p.suffix[1:]
    return blake3(data.encode()).hexdigest()[:32]


def manifest():
    import site_csp  # refuse to deploy pages whose inline scripts the CSP in _headers doesn't allow
    if site_csp.current() != site_csp.policy():
        sys.exit("site/_headers CSP is out of date: run python3 tools/site_csp.py")
    man, by_hash = {}, {}
    for path, p in files():
        h = asset_hash(p)
        man[path] = {"hash": h, "size": p.stat().st_size}
        by_hash[h] = path
    BUILD.mkdir(exist_ok=True)
    (BUILD / "site-hashes.json").write_text(json.dumps(by_hash, indent=1))
    print(json.dumps(man, separators=(",", ":")))


def multipart(parts):
    boundary = "----owndemo" + os.urandom(8).hex()
    out = bytearray()
    for name, body, ctype in parts:
        out += (f"--{boundary}\r\nContent-Disposition: form-data; name=\"{name}\"; filename=\"{name}\"\r\n"
                f"Content-Type: {ctype}\r\n\r\n").encode() + body + b"\r\n"
    out += f"--{boundary}--\r\n".encode()
    return bytes(out), f"multipart/form-data; boundary={boundary}"


def upload(session_file):
    account = os.environ.get("OD_CF_ACCOUNT") or sys.exit("set OD_CF_ACCOUNT")
    session = json.loads(pathlib.Path(session_file).read_text())
    by_hash = json.loads((BUILD / "site-hashes.json").read_text())
    if not session.get("buckets"):
        print(session["jwt"])  # nothing new: the session token is already the completion token
        return
    token = None
    for bucket in session["buckets"]:
        parts = []
        for h in bucket:
            p = SITE / by_hash[h].lstrip("/")
            ctype = mimetypes.guess_type(p.name)[0] or "application/octet-stream"
            parts.append((h, base64.b64encode(p.read_bytes()), ctype))
        body, ctype = multipart(parts)
        req = urllib.request.Request(
            f"https://api.cloudflare.com/client/v4/accounts/{account}/workers/assets/upload?base64=true",
            data=body, method="POST",
            headers={"Authorization": f"Bearer {session['jwt']}", "Content-Type": ctype})
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                res = json.loads(r.read() or b"{}")
        except urllib.error.HTTPError as e:
            sys.exit(f"upload failed: HTTP {e.code} {e.read()[:500]!r}")
        print(f"uploaded {len(bucket)} file(s): {', '.join(by_hash[h] for h in bucket)}", file=sys.stderr)
        token = (res.get("result") or {}).get("jwt") or token
    if not token:
        sys.exit("no completion token returned")
    print(token)


def metadata(token):
    read = lambda n: (SITE / n).read_text() if (SITE / n).exists() else ""
    print(json.dumps({
        "compatibility_date": COMPATIBILITY_DATE,
        "assets": {"jwt": token, "config": {
            "html_handling": "auto-trailing-slash",
            "not_found_handling": "404-page",
            "_headers": read("_headers"),
            "_redirects": read("_redirects"),
        }},
    }))


def verify():
    ok = True
    for path, p in files():
        url = ORIGIN + ("/" if path == "/index.html" else path[:-5] if path.endswith(".html") else path)
        if path == "/404.html":
            url = ORIGIN + "/no-such-page-" + os.urandom(3).hex()
        req = urllib.request.Request(url, headers={"User-Agent": "owndemo-deploy-check"})
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                status, body, hdrs = r.status, r.read(), r.headers
        except urllib.error.HTTPError as e:
            status, body, hdrs = e.code, e.read(), e.headers
        want = 404 if path == "/404.html" else 200
        same = body == p.read_bytes()
        nosniff = hdrs.get("X-Content-Type-Options") == "nosniff"
        secure = True
        if path.endswith(".html") and status == 200:
            secure = bool(hdrs.get("Content-Security-Policy")) and "max-age=" in (hdrs.get("Strict-Transport-Security") or "")
        good = status == want and same and nosniff and secure
        ok &= good
        print(f"{'PASS' if good else 'FAIL'} {url}  {status} {hdrs.get('Content-Type')}  same={same} nosniff={nosniff} csp+hsts={secure}")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "manifest":
        manifest()
    elif cmd == "upload" and len(sys.argv) == 3:
        upload(sys.argv[2])
    elif cmd == "metadata" and len(sys.argv) == 3:
        metadata(sys.argv[2])
    elif cmd == "verify":
        verify()
    else:
        sys.exit(__doc__)
