import { useState } from "react";
import { EndScreen } from "./components/EndScreen";
import { GameScreen } from "./components/GameScreen";
import { StartScreen } from "./components/StartScreen";
import { questions } from "./data/questions";
import { requestPortraitLock } from "./utils/orientation";

type GameState = "start" | "playing" | "finished";

export default function App() {
  const [state, setState] = useState<GameState>(() =>
    new URLSearchParams(window.location.search).get("autoplay") === "1" ? "playing" : "start"
  );
  const [sessionKey, setSessionKey] = useState(0);
  const [stars, setStars] = useState(0);

  const startGame = () => {
    requestPortraitLock();
    setStars(0);
    setSessionKey((key) => key + 1);
    setState("playing");
  };

  return (
    <main className="app-shell">
      {state === "start" && <StartScreen onPlay={startGame} />}
      {state === "playing" && (
        <GameScreen
          key={sessionKey}
          questions={questions}
          onFinish={(earnedStars) => {
            setStars(earnedStars);
            setState("finished");
          }}
        />
      )}
      {state === "finished" && (
        <EndScreen stars={stars} total={questions.length} onPlayAgain={startGame} />
      )}
    </main>
  );
}
