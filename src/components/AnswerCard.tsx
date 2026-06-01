import { Check } from "lucide-react";
import type { AnswerOption } from "../data/questions";

type AnswerState = "idle" | "correct" | "wrong";

type AnswerCardProps = {
  option: AnswerOption;
  state: AnswerState;
  disabled: boolean;
  onSelect: (option: AnswerOption) => void;
};

export function AnswerCard({ option, state, disabled, onSelect }: AnswerCardProps) {
  return (
    <button
      type="button"
      className={`answer-card answer-${state}`}
      onClick={() => onSelect(option)}
      disabled={disabled}
      aria-label={option.label}
    >
      <span className="answer-image-frame">
        <img src={option.imageSrc} alt="" draggable="false" />
      </span>
      <span className="answer-label">{option.label}</span>
      <span className="answer-check" aria-hidden="true">
        <Check />
      </span>
    </button>
  );
}
