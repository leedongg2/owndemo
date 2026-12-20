"""Real screens for the promo images, recorded with the extension at device scale 2 so that crops stay
sharp on phones. Same Acme CRM flow as make_assets.py, but it writes store/promo/raw/ only and never
touches the site's demo files.

Also captures the Pro popup styles from 0.2.0 on the same step: light with a logo, a bold color, and
see-through. Next to each demo screenshot it writes where the popup and the hotspot are (CSS pixels),
so render_promo.py can crop around them.
"""
import json
import pathlib
import sys
import time

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import e2e  # noqa: E402
import make_assets as ma  # noqa: E402

ROOT = e2e.ROOT
RAW = ROOT / "store" / "promo" / "raw"
TMP = ROOT / "build" / "promo-tmp"
HOST = ma.HOST
DPR = 2
DEMO_VIEW = {"width": 1180, "height": 780}

# Acme's own colors (test/app/app.css): navy sidebar, sky diamond, blue buttons.
LOGO_JS = """async (kind) => {
    const c = new OffscreenCanvas(240, 240), x = c.getContext('2d');
    const diamond = (color) => { x.fillStyle = color; x.beginPath(); x.moveTo(120, 52); x.lineTo(188, 120); x.lineTo(120, 188); x.lineTo(52, 120); x.closePath(); x.fill(); };
    if (kind === 'square') { x.fillStyle = '#0f172a'; x.beginPath(); x.roundRect(0, 0, 240, 240, 52); x.fill(); diamond('#38bdf8'); }
    else { x.fillStyle = '#38bdf8'; x.beginPath(); x.arc(120, 120, 120, 0, Math.PI * 2); x.fill(); diamond('#ffffff'); }
    const f = new File([await c.convertToBlob({type: 'image/png'})], 'acme-logo.png', {type: 'image/png'});
    return window.__od.pictureDataURL(f);
}"""

STYLES = {
    "light": {"bg": "#ffffff", "opacity": 1, "shape": "square", "logo": "square", "accent": "#2563EB"},
    "bold": {"bg": "#fde047", "opacity": 1, "shape": "square", "logo": None, "accent": "#111827"},
    "glass": {"bg": "#0f172a", "opacity": 0.75, "shape": "circle", "logo": "circle", "accent": "#2563EB"},
}

RECTS_JS = """() => {
    const r = (el) => { if (!el || el.offsetParent === null) return null; const q = el.getBoundingClientRect(); return {x: q.left, y: q.top, w: q.width, h: q.height}; };
    return {tip: r(document.getElementById('tip')), hs: r(document.getElementById('hs')), stage: r(document.getElementById('stage')),
            count: (document.getElementById('cnt') || {}).textContent || ''};
}"""


def boxes(page, name, selectors):
    """Bounding boxes (CSS pixels) of the parts of a screen that the promo images crop to."""
    found = {k: page.locator(sel).first.bounding_box() for k, sel in selectors.items()}
    (RAW / f"{name}.json").write_text(json.dumps(found, indent=2))


def set_accent(editor, value):
    editor.evaluate("(v) => { const a = document.getElementById('accent'); a.value = v; a.dispatchEvent(new Event('input')); }", value)
    editor.wait_for_timeout(600)


def shoot_demo(ctx, html, name):
    """Open an exported demo, go to step 3 (the "Full name" field) and save the screen and positions."""
    path = TMP / f"{name}.html"
    path.write_text(html)
    p = ctx.new_page()
    e2e.watch(p, name)
    p.set_viewport_size(DEMO_VIEW)
    p.goto(path.as_uri())
    p.wait_for_timeout(600)
    p.click("#next")
    p.wait_for_timeout(400)
    p.click("#hs")
    p.wait_for_timeout(700)
    rects = p.evaluate(RECTS_JS)
    assert rects["count"].replace(" ", "") == "3/8", rects["count"]
    p.screenshot(path=str(RAW / f"{name}.png"))
    (RAW / f"{name}.json").write_text(json.dumps(rects, indent=2))
    p.close()
    return rects


def main():
    e2e.prepare()
    RAW.mkdir(parents=True, exist_ok=True)
    TMP.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        ctx = p.chromium.launch_persistent_context(
            str(e2e.PROFILE), executable_path="/usr/bin/google-chrome", headless=False,
            args=["--headless=new", f"--disable-extensions-except={e2e.BUILD}", f"--load-extension={e2e.BUILD}",
                  "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", f"--force-device-scale-factor={DPR}"],
            viewport={"width": 1280, "height": 800}, device_scale_factor=DPR,
        )
        ctx.route(f"{HOST}/**", ma.serve_app)
        sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker", timeout=15000)
        time.sleep(1.0)
        for pg in list(ctx.pages):
            if "welcome.html" in pg.url:
                pg.close()

        # Pro, so the screens show auto-blur and the popup style controls.
        sw.evaluate("""async () => {
            await chrome.storage.local.set({'od-license': {key: 'OWNER-DEMO', status: 'granted', validatedAt: Date.now()}});
            await chrome.storage.local.set({'od-settings': {maskTyped: false, autoRedact: true, accent: '#C93F25', ctaLabel: 'Get OwnDemo', ctaUrl: 'https://owndemo.cloud/#pricing'}});
        }""")

        page = ctx.new_page()
        e2e.watch(page, "app")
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
        e2e.watch(editor, "editor")
        editor.set_viewport_size({"width": 1280, "height": 800})
        editor.wait_for_load_state("load")
        e2e.wait_ready(editor)

        edits = [
            ("Welcome to Acme CRM", "This is a sample CRM. Click the red dot to go to the next step."),
            (None, "Opens a short form. Nothing is saved until you press Save."),
            (None, "Use the customer's full name. It appears on every invoice."),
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
        assert len(editor.evaluate("() => window.__od.state().steps")) == 8

        # Editor on step 2 (the contacts table, emails auto-blurred), then with the export menu open.
        editor.evaluate("() => document.querySelectorAll('.sitem')[1].click()")
        editor.wait_for_timeout(600)
        editor.screenshot(path=str(RAW / "editor.png"))
        boxes(editor, "editor", {"steps": "#steps", "stage": "#stagebox", "privacy": "aside.side .card", "side": "aside.side"})
        editor.evaluate("() => document.getElementById('exportBtn').click()")
        editor.wait_for_timeout(400)
        editor.screenshot(path=str(RAW / "editor-export.png"))
        boxes(editor, "editor-export", {"menu": "#exportMenu", "button": "#exportBtn"})
        editor.keyboard.press("Escape")
        editor.evaluate("() => document.body.click()")
        editor.wait_for_timeout(300)

        # Default demo (what everyone gets) and the written guide.
        shoot_demo(ctx, editor.evaluate("() => window.__od.demoHTML()"), "demo")
        gpath = TMP / "guide.html"
        gpath.write_text(editor.evaluate("() => window.__od.guideHTML()"))
        gv = ctx.new_page()
        e2e.watch(gv, "guide")
        gv.set_viewport_size({"width": 1000, "height": 1300})
        gv.goto(gpath.as_uri())
        gv.wait_for_timeout(600)
        gv.screenshot(path=str(RAW / "guide.png"))
        gv.close()

        # Pro popup styles (0.2.0), one export each.
        logos = {k: editor.evaluate(LOGO_JS, k) for k in ("square", "circle")}
        for name, st in STYLES.items():
            pop = {"bg": st["bg"], "opacity": st["opacity"], "shape": st["shape"], "image": logos[st["logo"]] if st["logo"] else ""}
            editor.evaluate("async (pop) => { await window.__od.setPopupRaw(pop); }", pop)
            set_accent(editor, st["accent"])
            rects = shoot_demo(ctx, editor.evaluate("() => window.__od.demoHTML()"), f"demo-{name}")
            print(name, rects["tip"], rects["hs"])

        # Editor with the popup card in view and the light style previewed on step 3.
        light = STYLES["light"]
        editor.evaluate("async (pop) => { await window.__od.setPopupRaw(pop); }",
                        {"bg": light["bg"], "opacity": light["opacity"], "shape": light["shape"], "image": logos["square"]})
        set_accent(editor, light["accent"])
        editor.evaluate("() => document.querySelectorAll('.sitem')[2].click()")
        editor.wait_for_timeout(600)
        editor.locator("#popupCard").scroll_into_view_if_needed()
        editor.wait_for_timeout(300)
        editor.screenshot(path=str(RAW / "editor-popup.png"))
        editor.locator("#popupCard").screenshot(path=str(RAW / "popup-card.png"))
        boxes(editor, "editor-popup", {"tipprev": ".tipprev", "card": "#popupCard", "stage": "#stagebox", "steps": "#steps"})

        # The extension's toolbar popup.
        ext_id = sw.url.split("/")[2]
        pop = ctx.new_page()
        pop.set_viewport_size({"width": 320, "height": 420})
        pop.goto(f"chrome-extension://{ext_id}/popup.html")
        pop.wait_for_timeout(600)
        pop.screenshot(path=str(RAW / "popup.png"))
        ctx.close()
    if e2e.errors:
        print("\n".join(e2e.errors))
        raise SystemExit("console errors during capture")
    print("promo raws written to", RAW)


if __name__ == "__main__":
    main()
