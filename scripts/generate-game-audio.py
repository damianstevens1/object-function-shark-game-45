import asyncio
import sys
from pathlib import Path

import edge_tts


ROOT = Path(__file__).resolve().parents[1]
AUDIO_DIR = ROOT / "public" / "assets" / "audio"
VOICE = "en-US-BrianNeural"
RATE = "-10%"
PITCH = "+1Hz"
FORCE = "--force" in sys.argv

SPOKEN_OVERRIDES = {
    "paper": "pay-per",
}

ITEMS = [
    ("praise-great-job", "Great job! You did it!"),
    ("q01", "What do we use to clean the floors?"),
    ("a01", "We use a vacuum to clean the floors."),
    ("q02", "What do we use to sweep the floor?"),
    ("a02", "We use a broom to sweep the floor."),
    ("q03", "What do we use to unlock the door?"),
    ("a03", "We use a key to unlock the door."),
    ("q04", "What do we use to open the door without a key?"),
    ("a04", "We use a keypad lock to open the door without a key."),
    ("q05", "What do we use to cut paper?"),
    ("a05", "We use scissors to cut paper."),
    ("q06", "What do we use to build?"),
    ("a06", "We use a hammer to build."),
    ("q07", "What do we use to stay dry in the rain?"),
    ("a07", "We use an umbrella to stay dry in the rain."),
    ("q08", "What do we use to brush our teeth?"),
    ("a08", "We use a toothbrush to brush our teeth."),
    ("q09", "What do we use to tell time?"),
    ("a09", "We use a clock to tell time."),
    ("q10", "What do we use to see in the dark?"),
    ("a10", "We use a flashlight to see in the dark."),
    ("q11", "What do we use to drink water?"),
    ("a11", "We use a cup to drink water."),
    ("q12", "What do we use to eat soup?"),
    ("a12", "We use a spoon to eat soup."),
    ("q13", "What do we use to write?"),
    ("a13", "We use a pencil to write."),
    ("q14", "What do we use to call someone?"),
    ("a14", "We use a phone to call someone."),
    ("q15", "What do we use to wash our hands?"),
    ("a15", "We use soap to wash our hands."),
    ("q16", "What do we use to brush our hair?"),
    ("a16", "We use a comb to brush our hair."),
    ("q17", "What do we use to dry our hands?"),
    ("a17", "We use a towel to dry our hands."),
    ("q18", "What do we wear on our feet?"),
    ("a18", "We wear shoes on our feet."),
    ("q19", "What do we use to protect our head?"),
    ("a19", "We use a helmet to protect our head."),
    ("q20", "What do we use to help us see?"),
    ("a20", "We use glasses to help us see."),
    ("q21", "What do we use to carry things to school?"),
    ("a21", "We use a backpack to carry things to school."),
    ("q22", "What do we use to change the TV?"),
    ("a22", "We use a remote control to change the TV."),
    ("q23", "What do we use to water plants?"),
    ("a23", "We use a watering can to water plants."),
    ("q24", "What do we use to send a letter?"),
    ("a24", "We use an envelope to send a letter."),
    ("q25", "What do we use to carry dirty clothes?"),
    ("a25", "We use a laundry basket to carry dirty clothes."),
    ("q26", "What do we use to throw away trash?"),
    ("a26", "We use a trash can to throw away trash."),
    ("q27", "What do we use to cover a boo-boo?"),
    ("a27", "We use a bandage to cover a boo-boo."),
    ("q28", "What do we use to hold our food?"),
    ("a28", "We use a plate to hold our food."),
    ("q29", "What do we use to sleep at night?"),
    ("a29", "We use a bed to sleep at night."),
    ("q30", "What do we use to wipe our mouth?"),
    ("a30", "We use a napkin to wipe our mouth."),
    ("q31", "What do we use to wash dishes?"),
    ("a31", "We use a sponge to wash dishes."),
    ("q32", "What do we use to dry our hair?"),
    ("a32", "We use a hair dryer to dry our hair."),
    ("q33", "What do we use to pack clothes for a trip?"),
    ("a33", "We use a suitcase to pack clothes for a trip."),
    ("q34", "What do we use to paint a picture?"),
    ("a34", "We use a paintbrush to paint a picture."),
    ("q35", "What do we use to take a bath?"),
    ("a35", "We use a bathtub to take a bath."),
    ("q36", "What do we use to get mail?"),
    ("a36", "We use a mailbox to get mail."),
    ("q37", "What do we use to check if we have a fever?"),
    ("a37", "We use a thermometer to check if we have a fever."),
    ("q38", "What do we use to clean a spill on the floor?"),
    ("a38", "We use a mop to clean a spill on the floor."),
    ("q39", "What do we use to push a baby on a walk?"),
    ("a39", "We use a stroller to push a baby on a walk."),
    ("q40", "What do we use to stay safe in the car?"),
    ("a40", "We use a seat belt to stay safe in the car."),
    ("q41", "What do we use to light up a room?"),
    ("a41", "We use a lamp to light up a room."),
    ("q42", "What do we use to hold money?"),
    ("a42", "We use a wallet to hold money."),
    ("q43", "What do we use to carry food at the store?"),
    ("a43", "We use a grocery cart to carry food at the store."),
    ("q44", "What do we use to measure things?"),
    ("a44", "We use a ruler to measure things."),
    ("q45", "What do we use to drink from a cup?"),
    ("a45", "We use a straw to drink from a cup."),
]


async def generate_audio(name: str, text: str) -> None:
    output_path = AUDIO_DIR / f"{name}.mp3"
    if output_path.exists() and output_path.stat().st_size > 1000 and not FORCE:
        print(f"skip {output_path.relative_to(ROOT)}")
        return

    output_path.parent.mkdir(parents=True, exist_ok=True)
    last_error: Exception | None = None
    for attempt in range(1, 5):
        try:
            communicate = edge_tts.Communicate(text=text, voice=VOICE, rate=RATE, pitch=PITCH)
            await communicate.save(str(output_path))
            print(f"wrote {output_path.relative_to(ROOT)}")
            return
        except Exception as exc:
            last_error = exc
            print(f"retry {attempt} for {name}: {exc}")
            await asyncio.sleep(2 * attempt)

    raise RuntimeError(f"failed to generate {name}") from last_error


async def main() -> None:
    for name, text in ITEMS:
      await generate_audio(name, spoken_text(text))


def spoken_text(text: str) -> str:
    spoken = text
    for written, pronunciation in SPOKEN_OVERRIDES.items():
        spoken = spoken.replace(written, pronunciation)
        spoken = spoken.replace(written.capitalize(), pronunciation.capitalize())
    return spoken


if __name__ == "__main__":
    asyncio.run(main())
