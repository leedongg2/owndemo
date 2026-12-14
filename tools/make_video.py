"""Renders the promo video (about 18 s, 1280x720 MP4) and the README GIF from real OwnDemo screens.

Scenes: title -> (1) clicking through the sample app -> (2) the editor and its export menu ->
(3) the exported demo being clicked through -> end card. Screens are captured with Chrome (the app
and site/demo.html live; the editor from store/raw-editor*.png, made by make_assets.py), laid out in
HTML in the style of the store images, and animated here: cursor, click ripples, crossfades.

    python3 tools/make_video.py            # dist/owndemo-promo.mp4 and store/demo.gif
    python3 tools/make_video.py --frames   # only a few sample frames in build/video/, no encode
"""
import mimetypes
import pathlib
import subprocess
import sys

import cv2
import numpy as np
from playwright.sync_api import sync_playwright

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from render_store import BASE_CSS, ICON  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
STORE = ROOT / "store"
SITE = ROOT / "site"
APP = ROOT / "test" / "app"
WORK = ROOT / "build" / "video"
MP4 = ROOT / "dist" / "owndemo-promo.mp4"
GIF = STORE / "demo.gif"
W, H, FPS = 1280, 720, 30
HOST = "https://app.acme-crm.example"

# Where each kind of screen sits in the frame. bar = height of a drawn browser bar above it.
APP_BOX = {"x": 120, "y": 150, "w": 1040, "bar": 34, "src": 1280}
EDITOR_BOX = {"x": 120, "y": 150, "w": 1040, "bar": 0, "src": 1280}
DEMO_BOX = {"x": 110, "y": 150, "w": 1060, "bar": 0, "src": 1180}
ACCENT_BGR = (252, 93, 109)  # #6d5dfc

RECORDING_CHIP = (
    '<div style="display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #fecaca;color:#b91c1c;'
    'font-weight:700;font-size:14px;padding:6px 12px;border-radius:999px">'
    '<i style="width:9px;height:9px;border-radius:50%;background:#ef4444"></i>Recording</div>'
)

TITLE = f"""
<div style="height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center">
  <div class="logo" style="font-size:30px;gap:14px"><img src="{ICON}" style="width:56px;height:56px">OwnDemo</div>
  <h1 style="font-size:68px;margin-top:30px">Record once.<br>Get a <span class="hl">clickable demo.</span></h1>
  <p style="font-size:24px;color:#475569;margin-top:22px">A Chrome extension. Demo and step-by-step guide, in one HTML file you own.</p>
</div>"""

END = f"""
<div style="height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;
background:linear-gradient(135deg,#7c6cff,#4f46e5);color:#fff">
  <div style="display:flex;align-items:center;gap:14px"><img src="{ICON}" style="width:64px;height:64px;border-radius:16px;
  box-shadow:0 0 0 2px rgba(255,255,255,.35)"><span style="font-size:38px;font-weight:800">OwnDemo</span></div>
  <div style="font-size:64px;font-weight:800;letter-spacing:-.02em;margin-top:28px">Pay once. Own it.</div>
  <div style="font-size:26px;opacity:.92;margin-top:16px">Free &nbsp;·&nbsp; Pro $29 once &nbsp;·&nbsp; no subscription</div>
  <div style="margin-top:38px;font-size:24px;font-weight:700;background:#fff;color:#4f46e5;padding:12px 28px;border-radius:999px">owndemo.cloud</div>
</div>"""

CURSOR = """<!doctype html><html><head><style>html,body{margin:0;background:transparent}
svg{position:absolute;left:6px;top:4px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))}</style></head><body>
<svg xmlns="http://www.w3.org/2000/svg" width="26" height="38" viewBox="0 0 26 38">
<path d="M3 2 L3 30 L9.6 23.8 L14.3 34.6 L19 32.5 L14.4 21.9 L23.4 21.9 Z" fill="#0f172a" stroke="#fff"
stroke-width="2.2" stroke-linejoin="round"/></svg></body></html>"""
CURSOR_HOT = (9, 6)  # the arrow's tip inside the 40x48 sprite


def page_html(body):
    return f"<!doctype html><html><head><meta charset='utf-8'><style>{BASE_CSS % {'w': W, 'h': H}}</style></head><body>{body}</body></html>"


def frame_body(screen, box, num, title, sub, chip=""):
    bar = ""
    if box["bar"]:
        dot = '<i style="width:11px;height:11px;border-radius:50%;background:#cbd5e1"></i>'
        bar = (f'<div style="height:{box["bar"]}px;display:flex;align-items:center;gap:7px;padding:0 14px;background:#f1f5f9;'
               f'border-bottom:1px solid #e2e8f0">{dot * 3}<span style="margin-left:14px;font-size:13px;color:#64748b">'
               f'app.acme-crm.example/contacts</span></div>')
    return f"""
<div style="position:absolute;left:60px;top:38px;right:60px;display:flex;justify-content:space-between;align-items:flex-start">
  <div style="display:flex;gap:16px;align-items:flex-start">
    <div style="flex:none;width:40px;height:40px;border-radius:12px;background:linear-gradient(135deg,#7c6cff,#a855f7);
    color:#fff;font-weight:800;font-size:22px;display:grid;place-items:center;margin-top:1px">{num}</div>
    <div><h1 style="font-size:38px">{title}</h1><p style="font-size:19px;color:#475569;margin-top:6px">{sub}</p></div>
  </div>
  <div style="display:flex;flex-direction:column;align-items:flex-end;gap:10px"><div class="logo"><img src="{ICON}">OwnDemo</div>{chip}</div>
</div>
<div class="shot" style="position:absolute;left:{box['x']}px;top:{box['y']}px;width:{box['w']}px;height:{H - box['y'] + 30}px;
border-bottom-left-radius:0;border-bottom-right-radius:0">{bar}<img src="{screen.as_uri()}" style="display:block;width:{box['w']}px"></div>"""


def to_frame(box, pt):
    """A point on a captured screen -> the same point in the video frame."""
    s = box["w"] / box["src"]
    return (round(box["x"] + pt[0] * s), round(box["y"] + box["bar"] + pt[1] * s))


def serve(route):
    path = route.request.url.split(HOST, 1)[1].split("?")[0]
    name = {"": "index.html", "/": "index.html", "/contacts": "index.html"}.get(path, path.lstrip("/"))
    f = APP / name
    if not f.exists():
        route.fulfill(status=404, body="not found")
        return
    route.fulfill(status=200, body=f.read_bytes(), content_type=mimetypes.guess_type(name)[0] or "text/html")


def center(page, sel):
    bb = page.locator(sel).bounding_box()
    return (bb["x"] + bb["width"] / 2, bb["y"] + bb["height"] / 2)


def export_button():
    """Centre of the purple Export button in the editor screenshot (widest purple shape in the top bar)."""
    img = cv2.imread(str(STORE / "raw-editor.png"))
    top = img[:60]
    mask = cv2.inRange(top, (230, 70, 85), (255, 125, 140))
    n, _, stats, cent = cv2.connectedComponentsWithStats(mask)
    if n < 2:
        return (1174, 30)
    i = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_WIDTH]))
    return (float(cent[i][0]), float(cent[i][1]))


def capture(b):
    """Every screen the video needs, as composed 1280x720 frames, plus where the cursor clicks."""
    WORK.mkdir(parents=True, exist_ok=True)
    shots = {}

    ctx = b.new_context(viewport={"width": 1280, "height": 800}, device_scale_factor=1)
    ctx.route(f"{HOST}/**", serve)
    pg = ctx.new_page()
    pg.goto(f"{HOST}/contacts")
    # The sample app shows a fake "sk_live_…" key (it gives auto-blur something to find). It is fictional,
    # but a promo shouldn't look like it shows a key in plain text, so that line stays out of the raw app.
    pg.evaluate("() => document.querySelector('p.key').remove()")
    pg.wait_for_timeout(500)

    def snap(page, name):
        p = WORK / f"src-{name}.png"
        page.screenshot(path=str(p))
        shots[name] = p

    pts = {"new": center(pg, "#newBtn")}
    snap(pg, "A")
    pg.click("#newBtn")
    pg.wait_for_timeout(300)
    pts.update(name=center(pg, "#name"), plan=center(pg, "#plan"), save=center(pg, "#saveBtn"))
    snap(pg, "B0")
    for i, ch in enumerate("Sam Rivera"):
        pg.keyboard.type(ch)
        pg.wait_for_timeout(40)
        snap(pg, f"B{i + 1}")
    pg.select_option("#plan", "Growth")
    pg.wait_for_timeout(150)
    snap(pg, "C")
    ctx.close()

    dctx = b.new_context(viewport={"width": 1180, "height": 780}, device_scale_factor=1)
    dp = dctx.new_page()
    dp.goto((SITE / "demo.html").as_uri())
    dp.wait_for_timeout(700)
    demo_pts = []
    snap(dp, "D1")
    for i, sel in enumerate(["#next", "#hs", "#hs"]):
        demo_pts.append(center(dp, sel))
        before = dp.locator("#cnt").inner_text()
        dp.click(sel)
        dp.wait_for_timeout(700)
        assert dp.locator("#cnt").inner_text() != before, f"{sel} did not advance the demo"
        snap(dp, f"D{i + 2}")
    dctx.close()

    cur = b.new_page(viewport={"width": 40, "height": 48})
    (WORK / "_cursor.html").write_text(CURSOR)
    cur.goto((WORK / "_cursor.html").as_uri())
    cur.screenshot(path=str(WORK / "cursor.png"), omit_background=True)
    cur.close()

    # Compose the frames.
    pg = b.new_page(viewport={"width": W, "height": H})
    frames = {}

    def compose(name, body):
        html = WORK / f"_{name}.html"
        html.write_text(page_html(body))
        pg.goto(html.as_uri())
        pg.wait_for_timeout(250)
        out = WORK / f"frame-{name}.png"
        pg.screenshot(path=str(out))
        frames[name] = cv2.imread(str(out))

    compose("title", TITLE)
    compose("end", END)
    compose("blank", "")
    s1 = ("1", "Click through your app.", "Every click becomes a step. What you type does too.", RECORDING_CHIP)
    for name in ["A", "B0", *[f"B{i}" for i in range(1, 11)], "C"]:
        compose(name, frame_body(shots[name], APP_BOX, *s1))
    s2 = ("2", "Polish it in minutes.", "Edit the text, blur anything private, export in one click.")
    compose("E1", frame_body(STORE / "raw-editor.png", EDITOR_BOX, *s2))
    compose("E2", frame_body(STORE / "raw-editor-export.png", EDITOR_BOX, *s2))
    s3 = ("3", "Share a clickable demo.", "One HTML file. Embed it, email it, or host it anywhere.")
    for i in range(1, 5):
        compose(f"D{i}", frame_body(shots[f"D{i}"], DEMO_BOX, *s3))
    pg.close()

    where = {k: to_frame(APP_BOX, v) for k, v in pts.items()}
    where["export"] = to_frame(EDITOR_BOX, export_button())
    where["demo"] = [to_frame(DEMO_BOX, p) for p in demo_pts]
    return frames, where, cv2.imread(str(WORK / "cursor.png"), cv2.IMREAD_UNCHANGED)


def n_frames(sec):
    return max(1, round(sec * FPS))


def smooth(t):
    return t * t * (3 - 2 * t)


def ease_io(t):
    return 4 * t ** 3 if t < 0.5 else 1 - (-2 * t + 2) ** 3 / 2


class Film:
    def __init__(self, cursor, out=None, samples=()):
        self.sprite = cursor
        self.alpha = cursor[..., 3:4].astype(np.float32) / 255.0
        self.count = 0
        self.samples = {round(t * FPS): t for t in samples}
        self.proc = None
        if out:
            self.proc = subprocess.Popen(
                ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}",
                 "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
                 "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(out)],
                stdin=subprocess.PIPE)

    def put(self, img):
        if self.proc:
            self.proc.stdin.write(img.tobytes())
        if self.count in self.samples:
            cv2.imwrite(str(WORK / f"sample-{self.samples[self.count]:05.2f}s.png"), img)
        self.count += 1

    def draw(self, base, pos=None, ripple=None):
        img = base.copy()
        if ripple is not None:
            t, (x, y) = ripple
            over = img.copy()
            r = round(10 + 24 * (1 - (1 - t) ** 2))
            cv2.circle(over, (x, y), r, ACCENT_BGR, 3, cv2.LINE_AA)
            cv2.circle(over, (x, y), max(4, round(r * 0.45)), ACCENT_BGR, -1, cv2.LINE_AA)
            a = 0.6 * (1 - t)
            cv2.addWeighted(over, a, img, 1 - a, 0, dst=img)
        if pos is not None:
            h, w = self.sprite.shape[:2]
            x0, y0 = pos[0] - CURSOR_HOT[0], pos[1] - CURSOR_HOT[1]
            xa, ya, xb, yb = max(0, x0), max(0, y0), min(W, x0 + w), min(H, y0 + h)
            if xa < xb and ya < yb:
                spr = self.sprite[ya - y0:yb - y0, xa - x0:xb - x0, :3].astype(np.float32)
                al = self.alpha[ya - y0:yb - y0, xa - x0:xb - x0]
                roi = img[ya:yb, xa:xb].astype(np.float32)
                img[ya:yb, xa:xb] = (roi * (1 - al) + spr * al).astype(np.uint8)
        return img

    def hold(self, img, sec, pos=None):
        f = self.draw(img, pos)
        for _ in range(n_frames(sec)):
            self.put(f)

    def move(self, img, p0, p1, sec):
        n = n_frames(sec)
        for i in range(1, n + 1):
            t = ease_io(i / n)
            self.put(self.draw(img, (round(p0[0] + (p1[0] - p0[0]) * t), round(p0[1] + (p1[1] - p0[1]) * t))))

    def click(self, before, after, pos, sec=0.5, swap_at=0.12, swap_len=0.18):
        rip = n_frames(0.36)
        for i in range(n_frames(sec)):
            t = i / FPS
            if after is None or t < swap_at:
                base = before
            elif t >= swap_at + swap_len:
                base = after
            else:
                k = (t - swap_at) / swap_len
                base = cv2.addWeighted(before, 1 - k, after, k, 0)
            self.put(self.draw(base, pos, (i / rip, pos) if i < rip else None))

    def xfade(self, a, b, sec, pos=None):
        a2 = self.draw(a, pos)
        n = n_frames(sec)
        for i in range(1, n + 1):
            t = smooth(i / n)
            self.put(cv2.addWeighted(a2, 1 - t, b, t, 0))

    def dip(self, a, b, bg, sec=0.4, pos=None):
        """Scene change through the plain background, so two headlines never overlap."""
        self.xfade(a, bg, sec * 0.45, pos)
        self.xfade(bg, b, sec * 0.55)

    def close(self):
        if self.proc:
            self.proc.stdin.close()
            return self.proc.wait()
        return 0


def film(fr, at, film_):
    f = film_
    # Title
    f.hold(fr["title"], 1.9)
    f.dip(fr["title"], fr["A"], fr["blank"])
    # 1. Click through the app
    start = (900, 560)
    f.hold(fr["A"], 0.25, start)
    f.move(fr["A"], start, at["new"], 0.7)
    f.click(fr["A"], fr["B0"], at["new"])
    f.move(fr["B0"], at["new"], at["name"], 0.5)
    f.click(fr["B0"], None, at["name"], sec=0.3)
    for i in range(1, 11):
        f.hold(fr[f"B{i}"], 2 / FPS, at["name"])
    f.hold(fr["B10"], 0.25, at["name"])
    f.move(fr["B10"], at["name"], at["plan"], 0.45)
    f.click(fr["B10"], fr["C"], at["plan"], sec=0.55, swap_at=0.15, swap_len=0.12)
    f.move(fr["C"], at["plan"], at["save"], 0.45)
    f.click(fr["C"], None, at["save"], sec=0.4)
    f.dip(fr["C"], fr["E1"], fr["blank"], pos=at["save"])
    # 2. The editor
    f.move(fr["E1"], at["save"], at["export"], 0.8)
    f.click(fr["E1"], fr["E2"], at["export"], sec=0.45)
    f.hold(fr["E2"], 1.1, at["export"])
    f.dip(fr["E2"], fr["D1"], fr["blank"], pos=at["export"])
    # 3. The exported demo
    prev = at["export"]
    for i, pt in enumerate(at["demo"]):
        cur, nxt = fr[f"D{i + 1}"], fr[f"D{i + 2}"]
        f.move(cur, prev, pt, 0.55)
        f.click(cur, nxt, pt, sec=0.45)
        f.hold(nxt, 0.55 if i < 2 else 0.9, pt)
        prev = pt
    f.xfade(fr["D4"], fr["end"], 0.4, prev)
    f.hold(fr["end"], 2.6)


def main():
    samples_only = "--frames" in sys.argv
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome",
                              args=["--headless=new", "--allow-file-access-from-files", "--hide-scrollbars"])
        fr, at, cursor = capture(b)
        b.close()
    print("click points:", at)
    if samples_only:
        f = Film(cursor, samples=(1.0, 3.1, 4.6, 6.0, 8.3, 9.5, 10.7, 12.3, 16.5))
        film(fr, at, f)
        print(f"{f.count} frames ({f.count / FPS:.1f} s); samples in {WORK}")
        return
    MP4.parent.mkdir(exist_ok=True)
    tmp = MP4.with_name("owndemo-promo.tmp.mp4")
    f = Film(cursor, out=tmp)
    film(fr, at, f)
    assert f.close() == 0, "ffmpeg failed"
    tmp.replace(MP4)
    tmp_gif = WORK / "demo.tmp.gif"
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(MP4), "-vf",
         "fps=15,scale=800:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];"
         "[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle", str(tmp_gif)],
        check=True)
    tmp_gif.replace(GIF)
    print(f"{f.count} frames ({f.count / FPS:.1f} s) -> {MP4} ({MP4.stat().st_size // 1024} KB), "
          f"{GIF} ({GIF.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
