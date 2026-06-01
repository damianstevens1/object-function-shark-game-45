from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile


ROOT = Path(__file__).resolve().parents[1]
DIST_DIR = ROOT / "dist"
ZIP_PATH = ROOT / "UPLOAD-TO-NETLIFY-shark-game-45-questions.zip"
EXCLUDED_PARTS = {
    ("assets", "video-candidates"),
    ("assets", "video-references"),
    ("assets", "image-sheets"),
}
EXCLUDED_FILES = {"video-review.html"}


def should_include(path: Path) -> bool:
    relative = path.relative_to(DIST_DIR)
    if relative.name in EXCLUDED_FILES:
        return False

    parts = relative.parts
    return not any(parts[: len(excluded)] == excluded for excluded in EXCLUDED_PARTS)


def main() -> None:
    if not (DIST_DIR / "index.html").exists():
        raise FileNotFoundError("dist/index.html is missing. Run the build first.")
    if not (DIST_DIR / "_redirects").exists():
        raise FileNotFoundError("dist/_redirects is missing. Netlify needs it at the ZIP root.")

    if ZIP_PATH.exists():
        ZIP_PATH.unlink()

    with ZipFile(ZIP_PATH, "w", compression=ZIP_DEFLATED) as archive:
        for path in sorted(DIST_DIR.rglob("*")):
            if not path.is_file() or not should_include(path):
                continue

            archive.write(path, path.relative_to(DIST_DIR).as_posix())

    with ZipFile(ZIP_PATH) as archive:
        names = set(archive.namelist())
        if "index.html" not in names or "_redirects" not in names:
            raise RuntimeError("ZIP is missing index.html or _redirects at the root.")
        forbidden = [name for name in names if "video-candidates/" in name or "video-references/" in name]
        if forbidden:
            raise RuntimeError(f"ZIP includes review-only video files: {forbidden[:3]}")

    print(f"wrote {ZIP_PATH.name}")


if __name__ == "__main__":
    main()
