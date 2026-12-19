"""Draws the installed app's icons from the schools logo.

    python scripts/make-icons.py

Writes public/icons/. Run it again only when the logo changes; the PNGs are
committed, so the build does not need Python.

  icon-192.png, icon-512.png    "any": a cream tile with a gold rim and rounded
                                corners, for desktop docks, taskbars and menus.
  maskable-192/512.png          full-bleed cream; the logo stays inside the
                                central safe circle (80% of the side), because
                                Android crops these to its own launcher shape.
  apple-touch-icon.png          180px, opaque: iOS draws transparency as black
                                and rounds the corners itself.
  shortcut-96.png               the shortcuts' icon on long-press.
"""
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
LOGO = ROOT / "src" / "assets" / "almajd-schools-logo-hd.webp"
OUT = ROOT / "public" / "icons"

# The banner's card face (.majd-card in index.css): paper at the top
# warming to cream at the bottom, under a gold rim.
FACE_TOP = (255, 253, 248)
FACE_BOTTOM = (251, 239, 207)
GOLD_STOPS = [(247, 229, 169), (211, 165, 71), (245, 220, 152), (195, 144, 57), (236, 208, 138)]

SS = 4  # supersampling factor, for smooth curves after the downscale


def vertical_gradient(size, top, bottom):
    strip = Image.new("RGB", (1, size))
    for y in range(size):
        t = y / max(size - 1, 1)
        strip.putpixel((0, y), tuple(round(a + (b - a) * t) for a, b in zip(top, bottom)))
    return strip.resize((size, size))


def diagonal_gold(size):
    """The rim's metallic sweep, top-left to bottom-right, as in .majd-card."""
    n = len(GOLD_STOPS) - 1
    line = Image.new("RGB", (2 * size, 1))
    for x in range(2 * size):
        t = x / (2 * size - 1) * n
        i = min(int(t), n - 1)
        f = t - i
        a, b = GOLD_STOPS[i], GOLD_STOPS[i + 1]
        line.putpixel((x, 0), tuple(round(p + (q - p) * f) for p, q in zip(a, b)))
    band = line.resize((2 * size, 2 * size))
    return band.rotate(45, resample=Image.BICUBIC).crop((size // 2, size // 2, size // 2 + size, size // 2 + size))


def rounded_mask(size, inset, radius):
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle((inset, inset, size - 1 - inset, size - 1 - inset), radius=radius, fill=255)
    return mask


def logo_on(canvas, width_ratio, lift=0.0):
    """Pastes the logo centred, `width_ratio` of the side wide, nudged up by `lift` of the side."""
    if width_ratio <= 0:
        return canvas
    logo = Image.open(LOGO).convert("RGBA")
    size = canvas.width
    w = round(size * width_ratio)
    h = round(logo.height * w / logo.width)
    logo = logo.resize((w, h), Image.LANCZOS)
    x = (size - w) // 2
    y = (size - h) // 2 - round(size * lift)
    canvas.alpha_composite(logo, (x, y))
    return canvas


def tile_icon(px):
    """Rounded cream tile with a gold rim: the "any" icon."""
    size = px * SS
    radius = round(size * 0.225)
    rim = round(size * 0.028)
    margin = round(size * 0.035)  # breathing room so the tile is not flush with the edge

    tile = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    gold = diagonal_gold(size).convert("RGBA")
    gold.putalpha(rounded_mask(size, margin, radius))
    tile.alpha_composite(gold)

    face = vertical_gradient(size, FACE_TOP, FACE_BOTTOM).convert("RGBA")
    face.putalpha(rounded_mask(size, margin + rim, radius - rim))
    tile.alpha_composite(face)

    logo_on(tile, 0.70, lift=0.01)
    return tile.resize((px, px), Image.LANCZOS)


def full_bleed(px, width_ratio):
    """Opaque square face with the logo: maskable and Apple icons."""
    size = px * SS
    canvas = vertical_gradient(size, FACE_TOP, FACE_BOTTOM).convert("RGBA")
    logo_on(canvas, width_ratio, lift=0.01)
    return canvas.resize((px, px), Image.LANCZOS).convert("RGB")


def check_safe_zone(icon, ratio=0.40):
    """Fails if any logo pixel falls outside the maskable safe circle."""
    size = icon.width
    face = full_bleed(size, 0).convert("RGB")  # the same face with no logo
    diff = ImageChops.difference(icon.convert("RGB"), face).convert("L").point(lambda v: 255 if v > 24 else 0)
    r = size * ratio
    c = (size - 1) / 2
    px = diff.load()
    for y in range(size):
        for x in range(size):
            if px[x, y] and (x - c) ** 2 + (y - c) ** 2 > r * r:
                raise SystemExit(f"maskable {size}px: logo pixel at {x},{y} is outside the safe zone")


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for px in (192, 512):
        tile_icon(px).save(OUT / f"icon-{px}.png", optimize=True)
        maskable = full_bleed(px, 0.62)
        check_safe_zone(maskable)
        maskable.save(OUT / f"maskable-{px}.png", optimize=True)
    full_bleed(180, 0.76).save(OUT / "apple-touch-icon.png", optimize=True)
    tile_icon(96).save(OUT / "shortcut-96.png", optimize=True)
    for f in sorted(OUT.iterdir()):
        print(f"{f.relative_to(ROOT)}  {f.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
