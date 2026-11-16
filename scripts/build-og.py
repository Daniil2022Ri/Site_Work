"""Generate the Open Graph cover (1200x630) for the landing page.

Usage:
    python scripts/build-og.py
"""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "img" / "og-cover.jpg"

W, H = 1200, 630
BG = (7, 8, 11)
ORANGE = (255, 157, 0)
ORANGE_2 = (255, 106, 43)
TEXT = (238, 240, 245)
MUTED = (154, 163, 178)

FONT_DIR = Path(r"C:\Windows\Fonts")
BOLD = FONT_DIR / "segoeuib.ttf"
REGULAR = FONT_DIR / "segoeui.ttf"
MONO = FONT_DIR / "consola.ttf"


def font(path: Path, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(path), size)


def radial_glow(size: tuple[int, int], center: tuple[int, int], radius: int, color: tuple[int, int, int], alpha: int) -> Image.Image:
    layer = Image.new("RGBA", size, (0, 0, 0, 0))
    px = layer.load()
    cx, cy = center
    for y in range(size[1]):
        for x in range(0, size[0], 2):
            dist = ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5
            if dist < radius:
                falloff = (1 - dist / radius) ** 2.2
                a = int(alpha * falloff)
                px[x, y] = (*color, a)
                px[x + 1, y] = (*color, a)
    return layer.filter(ImageFilter.GaussianBlur(40))


def draw_grid(img: Image.Image) -> None:
    grid = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(grid)
    step = 60
    for x in range(0, W, step):
        d.line([(x, 0), (x, H)], fill=(255, 255, 255, 10), width=1)
    for y in range(0, H, step):
        d.line([(0, y), (W, y)], fill=(255, 255, 255, 10), width=1)
    img.alpha_composite(grid)


def gradient_text(base: Image.Image, xy: tuple[int, int], text: str, fnt: ImageFont.FreeTypeFont) -> None:
    mask = Image.new("L", (W, H), 0)
    ImageDraw.Draw(mask).text(xy, text, font=fnt, fill=255)

    grad = Image.new("RGB", (W, H), ORANGE)
    gd = ImageDraw.Draw(grad)
    for x in range(W):
        t = x / W
        r = int(ORANGE[0] * (1 - t) + ORANGE_2[0] * t)
        g = int(ORANGE[1] * (1 - t) + ORANGE_2[1] * t)
        b = int(ORANGE[2] * (1 - t) + ORANGE_2[2] * t)
        gd.line([(x, 0), (x, H)], fill=(r, g, b), width=1)

    base.paste(grad, (0, 0), mask)


def main() -> int:
    img = Image.new("RGB", (W, H), BG).convert("RGBA")

    img.alpha_composite(radial_glow((W, H), (980, 90), 520, ORANGE, 90))
    img.alpha_composite(radial_glow((W, H), (120, 560), 460, (72, 110, 255), 55))
    draw_grid(img)

    d = ImageDraw.Draw(img)

    # Тонкие линии — на отдельном слое, чтобы alpha смешивалась корректно
    lines = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ld = ImageDraw.Draw(lines)
    ld.rounded_rectangle([(28, 28), (W - 28, H - 28)], radius=22, outline=(255, 255, 255, 34), width=1)
    ld.line([(64, 504), (W - 64, 504)], fill=(255, 255, 255, 28), width=1)

    # Бренд
    d.rounded_rectangle([(64, 58), (118, 112)], radius=14, fill=ORANGE)
    f_badge = font(BOLD, 26)
    d.text((91, 85), "DR", font=f_badge, fill=(24, 14, 0), anchor="mm")

    f_brand = font(BOLD, 24)
    f_role = font(MONO, 14)
    d.text((134, 68), "Даниил Рыбьяков", font=f_brand, fill=TEXT)
    d.text((134, 98), "РАЗРАБОТКА САЙТОВ ПОД КЛЮЧ", font=f_role, fill=MUTED)

    # Заголовок
    f_h1 = font(BOLD, 66)
    d.text((64, 176), "Сайты, которые", font=f_h1, fill=TEXT)
    gradient_text(img, (64, 252), "приводят клиентов", f_h1)

    # Подзаголовок
    f_sub = font(REGULAR, 25)
    d.text((66, 364), "Лендинги, интернет-магазины и корпоративные сайты.", font=f_sub, fill=(200, 207, 218))
    d.text((66, 400), "От MVP до полноценного продукта: дизайн, верстка, WordPress, fullstack.", font=f_sub, fill=(200, 207, 218))

    # Нижняя строка
    f_chip = font(MONO, 16)
    chips = ["HTML / CSS / JS", "REACT · VUE", "WORDPRESS / WOOCOMMERCE", "JAVA · SPRING"]
    x = 64
    for chip in chips:
        tw = d.textlength(chip, font=f_chip)
        ld.rounded_rectangle([(x, 534), (x + tw + 28, 572)], radius=10, outline=(255, 255, 255, 46), width=1)
        d.text((x + 14, 553), chip, font=f_chip, fill=(198, 205, 217), anchor="lm")
        x += tw + 40

    f_handle = font(MONO, 16)
    d.text((W - 64, 553), "github.com/Daniil2022Ri", font=f_handle, fill=ORANGE, anchor="rm")

    img.alpha_composite(lines)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    img.convert("RGB").save(OUT, "JPEG", quality=90, optimize=True, progressive=True)
    print(f"{OUT.relative_to(ROOT)}  {OUT.stat().st_size // 1024} KB  {W}x{H}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
