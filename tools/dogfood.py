"""Dogfood run: record real public web apps with the extension, export, and save contact sheets for review.

    python3 tools/dogfood.py                  # every scenario
    python3 tools/dogfood.py todomvc mdn      # some of them

saucedemo is listed last: in this sandbox its cart stops working after login even without the
extension (checked 2026-12-16), so treat a failure there as the site's, not ours.

Needs network access to the sites. Writes test/dogfood/<scenario>-state.json, -demo.html, -guide.html,
-markdown.zip and -sheet.png (each step's screenshot with its hotspot and target box drawn on it).
Uses the same harness as tools/e2e.py (OD_EXT_DIR works here too).
"""
import base64
import io
import json
import re
import subprocess
import sys
import time

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

sys.path.insert(0, str(__import__("pathlib").Path(__file__).resolve().parent))
import e2e  # noqa: E402

e2e.OUT = e2e.ROOT / "test" / "dogfood"


def start(ctx, sw, url, name):
    page = ctx.new_page()
    e2e.watch(page, name)
    page.goto(url, wait_until="domcontentloaded", timeout=45000)
    page.wait_for_timeout(1800)
    page.bring_to_front()
    tab_id = sw.evaluate("async () => (await chrome.tabs.query({active: true, lastFocusedWindow: true}))[0].id")
    r = sw.evaluate(f"async () => OD.startRecording({tab_id})")
    assert r["ok"], r
    page.wait_for_timeout(900)
    return page


def stop(ctx, sw, name):
    with ctx.expect_page() as ed_info:
        res = sw.evaluate("async () => OD.stopRecording({openEditor: true})")
    assert res["ok"], res
    editor = ed_info.value
    e2e.watch(editor, f"editor-{name}")
    editor.set_viewport_size({"width": 1280, "height": 800})
    editor.wait_for_load_state("load")
    e2e.wait_ready(editor)
    return editor


def todomvc(ctx, sw):
    p = start(ctx, sw, "https://todomvc.com/examples/react/dist/", "todomvc")
    box = p.locator('.new-todo, [data-testid="text-input"]').first
    box.click(delay=110)
    p.keyboard.type("Buy milk", delay=30)
    p.keyboard.press("Enter")
    p.wait_for_timeout(700)
    p.keyboard.type("Write the report", delay=30)
    p.keyboard.press("Enter")
    p.wait_for_timeout(700)
    p.locator('.todo-list li .toggle, [data-testid="todo-item-toggle"]').first.click(delay=110)
    p.wait_for_timeout(700)
    p.locator('a[href="#/completed"]').first.click(delay=110)
    p.wait_for_timeout(700)
    p.locator('a[href="#/"]').first.click(delay=110)
    p.wait_for_timeout(900)
    return p


def saucedemo(ctx, sw):
    p = start(ctx, sw, "https://www.saucedemo.com/", "saucedemo")
    p.click("#user-name", delay=110)
    p.keyboard.type("standard_user", delay=25)
    p.click("#password", delay=110)
    p.keyboard.type("secret_sauce", delay=25)  # the site's public demo login, printed on its own page
    p.click("#login-button", delay=110)
    p.wait_for_timeout(1800)
    p.click("#add-to-cart-sauce-labs-backpack", delay=110)
    p.wait_for_timeout(700)
    p.click(".shopping_cart_link", delay=110)
    p.wait_for_timeout(1300)
    p.click("#checkout", delay=110)
    p.wait_for_timeout(1300)
    p.click("#first-name", delay=110)
    p.keyboard.type("Sam", delay=25)
    p.click("#last-name", delay=110)
    p.keyboard.type("Rivera", delay=25)
    p.click("#postal-code", delay=110)
    p.keyboard.type("10001", delay=25)
    p.click("#continue", delay=110)
    p.wait_for_timeout(1500)
    return p


def internet(ctx, sw):
    p = start(ctx, sw, "https://the-internet.herokuapp.com/", "internet")
    p.click('a[href="/checkboxes"]', delay=110)
    p.wait_for_timeout(1500)
    p.locator("#checkboxes input").first.click(delay=110)
    p.wait_for_timeout(600)
    p.go_back()
    p.wait_for_timeout(1500)
    p.click('a[href="/dropdown"]', delay=110)
    p.wait_for_timeout(1500)
    p.click("#dropdown", delay=110)
    p.keyboard.press("ArrowDown")
    p.keyboard.press("ArrowDown")
    p.keyboard.press("Enter")
    p.wait_for_timeout(700)
    p.go_back()
    p.wait_for_timeout(1500)
    p.click('a[href="/dynamic_controls"]', delay=110)
    p.wait_for_timeout(1500)
    p.click("#input-example button", delay=110)
    p.wait_for_selector("#input-example input:enabled", timeout=15000)
    p.wait_for_timeout(500)
    p.click("#input-example input", delay=110)
    p.keyboard.type("hello there", delay=25)
    p.wait_for_timeout(600)
    p.click("#checkbox-example button", delay=110)
    p.wait_for_timeout(4000)
    return p


def mdn(ctx, sw):
    p = start(ctx, sw, "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details", "mdn")
    p.mouse.move(640, 400)
    p.mouse.wheel(0, 1600)  # a real wheel scroll, so the click lands far down the article
    p.wait_for_timeout(1200)
    link = p.evaluate_handle("""() => [...document.querySelectorAll('main a[href^="/en-US/docs/"]')]
        .find(a => { const r = a.getBoundingClientRect(); return r.top > 150 && r.bottom < innerHeight - 80 && r.width > 30; })""")
    if not link.evaluate("a => !!a"):
        raise RuntimeError("no article link on screen after scrolling")
    e2e.log(f"  mdn: clicking “{link.evaluate('a => a.textContent')}” at y={p.evaluate('() => Math.round(scrollY)')}")
    link.as_element().click(delay=110)
    p.wait_for_load_state("load")
    p.wait_for_timeout(1800)
    box = p.locator('input[type="search"]:visible').first
    if box.count():
        box.click(delay=110)
        p.keyboard.type("flexbox", delay=30)
        p.keyboard.press("Enter")
        p.wait_for_timeout(2500)
        e2e.log(f"  mdn: searched, now at {p.url[:80]}")
    else:
        e2e.log("  mdn: no visible search box")
    return p


SCENARIOS = {"todomvc": todomvc, "internet": internet, "mdn": mdn, "saucedemo": saucedemo}


def sheet(tag, state, demo_html):
    m = re.search(r"var S=(\{.*?\});\s*(?:var|\n|</script>)", demo_html, re.S)
    demo = json.loads(m.group(1))["steps"]
    by_title = {}
    for s in state["steps"]:
        by_title.setdefault(s["title"], s)
    thumbs = []
    for i, d in enumerate(demo):
        img = Image.open(io.BytesIO(base64.b64decode(d["src"].split(",", 1)[1]))).convert("RGB")
        W, H = img.size
        dr = ImageDraw.Draw(img)
        st = by_title.get(d["t"]) or {}
        t = st.get("target")
        if t:
            dr.rectangle([t["x"] * W, t["y"] * H, (t["x"] + t["w"]) * W, (t["y"] + t["h"]) * H], outline=(0, 160, 255), width=4)
        for r in (st.get("passwords") or []):
            dr.rectangle([r["x"] * W, r["y"] * H, (r["x"] + r["w"]) * W, (r["y"] + r["h"]) * H], outline=(255, 0, 200), width=3)
        if d.get("x") is not None:
            cx, cy = d["x"] * W, d["y"] * H
            dr.ellipse([cx - 16, cy - 16, cx + 16, cy + 16], outline=(255, 40, 40), width=5)
        dr.rectangle([0, 0, W, 44], fill=(0, 0, 0))
        dr.text((12, 10), f"{i + 1}. {d['t']}"[:110], fill=(255, 255, 255), font_size=24)
        img.thumbnail((640, 400))
        thumbs.append(img)
    cols = 3
    rows = (len(thumbs) + cols - 1) // cols
    out = Image.new("RGB", (cols * 650, rows * 410), (230, 230, 230))
    for i, th in enumerate(thumbs):
        out.paste(th, ((i % cols) * 650 + 5, (i // cols) * 410 + 5))
    path = e2e.OUT / f"{tag}-sheet.png"
    out.save(path)
    return path


def main():
    names = sys.argv[1:] or list(SCENARIOS)
    e2e.prepare()
    with sync_playwright() as pw:
        ctx = pw.chromium.launch_persistent_context(
            str(e2e.PROFILE), executable_path="/usr/bin/google-chrome", headless=False,
            args=["--headless=new", f"--disable-extensions-except={e2e.BUILD}", f"--load-extension={e2e.BUILD}",
                  "--no-first-run", "--no-default-browser-check", "--lang=en-US"],
            viewport={"width": 1280, "height": 800}, locale="en-US")
        sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker", timeout=15000)
        time.sleep(1.0)
        for pg in list(ctx.pages):
            if "welcome.html" in pg.url:
                pg.close()
        for name in names:
            e2e.log(f"== {name}")
            try:
                page = SCENARIOS[name](ctx, sw)
                editor = stop(ctx, sw, name)
                state, demo, guide = e2e.export_all(editor, name)
                for s in state["steps"]:
                    e2e.log(f"  {s['order']:>2}. [{s['kind']}] {s['title']}  target={'y' if s.get('target') else '-'} "
                            f"sensitive={len(s.get('sensitive') or [])} pw={len(s.get('passwords') or [])}")
                e2e.log("  sheet:", sheet(name, state, demo))
                editor.close()
                page.close()
            except Exception as ex:  # keep going; a broken third-party page shouldn't stop the other runs
                e2e.log(f"  FAILED: {type(ex).__name__}: {str(ex)[:300]}")
                st = sw.evaluate("async () => (await chrome.storage.session.get(null))")
                e2e.log(f"  recorder state at failure: {json.dumps(st)[:300]}")
                for pg in list(ctx.pages):
                    if pg.url.startswith("http"):
                        pg.screenshot(path=str(e2e.OUT / f"{name}-failure.png"))
                        e2e.log(f"  failure page: {pg.url}")
                sw.evaluate("async () => OD.discardRecording()")
                for pg in list(ctx.pages):
                    pg.close()
        ctx.close()
    ours = [e for e in e2e.errors if "chrome-extension://" in e or e.startswith("[editor")]
    e2e.log(f"extension errors: {len(ours)}")
    for e in ours[:20]:
        e2e.log("  " + e[:300])


if __name__ == "__main__":
    main()
