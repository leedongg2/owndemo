"""Renders Chrome Web Store images (screenshots, promo tiles) and the social preview image from HTML templates."""
import pathlib
import shutil

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
STORE = ROOT / "store"
SITE = ROOT / "site"
ICON = (ROOT / "ext" / "icons" / "icon512.png").as_uri()

BASE_CSS = """
*{box-sizing:border-box;margin:0}
body{width:%(w)dpx;height:%(h)dpx;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;color:#0f172a;
background:radial-gradient(900px 500px at 15%% -10%%,#ece9ff,transparent 70%%),radial-gradient(800px 500px at 110%% 120%%,#f3e8ff,transparent 70%%),#fafaff}
.logo{display:flex;align-items:center;gap:10px;font-weight:800;font-size:22px}
.logo img{width:36px;height:36px}
h1{font-size:44px;line-height:1.1;letter-spacing:-.02em}
.hl{background:linear-gradient(90deg,#6d5dfc,#a855f7);-webkit-background-clip:text;background-clip:text;color:transparent}
.shot{border-radius:14px;box-shadow:0 24px 60px rgba(30,27,75,.22),0 0 0 1px rgba(15,23,42,.08);overflow:hidden;background:#fff}
.shot img{display:block;width:100%%}
"""


def page_html(w, h, body):
    return f"<!doctype html><html><head><meta charset='utf-8'><style>{BASE_CSS % {'w': w, 'h': h}}</style></head><body>{body}</body></html>"


def shot_slide(img, title, sub, crop_h=None):
    src = (STORE / img).as_uri()
    style = f"height:{crop_h}px;object-fit:cover;object-position:top" if crop_h else ""
    return f"""
<div style="padding:44px 60px 0;display:flex;flex-direction:column;height:100%">
  <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:30px;margin-bottom:26px">
    <div><h1>{title}</h1><p style="font-size:21px;color:#475569;margin-top:10px">{sub}</p></div>
    <div class="logo" style="flex:none"><img src="{ICON}">OwnDemo</div>
  </div>
  <div class="shot" style="flex:1;border-bottom-left-radius:0;border-bottom-right-radius:0"><img src="{src}" style="{style}"></div>
</div>"""


SLIDES = [
    ("screenshot-1.png", "raw-demo.png", "Record once. Get a <span class='hl'>clickable demo.</span>", "Every click becomes a step. Viewers click through it like the real app.", None),
    ("screenshot-2.png", "raw-editor.png", "Polish it in <span class='hl'>minutes.</span>", "Edit the text, move hotspots, blur anything private. Passwords are blurred for you.", None),
    ("screenshot-3.png", "raw-guide.png", "Step-by-step guides, <span class='hl'>free.</span>", "The same recording exports as HTML, PDF, Markdown, or straight into Docs and Notion.", 1300),
    ("screenshot-4.png", "raw-editor-export.png", "One HTML file <span class='hl'>you own.</span>", "Embed it with a two-line snippet, email it, or host it anywhere. No account, nothing uploaded.", None),
]

PRICING = """
<div style="padding:60px 80px;height:100%;display:flex;flex-direction:column">
  <div class="logo"><img src="{icon}">OwnDemo</div>
  <h1 style="font-size:56px;margin-top:40px">Pay once. <span class="hl">Own it.</span></h1>
  <p style="font-size:23px;color:#475569;margin-top:12px">No seats. No subscription. No cloud lock-in.</p>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:48px">
    <div style="background:#fff;border:1px solid #e2e8f0;border-radius:18px;padding:32px">
      <div style="font-weight:800;font-size:24px">Free</div>
      <div style="font-size:54px;font-weight:800;margin:8px 0 14px">$0</div>
      <div style="font-size:20px;color:#334155;line-height:1.7">Unlimited demos &amp; guides<br>Every export format<br>Manual blur + password blur</div>
    </div>
    <div style="background:#fff;border:2px solid #6d5dfc;border-radius:18px;padding:32px;box-shadow:0 20px 50px rgba(109,93,252,.18)">
      <div style="font-weight:800;font-size:24px">Pro</div>
      <div style="font-size:54px;font-weight:800;margin:8px 0 14px">$29 <span style="font-size:22px;color:#64748b">once</span></div>
      <div style="font-size:20px;color:#334155;line-height:1.7">No badge · your brand color<br>Call-to-action button<br>Auto-blur emails, cards &amp; API keys</div>
    </div>
  </div>
</div>""".replace("{icon}", ICON)

SMALL_TILE = f"""
<div style="height:100%;display:flex;flex-direction:column;justify-content:center;padding:34px;background:linear-gradient(135deg,#7c6cff,#4f46e5);color:#fff">
  <div style="display:flex;align-items:center;gap:14px"><img src="{ICON}" style="width:64px;height:64px;border-radius:16px;box-shadow:0 0 0 2px rgba(255,255,255,.35)"><span style="font-size:36px;font-weight:800">OwnDemo</span></div>
  <div style="font-size:25px;font-weight:700;line-height:1.2;margin-top:18px">Interactive demos<br>you own. Pay once.</div>
</div>"""

MARQUEE = f"""
<div style="height:100%;display:grid;grid-template-columns:520px 1fr;gap:40px;align-items:center;padding:0 0 0 70px;background:linear-gradient(135deg,#7c6cff,#4f46e5);color:#fff;overflow:hidden">
  <div>
    <div style="display:flex;align-items:center;gap:14px"><img src="{ICON}" style="width:60px;height:60px;border-radius:15px"><span style="font-size:34px;font-weight:800">OwnDemo</span></div>
    <div style="font-size:48px;font-weight:800;line-height:1.08;margin-top:22px;letter-spacing:-.02em">Product demos<br>you own.</div>
    <div style="font-size:22px;opacity:.9;margin-top:14px">Record once. Export one HTML file.<br>Free, or $29 once for Pro.</div>
  </div>
  <div class="shot" style="transform:translateY(40px);border-radius:14px 0 0 0"><img src="{(STORE / 'raw-demo.png').as_uri()}"></div>
</div>"""

OG = f"""
<div style="height:100%;display:grid;grid-template-columns:470px 1fr;gap:30px;align-items:center;padding:0 0 0 60px;overflow:hidden">
  <div>
    <div class="logo"><img src="{ICON}">OwnDemo</div>
    <h1 style="font-size:58px;margin-top:24px">Product demos <span class="hl">you own.</span></h1>
    <p style="font-size:24px;color:#475569;margin-top:14px">Record once. Get a clickable demo and a step-by-step guide as one HTML file.</p>
  </div>
  <div class="shot" style="transform:translateY(30px);border-radius:14px 0 0 0"><img src="{(STORE / 'raw-demo.png').as_uri()}"></div>
</div>"""


def main():
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--headless=new", "--allow-file-access-from-files"])

        def render(name, w, h, body, dest=STORE):
            pg = b.new_page(viewport={"width": w, "height": h})
            html = STORE / f"_{name}.html"
            html.write_text(page_html(w, h, body))
            pg.goto(html.as_uri())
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
    shutil.copy(ROOT / "ext" / "icons" / "icon128.png", SITE / "icon128.png")
    print("rendered")


if __name__ == "__main__":
    main()
