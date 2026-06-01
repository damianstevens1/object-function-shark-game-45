import { RotateCcw, Star } from "lucide-react";
import { Shark } from "./Shark";

type EndScreenProps = {
  stars: number;
  total: number;
  onPlayAgain: () => void;
};

export function EndScreen({ stars, total, onPlayAgain }: EndScreenProps) {
  return (
    <section className="screen end-screen">
      <div className="end-shark" aria-hidden="true">
        <Shark mood="celebrate" />
      </div>
      <div className="end-copy">
        <p className="eyebrow">Great choosing</p>
        <h1>You fed the shark!</h1>
        <div className="star-row" aria-label={`${stars} stars earned out of ${total}`}>
          {Array.from({ length: total }, (_, index) => (
            <Star
              key={index}
              className={index < stars ? "star filled" : "star"}
              aria-hidden="true"
            />
          ))}
        </div>
      </div>
      <button className="primary-button play-button" type="button" onClick={onPlayAgain}>
        <RotateCcw aria-hidden="true" />
        Play Again
      </button>
    </section>
  );
}
