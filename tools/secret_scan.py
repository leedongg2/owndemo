"""Scan the working tree and every commit for things that must never be in this public repository.

  python3 tools/secret_scan.py      exit 1 if anything is found

Covers tokens and keys (Polar, GitHub, Stripe, AWS, Google, Slack, JWTs, Cloudflare upload
tokens, private keys) and real-looking OwnDemo license keys. It does not know the partner's
personal details on purpose (listing them here would publish them): check those by hand.
"""
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PATTERNS = {
    "Polar token": r"polar_(?:oat|at|pat|sk|whs|cs)_[A-Za-z0-9]",
    "GitHub token": r"github_pat_[A-Za-z0-9_]{20,}|\bgh[pousr]_[A-Za-z0-9]{30,}",
    "Stripe key": r"\b[sr]k_(?:live|test)_[A-Za-z0-9]{10,}",
    "AWS key": r"\bAKIA[0-9A-Z]{16}\b",
    "Google API key": r"\bAIza[0-9A-Za-z_-]{35}\b",
    "Slack token": r"\bxox[abpr]-[A-Za-z0-9-]{10,}",
    "JWT": r"\beyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}",
    "Cloudflare upload token": r"\bcfwau_[A-Za-z0-9._-]{20,}",
    "Bearer credential": r"Bearer [A-Za-z0-9._~+/-]{30,}",
    "private key": r"-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----",
    "OwnDemo license key": r"OWNDEMO-(?!0{8}-)[0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}",
}
RX = [(name, re.compile(p)) for name, p in PATTERNS.items()]
SKIP_SUFFIXES = (".png", ".webp", ".jpg", ".gif", ".zip")
SELF = "tools/secret_scan.py"


def scan_text(label, text, hits):
    for line in text.splitlines():
        if "base64," in line:  # embedded screenshots
            continue
        for name, rx in RX:
            m = rx.search(line)
            if m:
                hits.add((name, label, m.group(0)[:24] + "…"))


def main():
    hits = set()
    files = subprocess.run(["git", "-C", str(ROOT), "ls-files", "--cached", "--others", "--exclude-standard"],
                           capture_output=True, text=True, check=True).stdout.split()
    for f in files:
        if f.endswith(SKIP_SUFFIXES) or f == SELF:
            continue
        p = ROOT / f
        if p.is_file():
            scan_text(f, p.read_text(errors="replace"), hits)
    log = subprocess.run(["git", "-C", str(ROOT), "log", "--all", "-p", "--no-color", "--pretty=format:@@ %h"],
                         capture_output=True, text=True, errors="replace").stdout
    commit, fname, added = "", "", []
    for line in log.splitlines():
        if line.startswith("@@ ") and len(line.split()) == 2:
            commit = line.split()[1]
        elif line.startswith("+++ b/"):
            fname = line[6:]
        elif line.startswith("+") and not line.startswith("+++") and not fname.endswith(SKIP_SUFFIXES) and fname != SELF:
            scan_text(f"{commit}:{fname}", line[1:], hits)
    for name, where, what in sorted(hits):
        print(f"FOUND {name} in {where}: {what}")
    print(f"{len(files)} files and full history scanned, {len(hits)} finding(s)")
    sys.exit(1 if hits else 0)


if __name__ == "__main__":
    main()
