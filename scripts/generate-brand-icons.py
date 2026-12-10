#!/usr/bin/env python3
"""Generate centred OpenVoiceLabs browser and app icons from the approved logo asset."""

from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "1796933431359.png"
OUTPUTS = {
    64: ROOT / "openvoicelabs-icon-64.png",
    192: ROOT / "openvoicelabs-icon-192.png",
    512: ROOT / "openvoicelabs-icon-512.png",
}


def main():
    if not SOURCE.is_file():
        raise SystemExit("Brand logo source is missing: " + str(SOURCE))

    with Image.open(SOURCE) as opened:
        image = opened.convert("RGBA")

    width, height = image.size
    if width < 512 or height < 512:
        raise SystemExit("Brand logo source must be at least 512 x 512 pixels.")

    # The mark is centred in the supplied landscape image. Crop a centred
    # square around it so browser icons do not shrink the mark to fit 16:9.
    side = min(width, height, max(720, round(height * 0.5)))
    left = (width - side) // 2
    top = (height - side) // 2
    square = image.crop((left, top, left + side, top + side))

    # Keep the original black mark crisp on white across browsers and launchers.
    background = Image.new("RGBA", square.size, (255, 255, 255, 255))
    background.alpha_composite(square)
    square = background.convert("RGB")

    for size, destination in OUTPUTS.items():
        icon = square.resize((size, size), Image.Resampling.LANCZOS)
        icon.save(destination, format="PNG", optimize=True)
        print(f"Generated {destination.name}: {size} x {size}")


if __name__ == "__main__":
    main()
