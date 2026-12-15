"""Draws the OwnDemo icon at 1024px and saves downscaled PNGs.

Flat on purpose: an ink square, a vermilion record dot inside a paper-white ring, and a cursor.
    python3 tools/make_icons.py            # ext/icons/icon{16,32,48,128,512}.png + store/store-icon-128.png
    python3 tools/make_icons.py site       # also copies icon128.png to site/

The store listing's icon is a separate file: the Chrome Web Store image guidelines ask for 96x96 artwork
with 16 px of transparent padding on each side of a 128x128 PNG. The manifest icons stay full size.
"""
import shutil
import sys

from PIL import Image, ImageDraw

S = 1024
INK = (28, 26, 23)
PAPER = (250, 248, 243)
ACCENT = (224, 74, 46)  # a touch brighter than the site's #c93f25 so it holds up on ink at 16 px


def make():
    mask = Image.new("L", (S, S), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.22), fill=255)
    icon = Image.new("RGBA", (S, S), INK + (255,))

    d = ImageDraw.Draw(icon)
    cx, cy = int(S * 0.43), int(S * 0.43)
    r_out = int(S * 0.24)
    ring = int(S * 0.06)
    d.ellipse([cx - r_out, cy - r_out, cx + r_out, cy + r_out], outline=PAPER + (255,), width=ring)
    rd = int(S * 0.115)
    d.ellipse([cx - rd, cy - rd, cx + rd, cy + rd], fill=ACCENT + (255,))

    ox, oy = int(S * 0.52), int(S * 0.52)
    k = S / 1024
    pts = [(0, 0), (0, 330), (88, 248), (150, 384), (214, 356), (152, 222), (266, 222)]
    poly = [(ox + x * k, oy + y * k) for x, y in pts]
    d.polygon(poly, fill=PAPER + (255,), outline=INK + (255,), width=int(26 * k))

    out = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    out.paste(icon, (0, 0), mask)
    return out


def store_icon(icon):
    """128x128 store-listing icon: 96x96 artwork centred on a transparent canvas (16 px padding)."""
    art = icon.resize((512, 512), Image.LANCZOS).resize((96, 96), Image.LANCZOS)
    out = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    out.alpha_composite(art, (16, 16))
    out.save("store/store-icon-128.png")


def main():
    icon = make()
    store_icon(icon)
    for size in (16, 32, 48, 128):
        icon.resize((size, size), Image.LANCZOS).save(f"ext/icons/icon{size}.png")
    icon.resize((512, 512), Image.LANCZOS).save("ext/icons/icon512.png")
    if "site" in sys.argv[1:]:
        shutil.copyfile("ext/icons/icon128.png", "site/icon128.png")


if __name__ == "__main__":
    main()
