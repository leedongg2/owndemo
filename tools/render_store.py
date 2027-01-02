"""Renders Chrome Web Store images (screenshots, promo tiles), the social preview image and the site's
"How it works" pictures, from HTML templates and the raw screenshots made by make_assets.py.

Style: paper background, ink text, one vermilion accent, Source Serif 4 headings and IBM Plex Sans
text (the site's self-hosted fonts). No gradients, no gradient text, no drop shadows.
"""
import pathlib
import shutil
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
STORE = ROOT / "store"
SITE = ROOT / "site"
ICON = (ROOT / "ext" / "icons" / "icon512.png").as_uri()
FONTS = (SITE / "fonts").as_uri()
INK, PAPER, ACCENT, LINE = "#1c1a17", "#faf8f3", "#c93f25", "#d9d3c7"

BASE_CSS = """
@font-face{font-family:"Source Serif";src:url("%(fonts)s/source-serif-600.woff2") format("woff2");font-weight:600}
@font-face{font-family:"Plex Sans";src:url("%(fonts)s/plex-sans-400.woff2") format("woff2");font-weight:400}
@font-face{font-family:"Plex Sans";src:url("%(fonts)s/plex-sans-600.woff2") format("woff2");font-weight:600}
*{box-sizing:border-box;margin:0}
body{width:%(w)dpx;height:%(h)dpx;overflow:hidden;font-family:"Plex Sans",Arial,sans-serif;color:#1c1a17;background:#faf8f3}
.logo{display:flex;align-items:center;gap:10px;font-weight:600;font-size:22px}
.logo img{width:34px;height:34px}
h1{font-family:"Source Serif",Georgia,serif;font-weight:600;font-size:44px;line-height:1.12;letter-spacing:-.01em}
.serif{font-family:"Source Serif",Georgia,serif;font-weight:600}
.shot{border-radius:6px;border:1px solid #d9d3c7;overflow:hidden;background:#fff}
.shot img{display:block;width:100%%}
"""


def css(w, h):
    return BASE_CSS % {"w": w, "h": h, "fonts": FONTS}


def page_html(w, h, body):
    return f"<!doctype html><html><head><meta charset='utf-8'><style>{css(w, h)}</style></head><body>{body}</body></html>"


def shot_slide(img, title, sub, crop_h=None):
    src = (STORE / img).as_uri()
    style = f"height:{crop_h}px;object-fit:cover;object-position:top" if crop_h else ""
    return f"""
<div style="padding:44px 60px 0;display:flex;flex-direction:column;height:100%">
  <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:30px;margin-bottom:26px">
    <div><h1>{title}</h1><p style="font-size:20px;color:#3d3934;margin-top:10px;max-width:880px">{sub}</p></div>
    <div class="logo" style="flex:none"><img src="{ICON}">OwnDemo</div>
  </div>
  <div class="shot" style="flex:1;border-bottom:0;border-bottom-left-radius:0;border-bottom-right-radius:0"><img src="{src}" style="{style}"></div>
</div>"""


SLIDES = [
    ("screenshot-1.png", "raw-demo.png", "A demo people can click through",
     "Record a click-through in Chrome. Each click becomes a step with a screenshot and an instruction.", None),
    ("screenshot-2.png", "raw-editor.png", "Edit every step",
     "Rewrite the instructions, move hotspots and blur anything private. Password fields are blurred automatically.", None),
    ("screenshot-3.png", "raw-guide.png", "A written guide from the same recording",
     "Export it as HTML, PDF or Markdown, or paste it into Google Docs and Notion. Included in the free version.", 1300),
    ("screenshot-4.png", "raw-editor-export.png", "One HTML file to keep",
     "Put it on your site with a two-line embed, or send it as an attachment. Nothing is uploaded.", None),
]

PRICING = f"""
<div style="padding:56px 80px;height:100%;display:flex;flex-direction:column;justify-content:center">
  <div class="logo"><img src="{ICON}">OwnDemo</div>
  <h1 style="font-size:54px;margin-top:40px">Free, or $29 once for Pro</h1>
  <p style="font-size:22px;color:#3d3934;margin-top:12px">There is no subscription and no account. Pro removes the OwnDemo link and adds auto-blur.</p>
  <div style="display:grid;grid-template-columns:1fr 1fr;margin-top:44px;border:1.5px solid {INK};border-radius:8px;background:#fff">
    <div style="padding:30px 34px">
      <div style="font-weight:600;font-size:24px">Free</div>
      <div class="serif" style="font-size:54px;margin:6px 0 14px">$0</div>
      <div style="font-size:20px;color:#3d3934;line-height:1.75">Unlimited demos and guides<br>Every export format<br>Manual blur, passwords always blurred</div>
    </div>
    <div style="padding:30px 34px;border-left:1.5px solid {INK}">
      <div style="font-weight:600;font-size:24px">Pro</div>
      <div class="serif" style="font-size:54px;margin:6px 0 14px;color:{ACCENT}">$29 <span style="font:400 22px 'Plex Sans';color:#6f685f">paid once</span></div>
      <div style="font-size:20px;color:#3d3934;line-height:1.75">No OwnDemo link, your brand color<br>A call-to-action on the last step<br>Auto-blur for emails, cards and API keys</div>
    </div>
  </div>
  <p style="font-size:18px;color:#6f685f;margin-top:22px">Checkout by Polar. 14-day money-back guarantee, no questions asked.</p>
</div>"""

SMALL_TILE = f"""
<div style="height:100%;display:flex;flex-direction:column;justify-content:center;padding:34px;background:{INK};color:{PAPER}">
  <div style="display:flex;align-items:center;gap:14px"><img src="{ICON}" style="width:60px;height:60px;border-radius:14px;outline:1.5px solid #3a3631"><span style="font-size:34px;font-weight:600">OwnDemo</span></div>
  <div class="serif" style="font-size:26px;line-height:1.2;margin-top:18px">Step-by-step guides<br>and clickable demos<br>from one recording.</div>
</div>"""

MARQUEE = f"""
<div style="height:100%;display:grid;grid-template-columns:540px 1fr;gap:40px;align-items:center;padding:0 0 0 70px;background:{INK};color:{PAPER};overflow:hidden">
  <div>
    <div style="display:flex;align-items:center;gap:14px"><img src="{ICON}" style="width:56px;height:56px;border-radius:13px;outline:1.5px solid #3a3631"><span style="font-size:32px;font-weight:600">OwnDemo</span></div>
    <div class="serif" style="font-size:48px;line-height:1.1;margin-top:22px">Product demos you can host anywhere.</div>
    <div style="font-size:21px;color:#d9d3c7;margin-top:16px;line-height:1.45">Record a click-through in Chrome and export one HTML file. Free, or $29 once for Pro.</div>
  </div>
  <div class="shot" style="transform:translateY(40px);border-radius:8px 0 0 0;border-color:#3a3631"><img src="{(STORE / 'raw-demo.png').as_uri()}"></div>
</div>"""

OG = f"""
<div style="height:100%;display:grid;grid-template-columns:490px 1fr;gap:34px;align-items:center;padding:0 0 0 60px;overflow:hidden">
  <div>
    <div class="logo"><img src="{ICON}">OwnDemo</div>
    <h1 style="font-size:40px;margin-top:24px">Turn one click-through<br>into a step-by-step guide<br>and a clickable demo.</h1>
    <p style="font-size:22px;color:#3d3934;margin-top:16px">A Chrome extension. Free, or $29 once for Pro.</p>
  </div>
  <div style="align-self:end;height:540px;position:relative"><div class="shot" style="position:absolute;left:0;top:0;width:820px;border-radius:8px 0 0 0;border-right:0;border-bottom:0"><img src="{(STORE / 'raw-demo.png').as_uri()}"></div></div>
</div>"""


def site_images():
    """The three pictures in the site's "How it works" section: the menu without its empty bottom, and
    the parts of the editor that matter, at full resolution so the text stays readable."""
    import numpy as np
    out = SITE / "img"
    out.mkdir(exist_ok=True)
    popup = Image.open(STORE / "raw-popup.png").convert("RGB")
    rows = np.where((np.asarray(popup.convert("L")) < 245).sum(axis=1) > 2)[0]
    popup = popup.crop((0, 0, popup.width, min(popup.height, int(rows.max()) + 18)))
    jobs = [(popup, "how-record.webp"),
            (Image.open(STORE / "raw-editor.png").convert("RGB").crop((230, 62, 1000, 800)), "how-edit.webp"),
            (Image.open(STORE / "raw-editor-export.png").convert("RGB").crop((740, 0, 1280, 370)), "how-export.webp")]
    for im, name in jobs:
        im.save(out / name, quality=86)
        print(f"site/img/{name}", im.size)


def main():
    # Optional filter: `python3 tools/render_store.py promo-small` renders only images whose file name
    # contains one of the arguments (and skips the site pictures), so one image can be redone alone.
    only = [a for a in sys.argv[1:] if not a.startswith("-")]
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--headless=new", "--allow-file-access-from-files"])

        def render(name, w, h, body, dest=STORE):
            if only and not any(o in name for o in only):
                return
            pg = b.new_page(viewport={"width": w, "height": h})
            html = STORE / f"_{name}.html"
            html.write_text(page_html(w, h, body))
            pg.goto(html.as_uri())
            pg.evaluate("document.fonts.ready")
            pg.wait_for_timeout(400)
            pg.screenshot(path=str(dest / name))
            pg.close()
            html.unlink()

        for name, img, title, sub, crop in SLIDES:
            render(name, 1280, 800, shot_slide(img, title, sub, crop))
        render("screenshot-5.png", 1280, 800, PRICING)
        render("promo-small-440x280.png", 440, 280, SMALL_TILE)
        render("promo-marquee-1400x560.png", 1400, 560, MARQUEE)
        render("og.png", 1200, 630, OG, dest=SITE)
        b.close()
    if only:
        print("rendered (filtered):", ", ".join(only))
        return
    shutil.copy(ROOT / "ext" / "icons" / "icon128.png", SITE / "icon128.png")
    site_images()
    print("rendered")


if __name__ == "__main__":
    main()
