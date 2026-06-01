from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
GENERATED_ROOT = Path.home() / ".codex" / "generated_images" / "019e7abe-4569-78d1-ac24-b7ccdeffd25d"
SOURCE_DIR = ROOT / "public" / "assets" / "image-sheets"
IMAGE_DIR = ROOT / "public" / "assets" / "images"

SHEETS = [
    (
        "ig_047474186c81d11a016a1c41bde2208198bdedcef268133211.png",
        4,
        3,
        [
            "comb",
            "pizza",
            "toy-train",
            "towel",
            "blocks",
            "pear",
            "shoes",
            "drum",
            "grapes",
            "helmet",
            "donut",
            "toy-boat",
        ],
    ),
    (
        "ig_047474186c81d11a016a1c467510588198830cc1a9bd0d6734.png",
        4,
        3,
        [
            "glasses",
            "muffin",
            "kite",
            "backpack",
            "carrot",
            "rubber-duck",
            "remote-control",
            "watermelon",
            "toy-plane",
            "watering-can",
            "yo-yo",
            "sandwich-bag",
        ],
    ),
    (
        "ig_047474186c81d11a016a1c46bfde788198bed145882bb1f3bf.png",
        4,
        3,
        [
            "envelope",
            "soccer-ball",
            "ice-cream",
            "laundry-basket",
            "toy-robot",
            "lemon",
            "trash-can",
            "scarf",
            "toy-airplane",
            "bandage",
            "balloon",
            "cereal-bowl",
        ],
    ),
    (
        "ig_047474186c81d11a016a1c4709c0008198a05c1d8ad779d8d4.png",
        3,
        3,
        [
            "plate",
            "mittens",
            "beach-ball",
            "bed",
            "cucumber",
            "toy-blocks",
            "napkin",
            "toy-dinosaur",
            "headphones",
        ],
    ),
]


def save_square(source: Image.Image, out_path: Path) -> None:
    source = source.convert("RGB")
    source = source.resize((900, 900), Image.Resampling.LANCZOS)
    source.save(out_path, "JPEG", quality=93, optimize=True, progressive=True)


def main() -> None:
    SOURCE_DIR.mkdir(parents=True, exist_ok=True)
    IMAGE_DIR.mkdir(parents=True, exist_ok=True)

    for sheet_name, columns, rows, object_ids in SHEETS:
        sheet_path = GENERATED_ROOT / sheet_name
        if not sheet_path.exists():
            raise FileNotFoundError(sheet_path)

        sheet = Image.open(sheet_path)
        sheet.copy().save(SOURCE_DIR / sheet_name)
        cell_width = sheet.width // columns
        cell_height = sheet.height // rows

        if len(object_ids) != columns * rows:
            raise ValueError(f"{sheet_name} has {len(object_ids)} ids for {columns}x{rows}")

        for index, object_id in enumerate(object_ids):
            col = index % columns
            row = index // columns
            crop_box = (
                col * cell_width,
                row * cell_height,
                (col + 1) * cell_width,
                (row + 1) * cell_height,
            )
            save_square(sheet.crop(crop_box), IMAGE_DIR / f"{object_id}.jpg")
            print(f"wrote public/assets/images/{object_id}.jpg")


if __name__ == "__main__":
    main()
