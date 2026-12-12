"""Records the landing-page demo with OwnDemo itself, exports it, and captures store screenshots."""
import json
import mimetypes
import pathlib
import sys
import time

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import e2e  # noqa: E402

ROOT = e2e.ROOT
SITE = ROOT / "site"
ASSETS = ROOT / "store"
HOST = "https://app.acme-crm.example"


def serve_app(route):
    path = route.request.url.split(HOST, 1)[1].split("?")[0] or "/"
    if path in ("/", ""):
        path = "/contacts"
    mapping = {"/contacts": "index.html", "/settings": "settings.html"}
    name = mapping.get(path, path.lstrip("/"))
    f = e2e.APP / name
    if not f.exists():
        route.fulfill(status=404, body="not found")
        return
    body = f.read_bytes()
    if name.endswith(".html"):
        body = body.replace(b'href="index.html"', b'href="/contacts"').replace(b'href="settings.html"', b'href="/settings"')
    route.fulfill(status=200, body=body, content_type=mimetypes.guess_type(name)[0] or "text/html")


def main():
    e2e.prepare()
    SITE.mkdir(exist_ok=True)
    ASSETS.mkdir(exist_ok=True)
    with sync_playwright() as p:
        ctx = p.chromium.launch_persistent_context(
            str(e2e.PROFILE), executable_path="/usr/bin/google-chrome", headless=False,
            args=["--headless=new", f"--disable-extensions-except={e2e.BUILD}", f"--load-extension={e2e.BUILD}",
                  "--no-first-run", "--no-default-browser-check", "--hide-scrollbars"],
            viewport={"width": 1280, "height": 800}, device_scale_factor=1,
        )
        ctx.route(f"{HOST}/**", serve_app)
        sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker", timeout=15000)
        time.sleep(1.0)
        for pg in list(ctx.pages):
            if "welcome.html" in pg.url:
                pg.set_viewport_size({"width": 1280, "height": 800})
                pg.wait_for_timeout(300)
                pg.screenshot(path=str(ASSETS / "raw-welcome.png"))
                pg.close()

        # Pro license so the landing demo shows auto-blur, brand color and a CTA
        sw.evaluate("""async () => {
            await chrome.storage.local.set({'od-license': {key: 'OWNER-DEMO', status: 'granted', validatedAt: Date.now()}});
            await chrome.storage.local.set({'od-settings': {maskTyped: false, autoRedact: true, accent: '#6D5DFC', ctaLabel: 'Get OwnDemo — free', ctaUrl: 'https://getowndemo.netlify.app/#pricing'}});
        }""")

        page = ctx.new_page()
        page.goto(f"{HOST}/contacts")
        page.bring_to_front()
        tab_id = sw.evaluate(f"async () => (await chrome.tabs.query({{url: '{HOST}/*'}}))[0].id")
        assert sw.evaluate(f"async () => OD.startRecording({tab_id})")["ok"]
        page.wait_for_timeout(900)
        page.click("#newBtn", delay=110)
        page.wait_for_timeout(700)
        page.click("#name", delay=110)
        page.keyboard.type("Sam Rivera", delay=25)
        page.click("#plan", delay=110)
        page.keyboard.press("ArrowDown")
        page.keyboard.press("Enter")
        page.wait_for_timeout(700)
        page.click("#saveBtn", delay=110)
        page.wait_for_timeout(800)
        page.click("#settingsLink", delay=110)
        page.wait_for_load_state("load")
        page.wait_for_timeout(1500)
        page.click("#deal", delay=110)
        page.wait_for_timeout(700)
        page.click("#saveSettings", delay=110)
        page.wait_for_timeout(1000)
        with ctx.expect_page() as ed:
            assert sw.evaluate("async () => OD.stopRecording({openEditor: true})")["ok"]
        editor = ed.value
        editor.set_viewport_size({"width": 1280, "height": 800})
        editor.wait_for_load_state("load")
        e2e.wait_ready(editor)

        # Polish the copy like a real user would
        edits = [
            ("Welcome to Acme CRM", "This is a sample CRM. Click the glowing dot to go to the next step."),
            (None, "Opens a short form. Nothing is saved until you press Save."),
            (None, "Use the customer's full name — it appears on every invoice."),
            (None, "Growth unlocks pipelines and weekly reports."),
            (None, None),
            ("Open “Settings”", None),
            ("Turn on deal alerts", "Get an email the moment a deal is marked as won."),
            (None, "Done! Your contact is saved and alerts are on."),
        ]
        editor.evaluate("""async (edits) => {
            const st = window.__od.state();
            const { putStep, getStep, putGuide, getGuide } = await import('./db.js');
            const g = await getGuide(st.guide.id);
            g.title = 'Add a contact in Acme CRM';
            await putGuide(g);
            for (let i = 0; i < st.steps.length && i < edits.length; i++) {
                const s = await getStep(st.steps[i].id);
                const [t, d] = edits[i];
                if (t) s.title = t;
                if (d) s.description = d;
                await putStep(s);
            }
        }""", edits)
        editor.reload()
        e2e.wait_ready(editor)
        state = editor.evaluate("() => window.__od.state()")
        for s in state["steps"]:
            print(s["order"], s["title"], "|", s.get("description", ""))

        demo = editor.evaluate("() => window.__od.demoHTML()")
        (SITE / "demo.html").write_text(demo)
        guide = editor.evaluate("() => window.__od.guideHTML()")
        (SITE / "sample-guide.html").write_text(guide)

        # Store screenshots: editor on a step with auto-blur visible
        editor.evaluate("() => document.querySelectorAll('.sitem')[1].click()")
        editor.wait_for_timeout(500)
        editor.screenshot(path=str(ASSETS / "raw-editor.png"))
        editor.evaluate("() => document.getElementById('exportBtn').click()")
        editor.wait_for_timeout(300)
        editor.screenshot(path=str(ASSETS / "raw-editor-export.png"))

        # Popup while idle
        ext_id = sw.url.split("/")[2]
        pop = ctx.new_page()
        pop.set_viewport_size({"width": 320, "height": 420})
        pop.goto(f"chrome-extension://{ext_id}/popup.html")
        pop.wait_for_timeout(600)
        pop.screenshot(path=str(ASSETS / "raw-popup.png"))

        # Demo + guide rendered
        dv = ctx.new_page()
        dv.set_viewport_size({"width": 1180, "height": 780})
        dv.goto((SITE / "demo.html").as_uri())
        dv.wait_for_timeout(500)
        dv.click("#next")
        dv.wait_for_timeout(400)
        dv.click("#hs")
        dv.wait_for_timeout(400)
        dv.screenshot(path=str(ASSETS / "raw-demo.png"))
        gv = ctx.new_page()
        gv.set_viewport_size({"width": 1000, "height": 1300})
        gv.goto((SITE / "sample-guide.html").as_uri())
        gv.wait_for_timeout(500)
        gv.screenshot(path=str(ASSETS / "raw-guide.png"))
        ctx.close()
    print("assets written")


if __name__ == "__main__":
    main()
