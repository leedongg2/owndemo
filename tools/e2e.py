"""End-to-end test: load the extension in Chrome, record a flow on a local test app, export, and check the results."""
import base64
import hashlib
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import time
import zipfile

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
# OD_EXT_DIR=<unpacked dir> tests another build, e.g. the CRX the Chrome Web Store serves.
EXT = pathlib.Path(os.environ.get("OD_EXT_DIR", ROOT / "ext"))
BUILD = ROOT / "build" / "test-ext"
PROFILE = ROOT / "build" / "profile"
DPR = float(os.environ.get("OD_DPR", "1"))  # e.g. OD_DPR=2 to test a high-DPI screen
OUT = ROOT / "test" / ("out" if DPR == 1 else f"out-dpr{DPR:g}")
APP = ROOT / "test" / "app"
PORT = 8765

errors = []


def log(*a):
    print(*a, flush=True)


def prepare():
    shutil.rmtree(BUILD, ignore_errors=True)
    shutil.rmtree(PROFILE, ignore_errors=True)
    shutil.copytree(EXT, BUILD)
    m = json.loads((BUILD / "manifest.json").read_text())
    m["host_permissions"] = ["<all_urls>"]  # the test grants access up front; real users grant it at first recording
    (BUILD / "manifest.json").write_text(json.dumps(m, indent=2))
    OUT.mkdir(parents=True, exist_ok=True)


def watch(page, name):
    page.on("console", lambda m: m.type == "error" and errors.append(
        f"[{name}] console: {m.text}" + (f" ({m.location.get('url')})" if m.location.get("url") else "")))
    page.on("pageerror", lambda e: errors.append(f"[{name}] pageerror: {e}"))


def record(ctx, sw):
    page = ctx.new_page()
    watch(page, "app")
    page.goto(f"http://127.0.0.1:{PORT}/index.html")
    page.bring_to_front()
    tab_id = sw.evaluate(f"async () => (await chrome.tabs.query({{url: 'http://127.0.0.1:{PORT}/*'}}))[0].id")
    r = sw.evaluate(f"async () => OD.startRecording({tab_id})")
    assert r["ok"], r
    page.wait_for_timeout(900)

    page.click("#newBtn", delay=110)
    page.wait_for_timeout(700)
    page.click("#name", delay=110)
    page.keyboard.type("Sam Rivera", delay=20)
    page.click("#email", delay=110)
    page.keyboard.type("sam@company.com", delay=20)
    page.click("#plan", delay=110)
    page.keyboard.press("ArrowDown")
    page.keyboard.press("Enter")
    page.wait_for_timeout(700)
    page.click("#saveBtn", delay=110)
    page.wait_for_timeout(800)
    # The link carries a token-like query and fragment: exports must keep only the path.
    page.evaluate("() => { document.getElementById('settingsLink').href = 'settings.html?session=e2e-secret-q#access_token=e2e-secret-h'; }")
    page.click("#settingsLink", delay=110)
    page.wait_for_load_state("load")
    page.wait_for_timeout(1500)
    page.click("#deal", delay=110)
    page.wait_for_timeout(700)
    page.click("#billingTab", delay=110)
    page.wait_for_timeout(700)
    page.click("#saveSettings", delay=110)
    page.wait_for_timeout(1000)

    with ctx.expect_page() as ed_info:
        res = sw.evaluate("async () => OD.stopRecording({openEditor: true})")
    assert res["ok"], res
    editor = ed_info.value
    watch(editor, "editor")
    editor.set_viewport_size({"width": 1280, "height": 800})
    editor.wait_for_load_state("load")
    wait_ready(editor)
    return page, editor


def record_compose(ctx, sw):
    """Second recording: rich-text editors and a chat box that empties itself when a message is sent."""
    page = ctx.new_page()
    watch(page, "compose")
    page.goto(f"http://127.0.0.1:{PORT}/compose.html")
    page.bring_to_front()
    tab_id = sw.evaluate(f"async () => (await chrome.tabs.query({{url: 'http://127.0.0.1:{PORT}/compose.html'}}))[0].id")
    r = sw.evaluate(f"async () => OD.startRecording({tab_id})")
    assert r["ok"], r
    page.wait_for_timeout(900)
    page.click("#msg", delay=110)
    page.keyboard.type("Thanks, see you Monday", delay=20)
    page.keyboard.press("Enter")  # the page sends the message and empties the box
    page.wait_for_timeout(700)
    page.keyboard.type("Sending the deck now", delay=20)
    page.keyboard.press("Enter")
    page.wait_for_timeout(700)
    page.click("#todo", delay=110)
    page.keyboard.type("Buy milk", delay=20)
    page.keyboard.press("Enter")  # the page adds the task and empties the box
    page.wait_for_timeout(700)
    page.keyboard.type("Write the report", delay=20)
    page.keyboard.press("Enter")
    page.wait_for_timeout(700)
    page.click("#todos li:first-child input", delay=110)
    page.wait_for_timeout(700)
    page.click("#notes", delay=110)
    page.keyboard.type(" Done.", delay=20)
    page.click("#summary", delay=110)
    page.wait_for_timeout(700)
    page.click("#doneBtn", delay=110)
    page.wait_for_timeout(900)
    # Three quick clicks that each move a single-page app to a new address: the screenshots wait for
    # Chrome's capture limit (about two a second), so the later ones show a page that moved on.
    for _ in range(3):
        page.click("#nextPage", delay=10)
        page.wait_for_timeout(430)
    page.wait_for_timeout(2200)
    # With another tab on screen, a step from the recorded tab must not get a screenshot of that tab.
    probe = sw.evaluate(f"""async () => {{
        const rec = await chrome.tabs.get({tab_id});
        const other = await chrome.tabs.create({{url: 'about:blank', active: true, windowId: rec.windowId}});
        await new Promise((r) => setTimeout(r, 400));
        const [res] = await chrome.scripting.executeScript({{target: {{tabId: {tab_id}}}, func: () =>
            chrome.runtime.sendMessage({{type: 'od-step', titleText: 'Hidden tab probe', point: {{x: 10, y: 10}},
                viewport: {{w: innerWidth, h: innerHeight, dpr: 1}}, url: location.href, pageTitle: document.title, sig: 'probe'}})
        }});
        await chrome.tabs.remove(other.id);
        await chrome.tabs.update({tab_id}, {{active: true}});
        return res.result;
    }}""")
    page.bring_to_front()
    page.wait_for_timeout(600)
    with ctx.expect_page() as ed_info:
        res = sw.evaluate("async () => OD.stopRecording({openEditor: true})")
    assert res["ok"], res
    editor = ed_info.value
    watch(editor, "editor-compose")
    editor.wait_for_load_state("load")
    wait_ready(editor)
    steps = editor.evaluate("() => window.__od.state()")["steps"]
    editor.close()
    page.close()
    return steps, probe


def record_components(ctx, sw):
    """Third recording: every control lives inside a web component (shadow DOM), like apps built with
    Lit, Shoelace, Material Web, Ionic or Salesforce components."""
    page = ctx.new_page()
    watch(page, "components")
    page.goto(f"http://127.0.0.1:{PORT}/components.html")
    page.bring_to_front()
    tab_id = sw.evaluate(f"async () => (await chrome.tabs.query({{url: 'http://127.0.0.1:{PORT}/components.html'}}))[0].id")
    r = sw.evaluate(f"async () => OD.startRecording({tab_id})")
    assert r["ok"], r
    page.wait_for_timeout(900)
    # Playwright's CSS selectors reach into open shadow roots, like a real click does.
    page.click("#saveDraft button", delay=110)  # label slotted into the component's button
    page.wait_for_timeout(700)
    page.click("#trash button", delay=110)  # icon-only button named by aria-label inside the component
    page.wait_for_timeout(700)
    page.click("#project input", delay=110)  # <label> and <input> both inside the component
    page.keyboard.type("Website redesign", delay=20)
    page.click("#city input", delay=110)  # only the outer element carries the name
    page.keyboard.type("Lisbon", delay=20)
    page.click("#region select", delay=110)
    page.keyboard.press("ArrowDown")
    page.keyboard.press("Enter")
    page.wait_for_timeout(700)
    page.click("#pw input", delay=110)
    page.keyboard.type("hunter2-correct-horse", delay=20)
    page.click("#updates input", delay=110)  # the box itself
    page.wait_for_timeout(700)
    page.click("#terms span", delay=110)  # the slotted label text next to the box
    page.wait_for_timeout(700)
    page.click("#publish button", delay=110)  # a component inside another component
    page.wait_for_timeout(700)
    page.click("#archive", delay=110)  # closed shadow root: only the outer element is visible
    page.wait_for_timeout(900)
    with ctx.expect_page() as ed_info:
        res = sw.evaluate("async () => OD.stopRecording({openEditor: true})")
    assert res["ok"], res
    editor = ed_info.value
    watch(editor, "editor-components")
    editor.wait_for_load_state("load")
    wait_ready(editor)
    steps = editor.evaluate("() => window.__od.state()")["steps"]
    editor.close()
    page.close()
    return steps


def wait_ready(editor):
    for _ in range(100):
        if editor.evaluate("() => !!(window.__od && window.__od.ready)"):
            break
        time.sleep(0.1)
    editor.evaluate("async () => { await window.__od.ready }")


def blob_b64(editor, expr):
    return editor.evaluate(
        f"""async () => {{
            const b = await {expr};
            const buf = new Uint8Array(await b.arrayBuffer());
            let s = ''; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
            return btoa(s);
        }}"""
    )


def export_all(editor, tag):
    state = editor.evaluate("() => window.__od.state()")
    (OUT / f"{tag}-state.json").write_text(json.dumps(state, indent=2, ensure_ascii=False))
    demo = editor.evaluate("() => window.__od.demoHTML()")
    (OUT / f"{tag}-demo.html").write_text(demo)
    guide = editor.evaluate("() => window.__od.guideHTML()")
    (OUT / f"{tag}-guide.html").write_text(guide)
    zb = base64.b64decode(blob_b64(editor, "window.__od.markdownZip()"))
    (OUT / f"{tag}-markdown.zip").write_bytes(zb)
    return state, demo, guide


def view_demo(ctx, tag, clicks=3):
    p = ctx.new_page()
    watch(p, f"demo-{tag}")
    p.set_viewport_size({"width": 1100, "height": 760})
    p.goto((OUT / f"{tag}-demo.html").as_uri())
    p.wait_for_timeout(600)
    p.screenshot(path=str(OUT / f"{tag}-demo-0.png"))
    p.click("#next")  # Start
    p.wait_for_timeout(400)
    for i in range(1, clicks + 1):
        p.screenshot(path=str(OUT / f"{tag}-demo-{i}.png"))
        if p.is_visible("#hs"):
            p.click("#hs")
        else:
            p.click("#next")
        p.wait_for_timeout(400)
    count = p.text_content("#cnt")
    # narrow viewport check
    p.set_viewport_size({"width": 420, "height": 700})
    p.wait_for_timeout(300)
    p.screenshot(path=str(OUT / f"{tag}-demo-narrow.png"))
    p.close()
    return count


def main():
    prepare()
    srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1"], cwd=APP,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(0.8)
    try:
        with sync_playwright() as p:
            ctx = p.chromium.launch_persistent_context(
                str(PROFILE),
                executable_path="/usr/bin/google-chrome",
                headless=False,
                args=["--headless=new", f"--disable-extensions-except={BUILD}", f"--load-extension={BUILD}",
                      "--no-first-run", "--no-default-browser-check"]
                     + ([f"--force-device-scale-factor={DPR:g}"] if DPR != 1 else []),
                viewport={"width": 1280, "height": 800},
                device_scale_factor=DPR,
            )
            log("device scale factor:", DPR)
            sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker", timeout=15000)
            ext_id = sw.url.split("/")[2]
            log("extension id:", ext_id)
            time.sleep(1.0)
            for pg in list(ctx.pages):
                if "welcome.html" in pg.url:
                    pg.set_viewport_size({"width": 1280, "height": 800})
                    pg.screenshot(path=str(OUT / "welcome.png"))
                    pg.close()

            app, editor = record(ctx, sw)
            state, demo, guide = export_all(editor, "free")
            steps = state["steps"]
            log(f"steps recorded: {len(steps)}")
            for s in steps:
                log(f"  {s['order']:>2}. [{s['kind']}] {s['title']}  sensitive={len(s.get('sensitive') or [])} pw={len(s.get('passwords') or [])}")
            editor.screenshot(path=str(OUT / "editor-free.png"))
            upsell_buy = editor.text_content("#buy") or ""
            upsell_text = editor.text_content("#upsell") or ""
            # select a step with sensitive data and screenshot
            idx = next((i for i, s in enumerate(steps) if s.get("sensitive")), 1)
            editor.evaluate(f"() => document.querySelectorAll('.sitem')[{idx}].click()")
            editor.wait_for_timeout(400)
            editor.screenshot(path=str(OUT / "editor-sensitive.png"))

            log("free demo counter after clicks:", view_demo(ctx, "free"))

            # Pro: fake a validated license, enable branding + CTA, re-export
            editor.evaluate("""async () => {
                await chrome.storage.local.set({'od-license': {key: 'TEST-KEY-0000', status: 'granted', validatedAt: Date.now()}});
            }""")
            editor.reload()
            wait_ready(editor)
            editor.fill("#ctaLabel", "Start free trial")
            editor.fill("#ctaUrl", "https://example.com/signup")
            editor.evaluate("() => { const a = document.getElementById('accent'); a.value = '#0ea5e9'; a.dispatchEvent(new Event('input')); }")
            editor.wait_for_timeout(600)
            editor.screenshot(path=str(OUT / "editor-pro.png"))
            state2, demo2, guide2 = export_all(editor, "pro")
            log("pro demo counter after clicks:", view_demo(ctx, "pro", clicks=len(steps)))

            # Rating request: counts exports, never asks unpacked installs, links to the store page of this ID
            rate = editor.evaluate("""async () => {
                await chrome.storage.local.remove('od-rate');
                const asks = [];
                for (let i = 0; i < 4; i++) asks.push(await window.__od.noteExport());
                const st = (await chrome.storage.local.get('od-rate'))['od-rate'];
                window.__od.showRatePrompt();
                const a = document.querySelector('.rate a');
                return { asks, exports: st.exports, href: a && a.href, id: chrome.runtime.id };
            }""")
            editor.wait_for_timeout(300)
            editor.screenshot(path=str(OUT / "editor-rate.png"))

            # ---- Security ----
            # Page text that looks like HTML or Markdown stays plain text in every export.
            evil = "<img src=x onerror=window.__pwned=1>[Docs](javascript:alert(1)){x}"
            editor.evaluate("() => document.querySelectorAll('.sitem')[1].click()")
            editor.wait_for_timeout(200)
            editor.fill("#stepTitle", evil)
            editor.wait_for_timeout(500)
            _, demo3, guide3 = export_all(editor, "sec")
            md = zipfile.ZipFile(OUT / "sec-markdown.zip").read("README.md").decode()

            # A script slipped into an exported demo is blocked by the file's CSP; the demo keeps working.
            (OUT / "sec-demo-injected.html").write_text(demo3.replace("</body>", "<script>window.__pwned=1</script></body>"))
            pg = ctx.new_page()
            csp_msgs = []
            pg.on("console", lambda m: csp_msgs.append(m.text) if m.type == "error" else None)
            pg.goto((OUT / "sec-demo-injected.html").as_uri())
            pg.wait_for_timeout(500)
            pwned = pg.evaluate("() => window.__pwned === 1")
            first_count = pg.text_content("#cnt")
            pg.click("#next")
            pg.wait_for_timeout(300)
            shown = pg.text_content("#tt")
            pg.close()

            # The editor's preview still renders inside the sandboxed page.
            editor.click("#preview")
            preview_count = editor.frame_locator("iframe.preview").locator("#cnt").text_content(timeout=8000)
            editor.click("#modalClose")

            # Content scripts (they run inside web pages) can't drive recordings or read stored data.
            probe = sw.evaluate(f"""async () => {{
                const [tab] = await chrome.tabs.query({{url: 'http://127.0.0.1:{PORT}/*'}});
                const [r] = await chrome.scripting.executeScript({{target: {{tabId: tab.id}}, func: async () => {{
                    let msg, store;
                    try {{ msg = await chrome.runtime.sendMessage({{type: 'od-state'}}); }} catch (e) {{ msg = 'threw: ' + e.message; }}
                    try {{ const v = await chrome.storage.local.get('od-license'); store = 'readable ' + JSON.stringify(Object.keys(v)); }} catch (e) {{ store = 'blocked'; }}
                    return {{ msg, store }};
                }}}});
                return r.result;
            }}""")
            snippet = editor.evaluate("() => window.__od.embedSnippet('x-demo.html')")
            log("content-script probe:", probe)

            # Rich-text editors, a chat box, and a step that arrives while another tab is on screen.
            csteps, hidden_probe = record_compose(ctx, sw)
            ctitles = [s["title"] for s in csteps]
            log(f"compose steps recorded: {len(csteps)}")
            for s in csteps:
                log(f"  {s['order']:>2}. [{s['kind']}] {s['title']}" + ("  (needs review)" if s.get("needsReview") else ""))
            log("hidden-tab probe:", hidden_probe)

            # Web components: controls inside shadow roots.
            wsteps = record_components(ctx, sw)
            wtitles = [s["title"] for s in wsteps]
            log(f"web-component steps recorded: {len(wsteps)}")
            for s in wsteps:
                log(f"  {s['order']:>2}. [{s['kind']}] {s['title']}  sensitive={len(s.get('sensitive') or [])} pw={len(s.get('passwords') or [])}")

            def csp_of(html):
                m = re.search(r'<meta http-equiv="Content-Security-Policy" content="([^"]+)">', html)
                return m.group(1) if m else ""

            def script_hash(html):
                m = re.search(r"<script>(.*?)</script>", html, re.S)
                return "sha256-" + base64.b64encode(hashlib.sha256(m.group(1).encode()).digest()).decode() if m else "none"

            checks = {
                "free badge present": "Made with OwnDemo" in demo,
                "pro badge removed": "Made with OwnDemo" not in demo2,
                "pro accent applied": "#0ea5e9" in demo2,
                "pro cta present": "Start free trial" in demo2,
                "free has no cta": 'id="cta"' not in demo,
                "guide has steps": guide.count('class="step"') == len(steps),
                "no raw api key in titles": all("sk_live" not in s["title"] for s in steps),
                "typed email hidden": not any("sam@company.com" in s["title"] for s in steps),
                "link click recorded": any(s["title"] == "Click “Settings”" for s in steps),
                "start step scanned": bool(steps[0].get("sensitive")),
                "markdown zip valid": __import__("zipfile").ZipFile(OUT / "free-markdown.zip").testzip() is None,
                "rating request counts exports": rate["exports"] == 4,
                "rating request never asks unpacked installs": not any(rate["asks"]),
                "rating link points at this item's reviews": rate["href"] == f"https://chromewebstore.google.com/detail/{rate['id']}/reviews",
                "upsell shows price and guarantee": upsell_buy == "Get Pro ($29 once)" and "14-day money-back guarantee" in upsell_text,
                "typing in a rich-text editor recorded": "Fill in “Notes”" in ctitles,
                "chat message kept after the box empties": "Type “Thanks, see you Monday” in “Message” and press Enter" in ctitles,
                "each sent chat message gets its own step": "Type “Sending the deck now” in “Message” and press Enter" in ctitles,
                "each task added with Enter gets its own step": "Type “Buy milk” in “Add a task” and press Enter" in ctitles
                and "Type “Write the report” in “Add a task” and press Enter" in ctitles,
                "a page emptying a field is not typing": not any(t.startswith("Fill in “Add a task”") for t in ctitles),
                "checkbox named by the text next to it": "Check “Buy milk”" in ctitles,
                "quick clicks are all recorded": sum(s["title"] == "Click “Next page”" for s in csteps) == 3,
                "screenshot taken after the page moved on is flagged, without a hotspot": any(
                    s["title"] == "Click “Next page”" and s.get("needsReview") for s in csteps)
                and all(s.get("hideHotspot") for s in csteps if s.get("needsReview")),
                "editor text never becomes a field name": "Click the text field" in ctitles
                and not any("maria.lopez" in t or "enewal" in t for t in ctitles),
                "no screenshot while another tab is on screen": isinstance(hidden_probe, dict)
                and hidden_probe.get("reason") == "tab not on screen" and "Hidden tab probe" not in ctitles,
                "demo CSP allows only its own player": csp_of(demo3).startswith("default-src 'none'") and f"'{script_hash(demo3)}'" in csp_of(demo3),
                "guide CSP allows no scripts": csp_of(guide3).startswith("default-src 'none'") and "script-src" not in csp_of(guide3) and "<script" not in guide3,
                "demo player is ASCII-only": all(ord(c) < 128 for c in re.search(r"<script>(.*?)</script>", demo3, re.S).group(1)),
                "CSP blocks a slipped-in script": not pwned and any("Content Security Policy" in m for m in csp_msgs),
                "demo runs under its CSP": (first_count or "").startswith("1 /"),
                "page text shown as text in demo": shown == evil,
                "page text escaped in guide": "&lt;img src=x onerror" in guide3 and "<img src=x" not in guide3,
                "page text escaped in markdown": "&lt;img src=x onerror" in md and "\\[Docs\\](javascript" in md and "<img src=x" not in md,
                "markdown also compiles as MDX (Docusaurus)": "\\{x\\}" in md and "{x}" not in md.replace("\\{x\\}", ""),
                "exports drop URL query and fragment": all("e2e-secret" not in x for x in (demo, guide, demo2, guide2, demo3, guide3, md)),
                "exports keep the page path": "/settings.html" in demo and "/settings.html" in guide,
                "preview renders in the sandbox": (preview_count or "").startswith("1 /"),
                "content scripts can't drive recordings": isinstance(probe["msg"], dict) and probe["msg"].get("error") == "not allowed",
                "content scripts can't read stored data": probe["store"] == "blocked",
                "embed snippet sandboxes the iframe": 'sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"' in snippet,
                "web components: buttons named by their slotted text or aria-label": all(
                    t in wtitles for t in ("Click “Save draft”", "Click “Delete”", "Click “Publish”", "Click “Archive”")),
                "web components: typing recorded and named": any(t in wtitles for t in ("Type “Website redesign” in “Project name”", "Fill in “Project name”"))
                and any(t in wtitles for t in ("Type “Lisbon” in “City”", "Fill in “City”")),
                "web components: dropdown choice recorded": "Select “Asia” in “Region”" in wtitles,
                "web components: checkboxes named, from the box or its label text": "Check “Email me updates”" in wtitles
                and "Check “I accept the terms”" in wtitles,
                "web components: password field masked in every screenshot": "Enter your password in “Password”" in wtitles
                and all(len(s.get("passwords") or []) >= 1 for s in wsteps) and not any("hunter2" in t for t in wtitles),
                "web components: text inside them is found for blurring": all(len(s.get("sensitive") or []) >= 1 for s in wsteps),
            }
            for k, v in checks.items():
                log(("PASS " if v else "FAIL ") + k)
            ctx.close()
    finally:
        srv.terminate()
    if errors:
        log("ERRORS:")
        for e in errors:
            log("  ", e)
    else:
        log("no console errors")


if __name__ == "__main__":
    main()
