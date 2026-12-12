"""Live license test against Polar: activate, re-validate and deactivate a real key through the extension's options page.

    OD_LICENSE_KEY=OWNDEMO-... python3 tools/license_live.py

The key is read from the environment and never printed or written to disk by this script.
Uses one activation while it runs and gives it back at the end.
"""
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(__file__))
import e2e  # noqa: E402  (reuses the test build and profile setup)

from playwright.sync_api import sync_playwright  # noqa: E402

KEY = os.environ.get("OD_LICENSE_KEY", "").strip()
DAY_MS = 864e5


def masked(k):
    return f"{k[:12]}…{k[-4:]}" if k else "(none)"


def main():
    if not KEY:
        sys.exit("set OD_LICENSE_KEY")
    e2e.prepare()
    results, hosts = {}, set()
    with sync_playwright() as p:
        ctx = p.chromium.launch_persistent_context(
            str(e2e.PROFILE),
            executable_path="/usr/bin/google-chrome",
            headless=False,
            args=["--headless=new", f"--disable-extensions-except={e2e.BUILD}", f"--load-extension={e2e.BUILD}",
                  "--no-first-run", "--no-default-browser-check"],
        )
        sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker", timeout=15000)
        ext_id = sw.url.split("/")[2]
        page = ctx.new_page()
        page.on("dialog", lambda d: d.accept())
        page.on("request", lambda r: hosts.add(r.url.split("/")[2]) if r.url.startswith("http") else None)
        opts = f"chrome-extension://{ext_id}/options.html"

        def lic():
            return page.evaluate("async () => (await chrome.storage.local.get('od-license'))['od-license'] || null")

        def try_key(value):
            page.fill("#key", value)
            page.click("#activate")
            page.wait_for_function("() => !document.getElementById('licMsg').hidden", timeout=20000)
            return page.text_content("#licMsg")

        page.goto(opts)
        page.wait_for_timeout(500)

        # 1. A key that doesn't exist gets the friendly 404 message from the real API
        msg = try_key("OWNDEMO-00000000-0000-0000-0000-000000000000")
        results["unknown key → friendly 'not found' message"] = "wasn’t found" in msg and lic() is None

        # 2. Real key activates
        msg = try_key(KEY)
        l1 = lic() or {}
        results["real key → 'Pro is active'"] = msg.strip() == "Pro is active. Enjoy!"
        results["stored status granted"] = l1.get("status") == "granted"
        results["Polar returned an activation id"] = bool(l1.get("activationId"))
        results["plan label shows Pro"] = page.text_content("#plan").strip() == "Pro"
        results["key field cleared after activation"] = page.input_value("#key") == ""
        results["key shown masked only"] = KEY not in page.text_content("#licInfo")

        # 3. Two weeks later: render() re-validates with Polar and keeps Pro
        page.evaluate("""async (d) => { const k = 'od-license'; const l = (await chrome.storage.local.get(k))[k];
                         l.validatedAt = Date.now() - d; await chrome.storage.local.set({[k]: l}); }""", 15 * DAY_MS)
        page.reload()
        page.wait_for_timeout(4000)
        l2 = lic() or {}
        results["re-validation after 15 days keeps Pro"] = l2.get("status") == "granted" and page.text_content("#plan").strip() == "Pro"
        results["re-validation refreshed the timestamp"] = time.time() * 1000 - (l2.get("validatedAt") or 0) < 60_000

        # 4. Deactivate gives the activation back
        page.click("#deactivate")
        page.wait_for_function("() => document.getElementById('plan').textContent.trim() === 'Free'", timeout=20000)
        results["deactivate → back to Free, key removed"] = lic() is None

        # 5. The freed activation can be used again, then released again
        msg = try_key(KEY)
        l3 = lic() or {}
        results["re-activation after deactivate works"] = l3.get("status") == "granted" and l3.get("activationId") not in (None, l1.get("activationId"))
        page.click("#deactivate")
        page.wait_for_function("() => document.getElementById('plan').textContent.trim() === 'Free'", timeout=20000)
        results["second deactivate leaves nothing stored"] = lic() is None
        ctx.close()

    print("key:", masked(KEY))
    for k, v in results.items():
        print(("PASS " if v else "FAIL ") + k)
    print("hosts contacted:", json.dumps(sorted(hosts)))
    if not all(results.values()):
        sys.exit(1)


if __name__ == "__main__":
    main()
