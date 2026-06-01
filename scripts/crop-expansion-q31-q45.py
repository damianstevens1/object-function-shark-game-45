from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SOURCE_DIR = ROOT / "public" / "assets" / "image-sheets"
IMAGE_DIR = ROOT / "public" / "assets" / "images"

SHEETS = [
    (
        "q31-q45-sheet-1.png",
        5,
        3,
        [
            "sponge",
            "toy-giraffe",
            "strawberry",
            "hair-dryer",
            "maraca",
            "pineapple",
            "suitcase",
            "tomato",
            "toy-rocket",
            "paintbrush",
            "pretzel",
            "toy-bus",
            "bathtub",
            "puzzle",
            "corn",
        ],
    ),
    (
        "q31-q45-sheet-2.png",
        5,
        3,
        [
            "mailbox",
            "tambourine",
            "lime",
            "thermometer",
            "lollipop",
            "toy-helicopter",
            "mop",
            "marshmallow",
            "toy-elephant",
            "stroller",
            "pancake",
            "toy-fish",
            "seat-belt",
            "popsicle",
            "toy-castle",
        ],
    ),
    (
        "q31-q45-sheet-3.png",
        5,
        3,
        [
            "lamp",
            "avocado",
            "toy-submarine",
            "wallet",
            "bubble-wand",
            "bread-roll",
            "grocery-cart",
            "snow-globe",
            "kiwi",
            "ruler",
            "plush-star",
            "pickle",
            "straw",
            "broccoli",
            "toy-tractor",
        ],
    ),
]


def save_square(source: Image.Image, out_path: Path) -> None:
    source = source.convert("RGB")
    source = source.resize((900, 900), Image.Resampling.LANCZOS)
    source.save(out_path, "JPEG", quality=93, optimize=True, progressive=True)


def main() -> None:
    IMAGE_DIR.mkdir(parents=True, exist_ok=True)

    for sheet_name, columns, rows, object_ids in SHEETS:
        sheet_path = SOURCE_DIR / sheet_name
        if not sheet_path.exists():
            raise FileNotFoundError(sheet_path)

        sheet = Image.open(sheet_path)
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
