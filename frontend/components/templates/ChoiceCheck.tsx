"use client";

import { cn } from "@/lib/utils";
import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { RotateCcw } from "lucide-react";

export type ChoiceCheckCard = {
  type: "ChoiceCheck";
  id?: string;
  title: string;
  prompt: string;
  options: string[];
  correct_index: number;
  explanation?: string[];
  shuffle?: boolean;
  attempts?: number;
};

export type ChoiceCheckResult = {
  type: "ChoiceCheckResult";
  id?: string;
  selected_index: number;
  is_correct: boolean;
  attempt_used: number;
};

type ChoiceCheckProps = {
  card: ChoiceCheckCard;
  onResult?: (event: ChoiceCheckResult) => void;
  className?: string;
  theme?: "dark" | "light";
};

type OptionItem = { label: string; originalIndex: number };

function clampInt(value: number, min: number, max: number) {
  const next = Math.floor(Number(value));
  if (!Number.isFinite(next)) return min;
  return Math.min(max, Math.max(min, next));
}

function shuffleInPlace<T>(items: T[]) {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const j = Math.floor(Math.random() * (index + 1));
    [items[index], items[j]] = [items[j], items[index]];
  }
  return items;
}

function validateCard(card: ChoiceCheckCard | null | undefined) {
  if (!card || card.type !== "ChoiceCheck") return null;
  if (!card.title?.trim()) return null;
  if (!card.prompt?.trim()) return null;
  if (!Array.isArray(card.options)) return null;
  if (card.options.length < 2 || card.options.length > 5) return null;
  if (!Number.isInteger(card.correct_index)) return null;
  if (card.correct_index < 0 || card.correct_index >= card.options.length) return null;

  const attempts = clampInt(card.attempts ?? 1, 1, 3);
  const shuffle = card.shuffle ?? true;
  const explanation =
    Array.isArray(card.explanation) && card.explanation.length
      ? card.explanation.slice(0, 2)
      : undefined;

  return { ...card, attempts, shuffle, explanation };
}

export default function ChoiceCheck({ card, onResult, className, theme = "dark" }: ChoiceCheckProps) {
  const validated = useMemo(() => validateCard(card), [card]);
  const isDark = theme !== "light";

  const [orderedOptions, setOrderedOptions] = useState<OptionItem[]>([]);
  const [selectedOriginalIndex, setSelectedOriginalIndex] = useState<number | null>(null);
  const [attemptUsed, setAttemptUsed] = useState(0);
  const [feedback, setFeedback] = useState<"correct" | "incorrect" | null>(null);
  const [locked, setLocked] = useState(false);
  const [shuffleEnabled, setShuffleEnabled] = useState(validated?.shuffle ?? true);
  const [revealed, setRevealed] = useState(false);
  const [liveStatus, setLiveStatus] = useState("");
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!validated) {
      setOrderedOptions([]);
      setSelectedOriginalIndex(null);
      setAttemptUsed(0);
      setFeedback(null);
      setLocked(false);
      setRevealed(false);
      setLiveStatus("");
      optionRefs.current = [];
      return;
    }
  }, [validated]);

  useEffect(() => {
    if (!validated) {
      setShuffleEnabled(true);
      return;
    }
    setShuffleEnabled(validated.shuffle ?? true);
  }, [validated?.id, validated?.shuffle]);

  useEffect(() => {
    if (!validated) {
      setOrderedOptions([]);
      setSelectedOriginalIndex(null);
      setAttemptUsed(0);
      setFeedback(null);
      setLocked(false);
      setRevealed(false);
      setLiveStatus("");
      optionRefs.current = [];
      return;
    }

    const nextOptions: OptionItem[] = validated.options.map((label, originalIndex) => ({
      label,
      originalIndex,
    }));

    const shuffled = shuffleEnabled ? shuffleInPlace([...nextOptions]) : nextOptions;

    setOrderedOptions(shuffled);
    setSelectedOriginalIndex(null);
    setAttemptUsed(0);
    setFeedback(null);
    setLocked(false);
    setRevealed(false);
    setLiveStatus("");
    optionRefs.current = [];
  }, [
    validated?.id,
    validated?.title,
    validated?.prompt,
    validated?.attempts,
    validated?.correct_index,
    validated?.options,
    shuffleEnabled,
  ]);

  if (!validated) {
    return (
      <div
        className={cn(
          "w-full max-w-3xl",
          isDark
            ? "text-white drop-shadow-[0_10px_28px_rgba(0,0,0,0.65)]"
            : "text-slate-900 drop-shadow-[0_10px_20px_rgba(0,0,0,0.18)]",
          className,
        )}
      >
        <div className={isDark ? "text-white/70" : "text-slate-400"}>…</div>
      </div>
    );
  }

  const attemptsTotal = validated.attempts ?? 1;
  const attemptsRemaining = Math.max(0, attemptsTotal - attemptUsed);
  const canRetry = feedback === "incorrect" && attemptsRemaining > 0;
  const canReveal = feedback === "incorrect" && attemptsRemaining <= 0 && !revealed;
  const helperText =
    feedback === "correct"
      ? validated.explanation?.[1] ?? "Nice work — that was the right choice."
      : revealed
        ? validated.explanation?.[1] ?? "Answer highlighted."
        : feedback === "incorrect"
          ? validated.explanation?.[0] ??
            (attemptsRemaining > 0 ? "Not quite. Try another option." : "No attempts left.")
          : "Pick the option that fits best.";
  const surfaceStyles = isDark
    ? "bg-slate-950/80 border border-slate-800 text-slate-50 shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
    : "bg-white border border-slate-200 text-slate-900 shadow-[0_10px_30px_rgba(15,23,42,0.08)]";
  const focusRing = isDark
    ? "focus:ring-slate-400/40 focus:ring-offset-0"
    : "focus:ring-slate-300 focus:ring-offset-0";
  const mutedText = isDark ? "text-slate-300/80" : "text-slate-600";

  const handleSelect = (option: OptionItem) => {
    if (locked) return;
    if (attemptUsed >= attemptsTotal) return;

    const nextAttempt = attemptUsed + 1;
    const isCorrect = option.originalIndex === validated.correct_index;

    setSelectedOriginalIndex(option.originalIndex);
    setAttemptUsed(nextAttempt);
    setFeedback(isCorrect ? "correct" : "incorrect");
    setLocked(true);
    setRevealed(false);
    setLiveStatus(isCorrect ? "Correct answer selected." : "Incorrect. Try again.");

    onResult?.({
      type: "ChoiceCheckResult",
      id: validated.id,
      selected_index: option.originalIndex,
      is_correct: isCorrect,
      attempt_used: nextAttempt,
    });
  };

  const handleRetry = () => {
    if (!canRetry) return;
    setSelectedOriginalIndex(null);
    setFeedback(null);
    setLocked(false);
    setRevealed(false);
    setLiveStatus("Retry. Choose an option.");
  };

  const focusOptionByIndex = (index: number) => {
    const safeIndex = ((index % orderedOptions.length) + orderedOptions.length) % orderedOptions.length;
    const target = optionRefs.current[safeIndex];
    target?.focus();
  };

  const handleOptionKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    if (orderedOptions.length <= 1) return;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      focusOptionByIndex(index + 1);
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      focusOptionByIndex(index - 1);
    }
  };

  const handleReveal = () => {
    if (!canReveal) return;
    setRevealed(true);
    setLocked(true);
    setLiveStatus(
      `Answer revealed: ${validated.options[validated.correct_index] ?? "correct option"}.`,
    );
  };

  return (
    <div
      className={cn(
        "relative mx-auto w-full max-w-5xl px-3 sm:px-6",
        isDark ? "text-white" : "text-slate-900",
        className,
      )}
    >
      <div className={cn("relative flex flex-col gap-6 sm:gap-7 rounded-2xl p-6 sm:p-8", surfaceStyles)}>
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            {validated.title ? (
              <p
                className={cn(
                  "text-xs font-semibold uppercase tracking-[0.16em]",
                  isDark ? "text-slate-400" : "text-slate-500",
                )}
              >
                {validated.title}
              </p>
            ) : null}
            <h2
              className={cn(
                "text-2xl sm:text-3xl font-semibold leading-snug tracking-tight text-balance",
                isDark ? "text-white" : "text-slate-900",
              )}
            >
              {validated.prompt}
            </h2>
          </div>
          <div
            className={cn(
              "flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium whitespace-nowrap",
              isDark ? "border-slate-800 bg-slate-900/70 text-slate-200" : "border-slate-200 bg-slate-50 text-slate-700",
            )}
            aria-label="Attempts remaining"
          >
            <span>{attemptsRemaining}</span>
            <span className="text-slate-500">/</span>
            <span>{attemptsTotal}</span>
            <span className="text-slate-500">left</span>
          </div>
        </div>

        <div role="radiogroup" aria-label={validated.prompt} className="flex w-full flex-col gap-3">
          {orderedOptions.map((option, index) => {
            const isSelected = selectedOriginalIndex === option.originalIndex;
            const showCorrect = feedback === "correct" && isSelected;
            const showIncorrect = feedback === "incorrect" && isSelected;
            const showRevealed = revealed && option.originalIndex === validated.correct_index;
            const letter = String.fromCharCode(65 + index);
            const feedbackId = `choice-feedback-${option.originalIndex}`;
            const hasFeedback = showCorrect || showIncorrect || showRevealed;
            const feedbackLabel = showCorrect
              ? "Correct"
              : showIncorrect
                ? "Not quite"
                : showRevealed
                  ? "Answer"
                  : null;
            const feedbackHelp =
              (showCorrect && (validated.explanation?.[1] ?? "Nice work!")) ||
              (showIncorrect && (validated.explanation?.[0] ?? "Give it another try.")) ||
              (showRevealed && (validated.explanation?.[1] ?? "This is the right choice."));

            const toneClasses = showCorrect || showRevealed
              ? isDark
                ? "border-emerald-500/50 bg-emerald-500/5 text-emerald-100"
                : "border-emerald-500/70 bg-emerald-50 text-emerald-700"
              : showIncorrect
                ? isDark
                  ? "border-amber-500/60 bg-amber-500/5 text-amber-100"
                  : "border-amber-400 bg-amber-50 text-amber-700"
                : isSelected
                  ? isDark
                    ? "border-slate-700 bg-slate-900/80"
                    : "border-slate-300 bg-slate-50"
                  : isDark
                    ? "border-slate-800 hover:border-slate-600"
                    : "border-slate-200 hover:border-slate-300";

            return (
              <button
                key={`${option.originalIndex}-${option.label}`}
                type="button"
                disabled={locked}
                onClick={() => handleSelect(option)}
                role="radio"
                aria-checked={isSelected}
                aria-describedby={hasFeedback ? feedbackId : undefined}
                className={cn(
                  "group w-full rounded-xl border px-4 py-3 text-left text-base sm:text-lg leading-relaxed transition focus:outline-none",
                  focusRing,
                  locked ? "cursor-not-allowed opacity-85" : "cursor-pointer",
                  feedback && !isSelected && !showRevealed && "opacity-80",
                  toneClasses,
                )}
                onKeyDown={(event) => handleOptionKeyDown(event, index)}
                ref={(node) => {
                  optionRefs.current[index] = node;
                }}
              >
                <span className="flex w-full items-start gap-3">
                  <span
                    className={cn(
                      "mt-0.5 inline-flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full border text-sm font-semibold transition",
                      showCorrect || showRevealed
                        ? isDark
                          ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-100"
                          : "border-emerald-500/70 bg-emerald-500/10 text-emerald-700"
                        : showIncorrect
                          ? isDark
                            ? "border-amber-500/60 bg-amber-500/10 text-amber-100"
                            : "border-amber-400 bg-amber-100 text-amber-700"
                          : isSelected
                            ? isDark
                              ? "border-slate-600 bg-slate-800 text-white"
                              : "border-slate-300 bg-slate-100 text-slate-900"
                            : isDark
                              ? "border-slate-700 bg-slate-900 text-slate-200"
                              : "border-slate-200 bg-white text-slate-900",
                    )}
                  >
                    {letter}
                  </span>
                  <div className="flex flex-1 flex-col gap-1 text-left">
                    <span className="leading-relaxed text-balance">{option.label}</span>
                    {hasFeedback && (
                      <span
                        id={feedbackId}
                        className={cn(
                          "text-sm",
                          showCorrect || showRevealed
                            ? isDark
                              ? "text-emerald-200"
                              : "text-emerald-700"
                            : isDark
                              ? "text-amber-200"
                              : "text-amber-700",
                        )}
                      >
                        {feedbackLabel}
                        {feedbackHelp ? <span className="ml-2 opacity-80">{feedbackHelp}</span> : null}
                      </span>
                    )}
                  </div>
                  {(showCorrect || showRevealed || showIncorrect) && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "flex h-7 w-7 flex-shrink-0 items-center justify-center text-sm font-semibold",
                        showCorrect || showRevealed
                          ? isDark
                            ? "text-emerald-200"
                            : "text-emerald-700"
                          : isDark
                            ? "text-amber-200"
                            : "text-amber-700",
                      )}
                    >
                      {showCorrect || showRevealed ? "✓" : "!"}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <span className={mutedText}>{helperText}</span>
          <div className="flex items-center gap-3">
            {canReveal && (
              <button
                type="button"
                onClick={handleReveal}
                className={cn(
                  "underline-offset-4 transition hover:underline",
                  isDark ? "text-slate-200 hover:text-white" : "text-slate-700 hover:text-slate-900",
                )}
                aria-label="Reveal answer"
                title="Reveal the correct answer"
              >
                Reveal answer
              </button>
            )}
            {canRetry && (
              <button
                type="button"
                onClick={handleRetry}
                className={cn(
                  "inline-flex items-center gap-2 underline-offset-4 transition hover:underline",
                  isDark ? "text-slate-200 hover:text-white" : "text-slate-700 hover:text-slate-900",
                )}
                aria-label="Try again"
                title={`${attemptsRemaining} attempt${attemptsRemaining === 1 ? "" : "s"} left`}
              >
                <RotateCcw className="h-4 w-4" />
                Retry
              </button>
            )}
          </div>
        </div>

        <div aria-live="polite" className="sr-only">
          {liveStatus ||
            (revealed && `Correct answer is ${validated.options[validated.correct_index]}.`)}
        </div>

        <div aria-live="polite" className="sr-only">
          {helperText}
        </div>

        <div aria-live="polite" className="sr-only">
          Attempts remaining {attemptsRemaining} out of {attemptsTotal}
        </div>

        <div aria-live="assertive" className="sr-only">
          {feedback === "correct"
            ? "Correct answer selected."
            : feedback === "incorrect"
              ? "Incorrect answer selected."
              : null}
        </div>
      </div>
    </div>
  );
}
