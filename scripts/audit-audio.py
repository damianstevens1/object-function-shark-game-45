import re
from pathlib import Path

try:
    from mutagen.mp3 import MP3
except ImportError as exc:
    raise SystemExit("Install mutagen first: python -m pip install mutagen") from exc


ROOT = Path(__file__).resolve().parents[1]
QUESTION_DATA = ROOT / "src" / "data" / "questions.ts"
MIN_DURATION_SECONDS = 1.2


def find_audio_paths() -> list[str]:
    text = QUESTION_DATA.read_text(encoding="utf-8")
    return re.findall(r'(?:questionAudioSrc|answerAudioSrc): "([^"]+)"', text)


def main() -> None:
    failures: list[str] = []
    paths = find_audio_paths()
    question_count = len(re.findall(r'id: "q\d+"', QUESTION_DATA.read_text(encoding="utf-8")))
    expected_count = question_count * 2

    if len(paths) != expected_count:
        failures.append(f"Expected {expected_count} question/answer audio paths, found {len(paths)}")

    for src in paths:
        audio_path = ROOT / "public" / src.lstrip("/")
        if not audio_path.exists():
            failures.append(f"Missing file: {src}")
            continue

        audio = MP3(audio_path)
        duration = audio.info.length
        if duration < MIN_DURATION_SECONDS:
            failures.append(f"Suspiciously short file: {src} ({duration:.3f}s)")
        print(f"{src}\t{duration:.3f}s\t{audio_path.stat().st_size} bytes")

    if failures:
        print("\nAudio audit failed:")
        for failure in failures:
            print(f"- {failure}")
        raise SystemExit(1)

    print(f"\nAudio audit passed for {len(paths)} files.")


if __name__ == "__main__":
    main()
