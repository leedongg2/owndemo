"""Screens for the guide "A Steps Recorder alternative for web pages", recorded with the extension on a
sample shop (test/app/lamp.html, cart.html) whose order total ignores quantity changes on purpose.

Free plan and default settings, like a new user. Writes the real export to site/sample-bug-report.html
and two pictures to site/img/ (bug-edit.webp, bug-report.webp); store/promo/raw/bug-report.png is the
source for the page's link card (tools/render_promo.py).
"""
import json
import mimetypes
import pathlib
import sys
import time

from PIL import Image
from playwright.sync_api import sync_playwright

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import e2e  # noqa: E402

ROOT = e2e.ROOT
SITE = ROOT / "site"
RAW = ROOT / "store" / "promo" / "raw"
HOST = "https://shop.acme-store.example"
DPR = 2
PAGES = {"/products/desk-lamp": "lamp.html", "/cart": "cart.html"}

TITLE = "Order total ignores a quantity change"
# Step 5 only: everything else keeps the text OwnDemo wrote.
LAST_TITLE = "The order total still says $57.00"
LAST_NOTE = "Expected $97.00: two desk lamps ($80.00), a notebook set ($12.00) and shipping ($5.00). It happens every time."


def serve(route):
    path = route.request.url.split(HOST, 1)[1].split("?")[0]
    f = e2e.APP / PAGES.get(path, path.rsplit("/", 1)[-1])
    if not f.exists():
        route.fulfill(status=404, body="not found")
        return
    body = f.read_bytes().replace(b'href="cart.html"', b'href="/cart"')
    route.fulfill(status=200, body=body, content_type=mimetypes.guess_type(f.name)[0] or "text/html")


def save(im, name, width):
    """Twice the displayed width, so text stays sharp on high-density screens."""
    im = im.convert("RGB").resize((width * 2, round(im.height * width * 2 / im.width)), Image.LANCZOS)
    im.save(SITE / "img" / name, quality=80, method=6)
    print(f"site/img/{name}", im.size, f"{(SITE / 'img' / name).stat().st_size / 1024:.0f} KB, show at {width} x {round(im.height / 2)}")


def main():
    e2e.prepare()
    RAW.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        ctx = p.chromium.launch_persistent_context(
            str(e2e.PROFILE), executable_path="/usr/bin/google-chrome", headless=False,
            args=["--headless=new", f"--disable-extensions-except={e2e.BUILD}", f"--load-extension={e2e.BUILD}",
                  "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", f"--force-device-scale-factor={DPR}"],
            viewport={"width": 1280, "height": 800}, device_scale_factor=DPR,
        )
        ctx.route(f"{HOST}/**", serve)
        sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker", timeout=15000)
        time.sleep(1.0)
        for pg in list(ctx.pages):
            if "welcome.html" in pg.url:
                pg.close()

        page = ctx.new_page()
        e2e.watch(page, "shop")
        page.set_viewport_size({"width": 1280, "height": 600})  # about what a small laptop leaves for a page
        page.goto(f"{HOST}/products/desk-lamp")
        page.bring_to_front()
        tab_id = sw.evaluate(f"async () => (await chrome.tabs.query({{url: '{HOST}/*'}}))[0].id")
        assert sw.evaluate(f"async () => OD.startRecording({tab_id})")["ok"]
        page.wait_for_timeout(900)
        page.click("#add", delay=110)
        page.wait_for_timeout(800)
        page.click("#cartLink", delay=110)
        page.wait_for_load_state("load")
        page.wait_for_timeout(1500)
        page.click("#more", delay=110)
        page.wait_for_timeout(800)
        # On the label, not the amount: the marker would cover the number that's wrong.
        page.click("#total span:first-child", delay=110)
        page.wait_for_timeout(1000)
        with ctx.expect_page() as ed:
            assert sw.evaluate("async () => OD.stopRecording({openEditor: true})")["ok"]
        editor = ed.value
        e2e.watch(editor, "editor")
        editor.set_viewport_size({"width": 1280, "height": 800})
        editor.wait_for_load_state("load")
        e2e.wait_ready(editor)
        recorded = [s["title"] for s in editor.evaluate("() => window.__od.state().steps")]
        print("as recorded:", recorded)

        editor.evaluate("""async ([title, lastTitle, lastNote]) => {
            const st = window.__od.state();
            const { putStep, getStep, putGuide, getGuide } = await import('./db.js');
            const g = await getGuide(st.guide.id);
            g.title = title;
            await putGuide(g);
            const s = await getStep(st.steps[st.steps.length - 1].id);
            s.title = lastTitle;
            s.description = lastNote;
            await putStep(s);
        }""", [TITLE, LAST_TITLE, LAST_NOTE])
        editor.reload()
        e2e.wait_ready(editor)
        steps = editor.evaluate("() => window.__od.state().steps.map((s) => [s.title, s.description || ''])")
        for i, (t, d) in enumerate(steps, 1):
            print(i, t, "|", d)
        assert len(steps) == 5, len(steps)

        editor.evaluate("() => document.querySelectorAll('.sitem')[4].click()")
        editor.wait_for_timeout(700)
        editor.screenshot(path=str(RAW / "bug-editor.png"))
        stage = editor.locator("#stagebox").bounding_box()
        url = editor.get_by_text(f"{HOST}/cart").last.bounding_box()
        box = (stage["x"] - 18, stage["y"] - 14, stage["x"] + stage["width"] + 18, url["y"] + url["height"] + 12)
        save(Image.open(RAW / "bug-editor.png").crop(tuple(round(v * DPR) for v in box)), "bug-edit.webp", 720)

        html = editor.evaluate("() => window.__od.guideHTML()")
        (SITE / "sample-bug-report.html").write_text(html)
        print("site/sample-bug-report.html", f"{len(html.encode()) / 1024:.0f} KB")
        gv = ctx.new_page()
        e2e.watch(gv, "guide")
        gv.set_viewport_size({"width": 1000, "height": 1300})
        gv.goto((SITE / "sample-bug-report.html").as_uri())
        gv.wait_for_timeout(600)
        gv.screenshot(path=str(RAW / "bug-report.png"), full_page=True)
        cards = gv.evaluate("""() => [...document.querySelectorAll('img')].map((i) => {
            let n = i; while (n.parentElement && n.parentElement.querySelectorAll('img').length === 1) n = n.parentElement;
            const r = n.getBoundingClientRect(); return [r.left + scrollX, r.top + scrollY, r.right + scrollX, r.bottom + scrollY];
        })""")
        a, b = cards[3], cards[4]
        (RAW / "bug-report.json").write_text(json.dumps([b[0] - 14, b[1] - 14]))  # where step 5 starts, for the link card
        box = (a[0] - 16, a[1] - 16, b[2] + 16, b[3] + 16)
        save(Image.open(RAW / "bug-report.png").crop(tuple(round(v * DPR) for v in box)), "bug-report.webp", 720)
        ctx.close()


if __name__ == "__main__":
    main()
