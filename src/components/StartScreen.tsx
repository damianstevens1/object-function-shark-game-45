import { Play } from "lucide-react";
import { Shark } from "./Shark";

type StartScreenProps = {
  onPlay: () => void;
};

export function StartScreen({ onPlay }: StartScreenProps) {
  return (
    <section className="screen start-screen">
      <div className="start-ocean" aria-hidden="true">
        <Shark mood="happy" />
      </div>
      <div className="start-copy">
        <p className="eyebrow">Preschool ocean practice</p>
        <h1>Object Function Shark Game</h1>
        <p>Choose what we use.</p>
      </div>
      <button className="primary-button play-button" type="button" onClick={onPlay}>
        <Play aria-hidden="true" />
        Play
      </button>
    </section>
  );
}
