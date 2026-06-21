import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";

type SharkProps = {
  mood: "idle" | "happy" | "celebrate";
  feeding?: boolean;
  snackSrc?: string;
  snackAlt?: string;
};

const FRAME_COUNT = 4;
const IDLE_FRAMES = [0, 1, 2, 3];
const BLINK_FRAMES = [4, 5, 4];
const FEEDING_FRAMES = [0, 6, 7, 8, 9, 8, 6, 10, 11, 12, 13];
const CELEBRATE_FRAMES = [10, 11, 12, 13];

function getFramePosition(frame: number) {
  const column = frame % FRAME_COUNT;
  const row = Math.floor(frame / FRAME_COUNT);

  return {
    "--sprite-x": `${(column / (FRAME_COUNT - 1)) * 100}%`,
    "--sprite-y": `${(row / (FRAME_COUNT - 1)) * 100}%`
  } as CSSProperties;
}

export function Shark({
  mood,
  feeding = false,
  snackSrc = "/assets/images/snacks/donut.png",
  snackAlt = "snack"
}: SharkProps) {
  const [frame, setFrame] = useState(0);

  const sequence = useMemo(() => {
    if (feeding) {
      return { frames: FEEDING_FRAMES, intervalMs: 98, loop: false };
    }

    if (mood === "celebrate") {
      return { frames: CELEBRATE_FRAMES, intervalMs: 145, loop: true };
    }

    return { frames: IDLE_FRAMES, intervalMs: 520, loop: true };
  }, [feeding, mood]);

  useEffect(() => {
    let index = 0;
    let idleCycle = 0;

    setFrame(sequence.frames[0]);

    const timer = window.setInterval(() => {
      if (!feeding && mood === "idle" && idleCycle > 0 && idleCycle % 12 === 0) {
        const blinkFrame = BLINK_FRAMES[index % BLINK_FRAMES.length];
        setFrame(blinkFrame);
        index += 1;

        if (index % BLINK_FRAMES.length === 0) {
          idleCycle += 1;
          index = 0;
        }
        return;
      }

      index += 1;
      if (index >= sequence.frames.length) {
        if (!sequence.loop) {
          setFrame(sequence.frames[sequence.frames.length - 1]);
          window.clearInterval(timer);
          return;
        }
        index = 0;
        idleCycle += 1;
      }

      setFrame(sequence.frames[index]);
    }, sequence.intervalMs);

    return () => window.clearInterval(timer);
  }, [feeding, mood, sequence]);

  return (
    <div className={`shark-scene shark-${mood} ${feeding ? "shark-feeding" : ""}`}>
      <div className="shark-stage-layer ocean-background" aria-hidden="true" />
      <div className="shark-stage-layer light-rays" aria-hidden="true" />
      <div className="shark-stage-layer fish-silhouettes" aria-hidden="true" />
      <div className="shark-stage-layer bubbles-layer" aria-hidden="true" />
      <div className="shark-stage-layer sea-floor" aria-hidden="true" />
      <div className="shark-stage-layer sea-details" aria-hidden="true" />
      <div className="shark-stage-layer coral-left" aria-hidden="true" />
      <div className="shark-stage-layer coral-right" aria-hidden="true" />
      <div className="shark-stage-layer seaweed-left" aria-hidden="true" />
      <div className="shark-stage-layer seaweed-right" aria-hidden="true" />
      <div className="shark-wrap">
        <div
          className="shark-sprite"
          role="img"
          aria-label="Friendly smiling shark wearing sunglasses"
          style={getFramePosition(frame)}
        />
        {feeding && (
          <>
            <span className="shark-bite-ring" aria-hidden="true" />
            <img className="shark-treat shark-treat-fly" src={snackSrc} alt={snackAlt} draggable="false" />
            <span className="shark-bite-piece bite-piece-one" aria-hidden="true" />
            <span className="shark-bite-piece bite-piece-two" aria-hidden="true" />
            <span className="shark-bite-piece bite-piece-three" aria-hidden="true" />
            <span className="shark-giggle-dot dot-one" aria-hidden="true" />
            <span className="shark-giggle-dot dot-two" aria-hidden="true" />
          </>
        )}
      </div>
    </div>
  );
}
