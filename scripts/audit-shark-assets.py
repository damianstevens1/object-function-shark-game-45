from pathlib import Path
from sys import exit

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SPRITE = ROOT / "public" / "assets" / "images" / "shark" / "shark-sprite-sheet.png"
STAGE = ROOT / "public" / "assets" / "images" / "stage"
FRAME_SIZE = 512
GRID_SIZE = 4
ACTIVE_FRAMES = 14

REQUIRED_STAGE_ASSETS = [
    "ocean-background.png",
    "light-rays.png",
    "sea-floor.png",
    "coral-left.png",
    "coral-right.png",
    "seaweed-left.png",
    "seaweed-right.png",
    "bubbles.png",
    "fish-silhouettes.png",
    "sea-details.png",
]


def main() -> int:
    errors: list[str] = []

    if not SPRITE.exists():
        errors.append(f"missing sprite sheet: {SPRITE}")
    else:
        image = Image.open(SPRITE).convert("RGBA")
        expected_size = (FRAME_SIZE * GRID_SIZE, FRAME_SIZE * GRID_SIZE)
        if image.size != expected_size:
            errors.append(f"sprite sheet must be {expected_size[0]}x{expected_size[1]}, got {image.size[0]}x{image.size[1]}")

        for index in range(ACTIVE_FRAMES):
            column = index % GRID_SIZE
            row = index // GRID_SIZE
            frame = image.crop(
                (
                    column * FRAME_SIZE,
                    row * FRAME_SIZE,
                    (column + 1) * FRAME_SIZE,
                    (row + 1) * FRAME_SIZE,
                )
            )
            alpha = frame.getchannel("A")
            if alpha.getbbox() is None:
                errors.append(f"active frame {index} is empty")
                continue

            alpha_pixels = alpha.tobytes()
            visible_pixels = sum(1 for value in alpha_pixels if value > 16)
            coverage = visible_pixels / (FRAME_SIZE * FRAME_SIZE)
            if coverage < 0.05:
                errors.append(f"active frame {index} is too sparse: {coverage:.2%} visible")

            for corner in ((0, 0), (FRAME_SIZE - 1, 0), (0, FRAME_SIZE - 1), (FRAME_SIZE - 1, FRAME_SIZE - 1)):
                if alpha.getpixel(corner) > 20:
                    errors.append(f"active frame {index} has a non-transparent corner")
                    break

    for asset in REQUIRED_STAGE_ASSETS:
        if not (STAGE / asset).exists():
            errors.append(f"missing stage asset: {asset}")

    if errors:
        print("Shark asset audit failed:")
        for error in errors:
            print(f"- {error}")
        return 1

    print("Shark asset audit passed.")
    return 0


if __name__ == "__main__":
    exit(main())
