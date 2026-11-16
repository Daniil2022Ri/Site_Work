"""Convert source screenshots to optimised WebP assets.

Usage:
    python scripts/build-images.py

Sources live in assets/img/cases/*.png, outputs land next to them as *.webp.
The PNG originals can be deleted once you are happy with the result.
"""

from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
CASES = ROOT / "assets" / "img" / "cases"
AVATAR = ROOT / "assets" / "img" / "avatar.png"


def to_webp(src: Path, dst: Path, width: int, quality: int = 84) -> None:
    with Image.open(src) as img:
        img = img.convert("RGB")
        if img.width > width:
            height = round(img.height * width / img.width)
            img = img.resize((width, height), Image.LANCZOS)
        dst.parent.mkdir(parents=True, exist_ok=True)
        img.save(dst, "WEBP", quality=quality, method=6)
    print(f"{dst.relative_to(ROOT)}  {dst.stat().st_size // 1024} KB  ({img.width}x{img.height})")


def square_avatar(src: Path, dst: Path, size: int = 400) -> None:
    with Image.open(src) as img:
        img = img.convert("RGB")
        side = min(img.size)
        left = (img.width - side) // 2
        top = (img.height - side) // 2
        img = img.crop((left, top, left + side, top + side)).resize((size, size), Image.LANCZOS)
        img.save(dst, "WEBP", quality=88, method=6)
    print(f"{dst.relative_to(ROOT)}  {dst.stat().st_size // 1024} KB  ({size}x{size})")


def main() -> int:
    if not CASES.is_dir():
        print(f"missing directory: {CASES}", file=sys.stderr)
        return 1

    files = sorted(CASES.glob("*.png"))
    if not files:
        print(f"no PNG sources in {CASES}", file=sys.stderr)
        return 1

    for src in files:
        to_webp(src, src.with_suffix(".webp"), width=1200)

    if AVATAR.exists():
        square_avatar(AVATAR, AVATAR.with_suffix(".webp"))

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
