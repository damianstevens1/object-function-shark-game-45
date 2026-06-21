import { ChevronLeft, ChevronRight, Volume2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { AnswerOption, Question } from "../data/questions";
import {
  playAudioOrSpeak,
  playSharkBiteSound,
  playTryAgainSound,
  preloadSharkBiteSound,
  stopSpokenAudio
} from "../utils/audio";
import { requestPortraitLock } from "../utils/orientation";
import { shuffle } from "../utils/shuffle";
import { AnswerCard } from "./AnswerCard";
import { RewardVideo } from "./RewardVideo";
import { Shark } from "./Shark";

const sharkSnacks = [
  { id: "donut", label: "donut" },
  { id: "cookie", label: "cookie" },
  { id: "cupcake", label: "cupcake" },
  { id: "strawberry", label: "strawberry" },
  { id: "banana", label: "banana" },
  { id: "apple", label: "apple" },
  { id: "pretzel", label: "pretzel" },
  { id: "orange", label: "orange" },
  { id: "watermelon", label: "watermelon" }
];

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

type GameScreenProps = {
  questions: Question[];
  onFinish: (stars: number) => void;
};

export function GameScreen({ questions, onFinish }: GameScreenProps) {
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const [promptSpeaking, setPromptSpeaking] = useState(true);
  const [celebrating, setCelebrating] = useState(false);
  const [feedingShark, setFeedingShark] = useState(false);
  const [snackIndex, setSnackIndex] = useState(0);
  const [stars, setStars] = useState(0);
  const [activeVideo, setActiveVideo] = useState<string | null>(null);
  const [shuffleKey, setShuffleKey] = useState(0);
  const advanceTimer = useRef<number | null>(null);
  const promptRepeatTimer = useRef<number | null>(null);
  const promptRunRef = useRef(0);
  const answeredRef = useRef(false);
  const treatTimer = useRef<number | null>(null);
  const starsRef = useRef(0);

  const question = questions[index];
  const answers = useMemo(
    () => shuffle([question.correct, ...question.wrong]),
    [index, question, shuffleKey]
  );
  const sharkSnack = sharkSnacks[snackIndex];
  const inputLocked = locked || promptSpeaking;

  const clearAdvanceTimer = () => {
    if (advanceTimer.current) {
      window.clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }
  };

  const clearTreatTimer = () => {
    if (treatTimer.current) {
      window.clearTimeout(treatTimer.current);
      treatTimer.current = null;
    }
  };

  const clearPromptRepeatTimer = () => {
    if (promptRepeatTimer.current) {
      window.clearTimeout(promptRepeatTimer.current);
      promptRepeatTimer.current = null;
    }
  };

  const playQuestionPrompt = async (delayMs = 0) => {
    const run = ++promptRunRef.current;
    clearPromptRepeatTimer();
    setPromptSpeaking(true);

    const startedAt = Date.now();
    await playAudioOrSpeak(question.questionAudioSrc, question.question, { delayMs });
    const minimumPromptLockMs = delayMs + 2400;
    const elapsedMs = Date.now() - startedAt;
    if (elapsedMs < minimumPromptLockMs) {
      await wait(minimumPromptLockMs - elapsedMs);
    }

    if (run !== promptRunRef.current) {
      return;
    }

    setPromptSpeaking(false);
    if (!answeredRef.current) {
      promptRepeatTimer.current = window.setTimeout(() => {
        if (!answeredRef.current) {
          void playQuestionPrompt(0);
        }
      }, 4200);
    }
  };

  useEffect(() => {
    clearAdvanceTimer();
    clearPromptRepeatTimer();
    clearTreatTimer();
    answeredRef.current = false;
    setShuffleKey((key) => key + 1);
    setSelectedId(null);
    setWrongId(null);
    setLocked(false);
    setPromptSpeaking(true);
    setCelebrating(false);
    setFeedingShark(false);
    setActiveVideo(null);
    void preloadSharkBiteSound();
    void playQuestionPrompt(120);

    return () => {
      clearAdvanceTimer();
      clearPromptRepeatTimer();
      clearTreatTimer();
      promptRunRef.current += 1;
      stopSpokenAudio();
    };
  }, [question]);

  const replayQuestion = () => {
    clearAdvanceTimer();
    void playQuestionPrompt(0);
  };

  const goPrevious = () => {
    requestPortraitLock();
    if (index === 0) {
      return;
    }
    clearAdvanceTimer();
    clearPromptRepeatTimer();
    promptRunRef.current += 1;
    stopSpokenAudio();
    setIndex((current) => Math.max(0, current - 1));
  };

  const goNext = () => {
    requestPortraitLock();
    clearAdvanceTimer();
    clearPromptRepeatTimer();
    promptRunRef.current += 1;
    stopSpokenAudio();
    setActiveVideo(null);
    if (index >= questions.length - 1) {
      onFinish(starsRef.current);
      return;
    }
    setIndex((next) => next + 1);
  };

  const handleCorrect = async (option: AnswerOption) => {
    requestPortraitLock();
    answeredRef.current = true;
    clearPromptRepeatTimer();
    promptRunRef.current += 1;
    setSelectedId(option.id);
    setLocked(true);
    setPromptSpeaking(false);
    setCelebrating(true);
    setFeedingShark(true);
    setStars((count) => {
      const next = count + 1;
      starsRef.current = next;
      return next;
    });
    clearTreatTimer();
    treatTimer.current = window.setTimeout(() => {
      setFeedingShark(false);
      setSnackIndex((current) => (current + 1) % sharkSnacks.length);
    }, 2100);

    await playSharkBiteSound();
    await wait(120);
    const answerResult = await playAudioOrSpeak(question.answerAudioSrc, question.answerSentence, { delayMs: 0 });
    if (answerResult === "cancelled") {
      return;
    }

    window.setTimeout(() => setActiveVideo(question.videoSrc), 350);
  };

  const handleWrong = (option: AnswerOption) => {
    requestPortraitLock();
    setWrongId(option.id);
    void playTryAgainSound();
    window.setTimeout(() => setWrongId(null), 620);
    clearPromptRepeatTimer();
    promptRepeatTimer.current = window.setTimeout(() => {
      if (!answeredRef.current) {
        void playQuestionPrompt(0);
      }
    }, 900);
  };

  const selectAnswer = (option: AnswerOption) => {
    requestPortraitLock();
    if (inputLocked) {
      return;
    }

    if (option.id === question.correct.id) {
      void handleCorrect(option);
    } else {
      handleWrong(option);
    }
  };

  return (
    <section className="screen game-screen">
      <header className="game-header">
        <div className="progress-pill">{index + 1} of {questions.length}</div>
        <div className="stars-pill">{stars} stars</div>
      </header>

      <div className="question-zone">
        <h1>{question.question}</h1>
      </div>

      <nav className="game-controls" aria-label="Game controls">
        <button
          className="control-button"
          type="button"
          onClick={goPrevious}
          disabled={index === 0 || inputLocked}
        >
          <ChevronLeft aria-hidden="true" />
          <span>Previous</span>
        </button>
        <button className="control-button repeat-control" type="button" onClick={replayQuestion} disabled={locked || promptSpeaking}>
          <Volume2 aria-hidden="true" />
          <span>Repeat</span>
        </button>
        <button className="control-button" type="button" onClick={goNext} disabled={inputLocked}>
          <span>Next</span>
          <ChevronRight aria-hidden="true" />
        </button>
      </nav>

      <div className="shark-stage" aria-hidden="true">
        <Shark
          mood={celebrating ? "celebrate" : "idle"}
          feeding={feedingShark}
          snackSrc={`/assets/images/snacks/${sharkSnack.id}.png`}
          snackAlt={sharkSnack.label}
        />
      </div>

      <div className="answers-grid">
        {answers.map((answer) => {
          const state =
            selectedId === answer.id ? "correct" : wrongId === answer.id ? "wrong" : "idle";
          return (
            <AnswerCard
              key={answer.id}
              option={answer}
              state={state}
              disabled={inputLocked}
              onSelect={selectAnswer}
            />
          );
        })}
      </div>

      {activeVideo && <RewardVideo src={activeVideo} onComplete={goNext} />}
    </section>
  );
}
