from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
GENERATED_ROOT = Path.home() / ".codex" / "generated_images" / "019e7abe-4569-78d1-ac24-b7ccdeffd25d"
SOURCE_DIR = ROOT / "public" / "assets" / "image-sheets"
IMAGE_DIR = ROOT / "public" / "assets" / "images"

SHEETS = [
    (
        "ig_0be62f7bbd38c053016a1ba5e6a3b4819bbb5db6486ab325a1.png",
        [
            "vacuum",
            "banana",
            "teddy-bear",
            "broom",
            "cupcake",
            "toy-car",
            "key",
            "spoon",
            "ball",
            "keypad-lock",
            "apple",
            "book",
        ],
    ),
    (
        "ig_0be62f7bbd38c053016a1ba633e588819bb6e3048bad690b1f.png",
        [
            "scissors",
            "shoe",
            "cup",
            "hammer",
            "pillow",
            "orange",
            "umbrella",
            "cookie",
            "chair",
            "toothbrush",
            "toy-truck",
            "clock",
        ],
    ),
    (
        "ig_0be62f7bbd38c053016a1ba66fcb78819ba8402e053799f34b.png",
        [
            "fork",
            "stuffed-animal",
            "flashlight",
            "crayon",
            "sandwich",
            "sock",
            "dinosaur-toy",
            "hat",
            "pencil",
            "phone",
            "blanket",
            "soap",
        ],
    ),
]

SINGLE_IMAGES = {
    "cracker": "ig_0be62f7bbd38c053016a1ba6aac8ec819b8c1ea5c13a22378d.png",
}


def save_square(source: Image.Image, out_path: Path) -> None:
    source = source.convert("RGB")
    source = source.resize((900, 900), Image.Resampling.LANCZOS)
    source.save(out_path, "JPEG", quality=93, optimize=True, progressive=True)


def crop_sheets() -> None:
    SOURCE_DIR.mkdir(parents=True, exist_ok=True)
    IMAGE_DIR.mkdir(parents=True, exist_ok=True)

    for sheet_name, object_ids in SHEETS:
        sheet_path = GENERATED_ROOT / sheet_name
        if not sheet_path.exists():
            raise FileNotFoundError(sheet_path)

        sheet = Image.open(sheet_path)
        sheet.copy().save(SOURCE_DIR / sheet_name)
        cell_width = sheet.width // 4
        cell_height = sheet.height // 3

        for index, object_id in enumerate(object_ids):
            col = index % 4
            row = index // 4
            crop_box = (
                col * cell_width,
                row * cell_height,
                (col + 1) * cell_width,
                (row + 1) * cell_height,
            )
            save_square(sheet.crop(crop_box), IMAGE_DIR / f"{object_id}.jpg")
            print(f"wrote public/assets/images/{object_id}.jpg")

    for object_id, image_name in SINGLE_IMAGES.items():
        image_path = GENERATED_ROOT / image_name
        if not image_path.exists():
            raise FileNotFoundError(image_path)
        image = Image.open(image_path)
        image.copy().save(SOURCE_DIR / image_name)
        save_square(image, IMAGE_DIR / f"{object_id}.jpg")
        print(f"wrote public/assets/images/{object_id}.jpg")


if __name__ == "__main__":
    crop_sheets()
