"""Product Hunt launch images: gallery slides at 1270 x 760 and a 240 x 240 thumbnail
(Product Hunt's recommended sizes), drawn with the same templates and raw screenshots as the
Chrome Web Store images in render_store.py. Writes to store/ph/."""
from PIL import Image
from playwright.sync_api import sync_playwright

import render_store as rs

OUT = rs.STORE / "ph"
W, H = 1270, 760


def main():
    OUT.mkdir(exist_ok=True)
    slides = [(f"ph-gallery-{i + 1}.png", rs.shot_slide(img, title, sub, crop))
              for i, (_, img, title, sub, crop) in enumerate(rs.SLIDES)]
    slides.append((f"ph-gallery-{len(slides) + 1}.png", rs.PRICING))
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome",
                              args=["--headless=new", "--allow-file-access-from-files"])
        for name, body in slides:
            pg = b.new_page(viewport={"width": W, "height": H})
            html = rs.STORE / f"_{name}.html"
            html.write_text(rs.page_html(W, H, body))
            pg.goto(html.as_uri())
            pg.evaluate("document.fonts.ready")
            pg.wait_for_timeout(400)
            broken = pg.evaluate("[...document.images].filter(i => !i.naturalWidth).length")
            assert broken == 0, f"{name}: {broken} image(s) did not load"
            pg.screenshot(path=str(OUT / name))
            pg.close()
            html.unlink()
            Image.open(OUT / name).convert("RGB").save(OUT / name)
            print("wrote", OUT / name)
        b.close()
    icon = Image.open(rs.ROOT / "ext" / "icons" / "icon512.png").convert("RGBA")
    icon.resize((240, 240), Image.LANCZOS).save(OUT / "ph-thumbnail-240.png")
    print("wrote", OUT / "ph-thumbnail-240.png")


if __name__ == "__main__":
    main()
