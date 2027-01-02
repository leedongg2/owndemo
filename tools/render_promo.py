"""Promo images from the real screens that make_promo_shots.py captures (device scale 2):

  store/promo/social-*.png        carousel for Reddit, LinkedIn, X or Instagram, 1080 x 1350
  store/promo/square-1080.png     one square image for directories and feeds, 1080 x 1080
  site/og/*.png                   link previews for the guides, alternatives and compare pages, 1200 x 630
  store/promo/v0.2.0/*.png        the Pro popup style from 0.2.0: social image, Chrome Web Store
                                  screenshots 2 and 5 (1280 x 800) and Product Hunt slides 2 and 5
                                  (1270 x 760). Hold these until 0.2.0 is live in the store.

Same look as render_store.py: paper, ink, one vermilion accent, Source Serif 4 and IBM Plex Sans.
Plain sentences, no em dashes. Every page is checked for overflowing text, missing fonts and images.
"""
import json
import re
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

import render_store as rs

ROOT = rs.ROOT
RAW = rs.STORE / "promo" / "raw"
OUT = rs.STORE / "promo"
V020 = OUT / "v0.2.0"
OG = rs.SITE / "og"
CROPS = ROOT / "build" / "promo-tmp" / "crops"
ICON = rs.ICON
MUTED, INK2 = "#6f685f", "#3d3934"

EXTRA_CSS = """
.wrap{height:100%;display:flex;flex-direction:column;padding:60px 72px 0}
.top{display:flex;justify-content:space-between;align-items:center}
.top .logo{font-size:27px}.top .logo img{width:44px;height:44px}
.url{font-size:24px;color:#6f685f}
h1.big{font-size:68px;line-height:1.07;margin-top:46px}
p.sub{font-size:31px;line-height:1.4;color:#3d3934;margin-top:22px}
.frame{border:1.5px solid #d9d3c7;border-radius:12px;overflow:hidden;background:#fff}
.frame img{display:block;width:100%}
.bleed{flex:1;margin-top:48px;border-bottom:0;border-bottom-left-radius:0;border-bottom-right-radius:0}
.chip{position:absolute;left:16px;top:14px;background:#1c1a17;color:#faf8f3;font-size:22px;font-weight:600;padding:7px 14px;border-radius:7px}
"""


def page(w, h, body):
    return f"<!doctype html><html><head><meta charset='utf-8'><style>{rs.css(w, h)}{EXTRA_CSS}</style></head><body>{body}</body></html>"


def crop(raw, name, x, y, w, h, scale=2):
    """Cut a region given in CSS pixels out of a 2x screen; returns a file URI."""
    CROPS.mkdir(parents=True, exist_ok=True)
    im = Image.open(RAW / raw).convert("RGB")
    box = tuple(round(v * scale) for v in (x, y, x + w, y + h))
    assert box[2] <= im.width and box[3] <= im.height, (raw, box, im.size)
    path = CROPS / f"{name}.png"
    im.crop(box).save(path)
    return path.as_uri()


def top():
    return f'<div class="top"><div class="logo"><img src="{ICON}">OwnDemo</div><div class="url">owndemo.cloud</div></div>'


def social(title, sub, visual):
    return f'<div class="wrap">{top()}<h1 class="big">{title}</h1><p class="sub">{sub}</p>{visual}</div>'


def bleed(src, pos="top"):
    return f'<div class="frame bleed"><img src="{src}" style="height:100%;object-fit:cover;object-position:{pos}"></div>'


FILE_ICON = """<svg width="58" height="72" viewBox="0 0 58 72" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M4 4h34l16 16v48H4z" fill="#fff" stroke="#1c1a17" stroke-width="3" stroke-linejoin="round"/>
<path d="M38 4v16h16" stroke="#1c1a17" stroke-width="3" stroke-linejoin="round"/>
<text x="29" y="54" text-anchor="middle" font-family="Plex Sans, Arial" font-weight="600" font-size="14" fill="#c93f25">HTML</text></svg>"""


def pricing_box(popup_style, font=22, price=54, pad="30px 34px"):
    pro = ["No OwnDemo link, your brand color", "A call-to-action on the last step", "Auto-blur for emails, cards and API keys"]
    if popup_style:
        pro.append("Popup color, opacity, position and logo")
    free = ["Unlimited demos and guides", "Every export format", "Manual blur, passwords always blurred"]
    col = lambda name, amount, items, extra="": f"""
    <div style="padding:{pad};{extra}">
      <div style="font-weight:600;font-size:{font + 3}px">{name}</div>
      <div class="serif" style="font-size:{price}px;margin:6px 0 14px">{amount}</div>
      <div style="font-size:{font}px;color:{INK2};line-height:1.7">{'<br>'.join(items)}</div>
    </div>"""
    pro_amount = f'<span style="color:{rs.ACCENT}">$29</span> <span style="font:400 {font}px \'Plex Sans\';color:{MUTED}">paid once</span>'
    return (f'<div style="display:grid;grid-template-columns:1fr 1fr;border:1.5px solid {rs.INK};border-radius:10px;background:#fff">'
            f'{col("Free", "$0", free)}{col("Pro", pro_amount, pro, f"border-left:1.5px solid {rs.INK}")}</div>')


def social_price_cards(popup_style):
    pro = ["No OwnDemo link, your brand color", "A call-to-action on the last step", "Auto-blur for emails, cards and API keys"]
    if popup_style:
        pro.append("Popup color, opacity, position and logo")
    free = ["Unlimited demos and guides", "Every export format", "Manual blur, passwords always blurred"]
    card = lambda name, amount, items, border: f"""
    <div style="display:grid;grid-template-columns:240px 1fr;gap:16px;background:#fff;border:{border};border-radius:12px;padding:36px 36px">
      <div><div style="font-weight:600;font-size:30px">{name}</div><div class="serif" style="font-size:74px;line-height:1.1;margin-top:4px">{amount}</div></div>
      <div style="font-size:28px;line-height:1.7;color:{INK2};padding-top:8px">{'<br>'.join(items)}</div>
    </div>"""
    pro_amount = f'<span style="color:{rs.ACCENT}">$29</span><div style="font:400 23px \'Plex Sans\';color:{MUTED};margin-top:2px">paid once</div>'
    return card("Free", "$0", free, f"1.5px solid {rs.INK}") + card("Pro", pro_amount, pro, f"2px solid {rs.ACCENT}")


def store_pricing(popup_style):
    lead = ("There is no subscription and no account.<br>Pro removes the OwnDemo link, adds auto-blur and lets you style the popup."
            if popup_style else "There is no subscription and no account. Pro removes the OwnDemo link and adds auto-blur.")
    return f"""
<div style="padding:50px 80px;height:100%;display:flex;flex-direction:column;justify-content:center">
  <div class="logo"><img src="{ICON}">OwnDemo</div>
  <h1 style="font-size:54px;margin-top:34px">Free, or $29 once for Pro</h1>
  <p style="font-size:22px;color:{INK2};margin-top:12px">{lead}</p>
  <div style="margin-top:36px">{pricing_box(popup_style, font=20, price=50, pad="26px 32px")}</div>
  <p style="font-size:18px;color:{MUTED};margin-top:20px">Checkout by Polar. 14-day money-back guarantee, no questions asked.</p>
</div>"""


def og_card(title, sub, src, pos="left top"):
    return f"""
<div style="height:100%;display:grid;grid-template-columns:520px 1fr;gap:40px;align-items:center;padding-left:60px;overflow:hidden">
  <div>
    <div class="logo"><img src="{ICON}">OwnDemo</div>
    <h1 style="font-size:46px;line-height:1.13;margin-top:26px">{title}</h1>
    <p style="font-size:22px;color:{INK2};margin-top:16px">{sub}</p>
  </div>
  <div style="align-self:end;height:540px;position:relative">
    <div class="frame" style="position:absolute;left:0;top:0;width:700px;height:560px;border-radius:10px 0 0 0;border-right:0;border-bottom:0">
      <img src="{src}" style="width:100%;height:100%;object-fit:cover;object-position:{pos}"></div>
  </div>
</div>"""


def build():
    demo = json.loads((RAW / "demo.json").read_text())
    st, tip = demo["stage"], demo["tip"]
    ed = json.loads((RAW / "editor.json").read_text())
    ex = json.loads((RAW / "editor-export.json").read_text())

    # Crops, in CSS pixels of the captured screens.
    c_cover = crop("demo.png", "cover", st["x"] + 150, st["y"] + 8, 780, 560)
    c_square = crop("demo.png", "square", st["x"] + 150, st["y"] + 8, 780, 420)
    c_og_demo = crop("demo.png", "og-demo", 212, st["y"], 960, 720)
    c_steps = crop("editor.png", "steps", ed["steps"]["x"], ed["steps"]["y"], ed["steps"]["width"], 800 - ed["steps"]["y"])
    c_popup = crop("popup.png", "popup", 0, 0, 320, 300)
    c_edit = crop("editor.png", "edit", ed["stage"]["x"] - 4, ed["stage"]["y"] - 8, ed["stage"]["width"] + 8, 660)
    mx = ex["menu"]["x"] + ex["menu"]["width"] + 2
    c_menu = crop("editor-export.png", "menu", mx - 524, 0, 524, ex["menu"]["y"] + ex["menu"]["height"] + 4)
    c_guide = crop("guide.png", "guide", 0, 0, 1000, 900)
    c_og_guide = crop("guide.png", "og-guide", 0, 0, 1000, 800)
    c_og_bug = crop("bug-report.png", "og-bug", *json.loads((RAW / "bug-report.json").read_text()), 760, 608)
    styles = {}
    for name in ("light", "bold", "glass"):
        r = json.loads((RAW / f"demo-{name}.json").read_text())["tip"]
        assert r == tip, (name, r, tip)  # same spot in every style, so the crops line up
        styles[name] = crop(f"demo-{name}.png", f"style-{name}", 140, 128, 700, 168)

    size = (ROOT / "build" / "promo-tmp" / "demo.html").stat().st_size
    kb = round(size / 1024)

    record_visual = f"""
<div style="flex:1;display:flex;gap:30px;align-items:center;margin-top:48px;min-height:0">
  <div class="frame" style="width:440px;flex:none"><img src="{c_popup}"></div>
  <div style="flex:none;font-size:54px;color:{MUTED}">&rarr;</div>
  <div class="frame" style="flex:1;align-self:stretch;border-bottom:0;border-bottom-left-radius:0;border-bottom-right-radius:0">
    <img src="{c_steps}" style="height:100%;object-fit:cover;object-position:top"></div>
</div>"""

    export_visual = f"""
<div class="frame" style="margin-top:46px"><img src="{c_menu}"></div>
<div style="display:flex;gap:22px;align-items:center;margin-top:30px;background:#fff;border:1.5px solid {rs.INK};border-radius:12px;padding:22px 26px">
  {FILE_ICON}
  <div><div style="font-size:28px;font-weight:600">add-a-contact-in-acme-crm-demo.html</div>
  <div style="font-size:24px;color:{MUTED};margin-top:4px">{kb} KB, one file, opens in any browser</div></div>
</div>"""

    price_visual = lambda popup_style: f"""
<div style="margin-top:auto;display:flex;flex-direction:column;gap:24px">{social_price_cards(popup_style)}</div>
<p style="font-size:27px;color:{INK2};margin-top:auto;padding-bottom:64px;line-height:1.5">Find it in the Chrome Web Store by searching for OwnDemo.<br>
<span style="color:{MUTED}">14-day money-back guarantee on Pro.</span></p>"""

    cover = social("Turn a click-through of your web app into a demo people can click",
                   "OwnDemo is a Chrome extension. It saves the demo as one HTML file that you can put anywhere.",
                   bleed(c_cover))
    slides = [
        ("social-1-cover.png", cover),
        ("social-2-record.png", social("Click through your app the way you normally would",
                                       "Every click becomes a step with a screenshot and a short instruction. Password fields are always blurred.",
                                       record_visual)),
        ("social-3-edit.png", social("Fix the wording and blur anything private",
                                     "Rewrite any step, move the hotspot and drag a blur box over the screen. With Pro, emails, card numbers and API keys are found and blurred for you.",
                                     bleed(c_edit, "left top"))),
        ("social-4-export.png", social("Your demo is one HTML file",
                                       "Put it on your website, GitHub Pages or Netlify, or attach it to an email. Your recordings stay on your computer.",
                                       export_visual)),
        ("social-5-guide.png", social("The same recording also gives you a written guide",
                                      "Numbered steps with screenshots, as HTML, PDF or Markdown, or pasted into Google Docs and Notion. It's in the free version.",
                                      bleed(c_guide))),
        ("social-6-price.png", social("Free to use.<br>Pro is $29, paid once.",
                                      "There's no subscription and you don't need an account.", price_visual(False))),
    ]
    jobs = [(OUT / name, 1080, 1350, body) for name, body in slides]
    jobs.append((OUT / "square-1080.png", 1080, 1080, social(
        "Turn a click-through of your web app into a demo people can click",
        "A Chrome extension. Free, or $29 once for Pro.", bleed(c_square))))

    sub_main = "A Chrome extension. Free, or $29 once for Pro."
    jobs += [
        (OG / "guide-github-pages.png", 1200, 630, og_card("Put a clickable demo of your web app on GitHub Pages", "A step-by-step guide on owndemo.cloud", c_og_demo)),
        (OG / "guide-markdown.png", 1200, 630, og_card("Write a step-by-step guide with screenshots in Markdown", "A step-by-step guide on owndemo.cloud", c_og_guide)),
        (OG / "guide-steps-recorder.png", 1200, 630, og_card("A Steps Recorder alternative for problems on web pages", "A step-by-step guide on owndemo.cloud", c_og_bug)),
        (OG / "alternative-arcade.png", 1200, 630, og_card("An Arcade alternative you pay for once", sub_main, c_og_demo)),
        (OG / "alternative-supademo.png", 1200, 630, og_card("A Supademo alternative you pay for once", sub_main, c_og_demo)),
        (OG / "compare.png", 1200, 630, og_card("OwnDemo vs Scribe, Tango, Supademo and Arcade", "What you pay and what you keep", c_og_demo)),
        (OG / "alternative-scribe.png", 1200, 630, og_card("A Scribe alternative with unlimited free guides", sub_main, c_og_guide)),
        (OG / "alternative-tango.png", 1200, 630, og_card("A Tango alternative with unlimited free guides", sub_main, c_og_guide)),
    ]

    style_rows = "".join(
        f'<div style="font-size:25px;font-weight:600;margin:{24 if i else 40}px 0 12px">{label}</div><div class="frame"><img src="{styles[k]}"></div>'
        for i, (k, label) in enumerate([("light", "White, with your logo"), ("bold", "Any color"), ("glass", "Opacity 75%")]))
    jobs += [
        (V020 / "social-popup-style.png", 1080, 1350, social(
            "Make the popup look like your product",
            "Pro lets you pick the popup's color and opacity, add your logo, and drag it into place on each step.", style_rows)),
        (V020 / "social-6-price.png", 1080, 1350, social("Free to use.<br>Pro is $29, paid once.",
                                                         "There's no subscription and you don't need an account.", price_visual(True))),
    ]
    edit_title, edit_sub = ("Edit every step and style the popup",
                            "Rewrite the instructions, move hotspots and blur anything private. Pro adds popup color, opacity, position and your logo.")
    for prefix, w, h in (("screenshot", 1280, 800), ("ph-gallery", 1270, 760)):
        jobs.append((V020 / f"{prefix}-2.png", w, h, rs.shot_slide("promo/raw/editor-popup.png", edit_title, edit_sub)))
        jobs.append((V020 / f"{prefix}-5.png", w, h, store_pricing(True)))
    return jobs


CHECK_JS = """() => {
    const bad = [];
    for (const el of document.querySelectorAll('h1, p, .chip, .url, .logo, div')) {
        if (el.children.length && el.tagName === 'DIV' && !el.classList.contains('chip')) continue;
        if (el.scrollWidth > el.clientWidth + 1) bad.push('wide: ' + el.textContent.trim().slice(0, 40));
    }
    const text = [...document.querySelectorAll('h1, p, .chip')];
    for (const el of text) { const r = el.getBoundingClientRect(); if (r.right > innerWidth - 20 || r.left < 20) bad.push('edge: ' + el.textContent.trim().slice(0, 40)); }
    const sub = document.querySelector('p.sub, h1');
    return {bad, broken: [...document.images].filter(i => !i.naturalWidth).length,
            fonts: ['600 20px "Source Serif"', '400 20px "Plex Sans"', '600 20px "Plex Sans"'].every(f => document.fonts.check(f)),
            h1: [...document.querySelectorAll('h1')].map(h => Math.round(h.getBoundingClientRect().height)),
            body: document.body.scrollHeight};
}"""


def main():
    V020.mkdir(parents=True, exist_ok=True)
    OG.mkdir(parents=True, exist_ok=True)
    jobs = build()
    only = sys.argv[1:]  # e.g. `render_promo.py alternative-scribe` renders just the images whose name contains it
    if only:
        jobs = [j for j in jobs if any(o in j[0].name for o in only)]
    for path, *_rest, body in jobs:
        assert "\u2014" not in re.sub(r"<[^>]+>", "", body), f"em dash in {path.name}"
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--headless=new", "--allow-file-access-from-files"])
        for path, w, h, body in jobs:
            pg = b.new_page(viewport={"width": w, "height": h})
            html = CROPS.parent / f"_{path.stem}.html"
            html.write_text(page(w, h, body))
            pg.goto(html.as_uri())
            pg.evaluate("document.fonts.ready")
            pg.wait_for_timeout(300)
            r = pg.evaluate(CHECK_JS)
            assert r["fonts"] and r["broken"] == 0 and not r["bad"], (path.name, r)
            pg.screenshot(path=str(path))
            pg.close()
            Image.open(path).convert("RGB").save(path)
            print(f"{path.relative_to(ROOT)}  {w}x{h}  h1 {r['h1']}")
        b.close()


if __name__ == "__main__":
    main()
