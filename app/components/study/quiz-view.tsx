import { useState } from "react";
import { CheckCircle2Icon, XCircleIcon, RotateCcwIcon, PartyPopperIcon } from "lucide-react";

import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { Progress } from "~/components/ui/progress";
import { ConceptReview } from "~/components/study/concept-review";
import type { Mcq } from "~/lib/schema";
import { cn } from "~/lib/utils";

interface QuizViewProps {
  mcqs: Mcq[];
  packTitle: string;
}

export function QuizView({ mcqs, packTitle }: QuizViewProps) {
  const [pool, setPool] = useState(mcqs);
  const [answers, setAnswers] = useState<(number | null)[]>(() => Array(mcqs.length).fill(null));
  const [submitted, setSubmitted] = useState(false);
  const [round, setRound] = useState(1);

  const answeredCount = answers.filter((a) => a !== null).length;
  const correctCount = submitted
    ? answers.filter((a, i) => a === pool[i].correctIndex).length
    : 0;
  const wrongIndices = submitted
    ? answers.map((a, i) => (a !== pool[i].correctIndex ? i : -1)).filter((i) => i !== -1)
    : [];
  const allCorrect = submitted && wrongIndices.length === 0;

  const conceptGaps = submitted
    ? Array.from(
        wrongIndices
          .reduce((map, i) => {
            const mcq = pool[i];
            const selected = answers[i];
            const mistake = {
              question: mcq.question,
              yourAnswer: selected !== null ? mcq.options[selected] : "(no answer)",
              correctAnswer: mcq.options[mcq.correctIndex],
              explanation: mcq.explanation,
            };
            const existing = map.get(mcq.concept);
            if (existing) existing.push(mistake);
            else map.set(mcq.concept, [mistake]);
            return map;
          }, new Map<string, { question: string; yourAnswer: string; correctAnswer: string; explanation: string }[]>())
          .entries(),
      ).map(([concept, mistakes]) => ({ concept, mistakes }))
    : [];

  function selectAnswer(qIndex: number, optionIndex: number) {
    if (submitted) return;
    setAnswers((prev) => {
      const next = [...prev];
      next[qIndex] = optionIndex;
      return next;
    });
  }

  function submitQuiz() {
    setSubmitted(true);
  }

  function retestWrong() {
    const wrongQuestions = wrongIndices.map((i) => pool[i]);
    setPool(wrongQuestions);
    setAnswers(Array(wrongQuestions.length).fill(null));
    setSubmitted(false);
    setRound((r) => r + 1);
  }

  return (
    <div className="space-y-6">
      {round > 1 && (
        <Badge variant="secondary" className="w-fit">
          Retest round {round}
        </Badge>
      )}

      {!submitted && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              {answeredCount} of {pool.length} answered
            </span>
          </div>
          <Progress value={(answeredCount / pool.length) * 100} />
        </div>
      )}

      {submitted && (
        <div
          className={cn(
            "animate-in fade-in slide-in-from-top-2 flex items-center gap-3 rounded-xl border p-4 duration-300",
            allCorrect ? "border-emerald-500/30 bg-emerald-500/5" : "border-border bg-muted/40",
          )}
        >
          {allCorrect ? (
            <PartyPopperIcon className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <CheckCircle2Icon className="size-5 shrink-0 text-muted-foreground" />
          )}
          <div>
            <p className="text-sm font-medium text-foreground">
              {correctCount} / {pool.length} correct
            </p>
            <p className="text-sm text-muted-foreground">
              {allCorrect ? "Nice work — you got everything right." : "Review the concepts below, then retest what you missed."}
            </p>
          </div>
        </div>
      )}

      {submitted && conceptGaps.length > 0 && (
        <ConceptReview gaps={conceptGaps} packTitle={packTitle} />
      )}

      <div className="space-y-5">
        {pool.map((mcq, qIndex) => {
          const selected = answers[qIndex];
          const isWrong = submitted && selected !== mcq.correctIndex;

          return (
            <div
              key={`${round}-${qIndex}`}
              className={cn(
                "rounded-xl border p-4 transition-colors",
                submitted && (isWrong ? "border-destructive/30" : "border-emerald-500/30"),
              )}
            >
              <p className="mb-3 text-sm font-medium text-foreground">
                {qIndex + 1}. {mcq.question}
              </p>
              <div className="space-y-2">
                {mcq.options.map((option, optIndex) => {
                  const isSelected = selected === optIndex;
                  const isCorrectOption = optIndex === mcq.correctIndex;

                  return (
                    <button
                      key={optIndex}
                      type="button"
                      disabled={submitted}
                      onClick={() => selectAnswer(qIndex, optIndex)}
                      className={cn(
                        "flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors",
                        !submitted && isSelected && "border-primary bg-primary/5",
                        !submitted && !isSelected && "border-border hover:bg-muted/50",
                        submitted && isCorrectOption && "border-emerald-500/40 bg-emerald-500/10",
                        submitted && isSelected && !isCorrectOption && "border-destructive/40 bg-destructive/10",
                        submitted && !isSelected && !isCorrectOption && "border-border opacity-60",
                      )}
                    >
                      {submitted ? (
                        isCorrectOption ? (
                          <CheckCircle2Icon className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        ) : isSelected ? (
                          <XCircleIcon className="size-4 shrink-0 text-destructive" />
                        ) : (
                          <span className="size-4 shrink-0" />
                        )
                      ) : (
                        <span
                          className={cn(
                            "flex size-4 shrink-0 items-center justify-center rounded-full border text-[10px]",
                            isSelected ? "border-primary bg-primary text-primary-foreground" : "border-border",
                          )}
                        />
                      )}
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>
              {submitted && isWrong && (
                <p className="mt-3 text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">Why: </span>
                  {mcq.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {!submitted ? (
        <Button onClick={submitQuiz} disabled={answeredCount < pool.length} className="w-full sm:w-auto">
          Submit quiz
        </Button>
      ) : !allCorrect ? (
        <Button onClick={retestWrong} className="w-full sm:w-auto">
          <RotateCcwIcon className="size-3.5" />
          Retest {wrongIndices.length} wrong answer{wrongIndices.length === 1 ? "" : "s"}
        </Button>
      ) : null}
    </div>
  );
}
