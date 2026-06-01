from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SHEET = ROOT / "public" / "assets" / "images" / "object-sheet.png"
IMAGE_DIR = ROOT / "public" / "assets" / "images"
OUT_SIZE = 900
MAX_OBJECT_SIZE = 720

ASSETS = [
    ("vacuum", 100, 105, 180),
    ("banana", 305, 105, 168),
    ("teddy-bear", 483, 105, 174),
    ("broom", 676, 105, 170),
    ("cupcake", 870, 105, 168),
    ("toy-car", 1064, 105, 172),
    ("key", 98, 302, 170),
    ("spoon", 291, 302, 168),
    ("ball", 484, 302, 172),
    ("keypad-lock", 676, 302, 168),
    ("apple", 870, 302, 154),
    ("book", 1064, 302, 168),
    ("scissors", 98, 497, 176),
    ("shoe", 291, 497, 168),
    ("cup", 484, 497, 160),
    ("hammer", 676, 497, 170),
    ("pillow", 870, 497, 164),
    ("orange", 1064, 497, 164),
    ("umbrella", 98, 692, 178),
    ("cookie", 291, 692, 168),
    ("chair", 484, 692, 168),
    ("toothbrush", 676, 692, 172),
    ("toy-truck", 870, 692, 176),
    ("clock", 1064, 692, 168),
    ("fork", 98, 890, 168),
    ("stuffed-animal", 291, 890, 168),
    ("flashlight", 484, 890, 168),
    ("crayon", 676, 890, 168),
    ("sandwich", 870, 890, 176),
    ("sock", 1064, 890, 168),
    ("dinosaur-toy", 98, 1090, 176),
    ("hat", 291, 1090, 168),
    ("pencil", 484, 1090, 168),
    ("phone", 668, 1090, 154),
    ("blanket", 870, 1090, 168),
    ("soap", 1064, 1090, 168),
    ("cracker", 291, 1268, 166),
    ("soap-bar", 484, 1268, 166),
]


def recrop(sheet, name, cx, cy, size):
    left = max(0, int(cx - size / 2))
    top = max(0, int(cy - size / 2))
    right = min(sheet.width, left + size)
    bottom = min(sheet.height, top + size)
    crop = sheet.crop((left, top, right, bottom)).convert("RGB")
    scale = min(MAX_OBJECT_SIZE / crop.width, MAX_OBJECT_SIZE / crop.height)
    crop = crop.resize(
        (max(1, int(crop.width * scale)), max(1, int(crop.height * scale))),
        Image.Resampling.LANCZOS,
    )

    canvas = Image.new("RGB", (OUT_SIZE, OUT_SIZE), "white")
    canvas.paste(crop, ((OUT_SIZE - crop.width) // 2, (OUT_SIZE - crop.height) // 2))
    canvas.save(IMAGE_DIR / f"{name}.jpg", quality=92, optimize=True)


def main():
    sheet = Image.open(SHEET).convert("RGB")
    for item in ASSETS:
        recrop(sheet, *item)
        print(f"cleaned {item[0]}.jpg")


if __name__ == "__main__":
    main()
