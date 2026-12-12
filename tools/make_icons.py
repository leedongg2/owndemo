"""Draws the OwnDemo icon at 1024px and saves downscaled PNGs."""
import sys
from PIL import Image, ImageDraw

S = 1024
OUT = sys.argv[1] if len(sys.argv) > 1 else "ext/icons"


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def make():
    top = (124, 108, 255)
    bottom = (79, 70, 229)
    grad = Image.new("RGB", (S, S))
    gd = ImageDraw.Draw(grad)
    for y in range(S):
        gd.line([(0, y), (S, y)], fill=lerp(top, bottom, y / S))

    mask = Image.new("L", (S, S), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.23), fill=255)
    icon = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    icon.paste(grad, (0, 0), mask)

    layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    cx, cy = int(S * 0.43), int(S * 0.43)
    r_out = int(S * 0.24)
    ring = int(S * 0.065)
    # soft halo
    d.ellipse([cx - r_out - ring, cy - r_out - ring, cx + r_out + ring, cy + r_out + ring], fill=(255, 255, 255, 46))
    # ring
    d.ellipse([cx - r_out, cy - r_out, cx + r_out, cy + r_out], outline=(255, 255, 255, 255), width=ring)
    # dot
    rd = int(S * 0.085)
    d.ellipse([cx - rd, cy - rd, cx + rd, cy + rd], fill=(255, 255, 255, 255))

    # cursor arrow (white with indigo outline)
    ox, oy = int(S * 0.52), int(S * 0.52)
    k = S / 1024
    pts = [(0, 0), (0, 330), (88, 248), (150, 384), (214, 356), (152, 222), (266, 222)]
    poly = [(ox + x * k, oy + y * k) for x, y in pts]
    d.polygon(poly, fill=(255, 255, 255, 255), outline=(49, 46, 129, 255), width=int(22 * k))
    icon = Image.alpha_composite(icon, layer)
    clipped = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    clipped.paste(icon, (0, 0), mask)
    return clipped


def main():
    icon = make()
    for size in (16, 32, 48, 128):
        icon.resize((size, size), Image.LANCZOS).save(f"{OUT}/icon{size}.png")
    icon.resize((512, 512), Image.LANCZOS).save(f"{OUT}/icon512.png")


if __name__ == "__main__":
    main()
