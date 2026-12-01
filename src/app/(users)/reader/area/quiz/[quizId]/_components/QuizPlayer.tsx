"use client";

import { useState, useTransition } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { RestartQuizButton } from "./RestartQuizButton";

interface QuizPlayerProps {
  quiz: {
    id: string;
    title: string;
    pointsPerHit: number;
  };
  questions: {
    id: string;
    title: string;
    options: {
      id: string;
      text: string;
    }[];
  }[];
  session: {
    score: number;
    answeredIds: string[];
  };
}

export function QuizPlayer({
  quiz,
  questions,
  session,
}: QuizPlayerProps) {
  const [isPending, startTransition] = useTransition();

  // Depois de recomeçar, nenhuma pergunta conta como respondida.
  const [answeredIds, setAnsweredIds] = useState(session.answeredIds);
  const [currentIndex, setCurrentIndex] = useState(() => {
    return questions.findIndex(
      (q) => !session.answeredIds.includes(q.id)
    );
  });
  const [hasAnswered, setHasAnswered] = useState(session.answeredIds.length > 0);

  function handleRestarted() {
    setAnsweredIds([]);
    setSelectedOption(null);
    setFeedback(null);
    setHasAnswered(false);
    setCurrentIndex(questions.length > 0 ? 0 : -1);
  }

  const [selectedOption, setSelectedOption] =
    useState<string | null>(null);

  const [feedback, setFeedback] = useState<
    "correct" | "wrong" | null
  >(null);

  const isFinished = currentIndex === -1;

  const currentQuestion = questions[currentIndex];

  /* =========================
   * HANDLERS
   * ========================= */

  function handleAnswer(optionId: string) {
    if (!currentQuestion || isPending) return;

    setSelectedOption(optionId);

    startTransition(async () => {
      const response = await fetch(`/api/v1/reader/quizzes/${quiz.id}/answers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId: currentQuestion.id, optionId }),
      });
      const res = (await response.json()) as { correct?: boolean };

      setFeedback(res.correct ? "correct" : "wrong");
      setHasAnswered(true);

      setTimeout(() => {
        setFeedback(null);
        setSelectedOption(null);

        const nextIndex = questions.findIndex(
          (q, idx) =>
            idx > currentIndex &&
            !answeredIds.includes(q.id)
        );

        setCurrentIndex(nextIndex === -1 ? -1 : nextIndex);
      }, 900);
    });
  }

  /* =========================
   * FINALIZADO
   * ========================= */

  if (isFinished) {
    return (
      <div className="max-w-xl mx-auto mt-10 text-center space-y-4">
        <h1 className="text-2xl font-semibold">
          Quiz finalizado 🎉
        </h1>

        <p className="text-muted-foreground">
          Você concluiu o quiz <strong>{quiz.title}</strong>.
        </p>

        <div className="flex flex-col sm:flex-row gap-2 justify-center">
          <RestartQuizButton quizId={quiz.id} onRestarted={handleRestarted} />
          <Button asChild variant="outline">
            <Link href="/reader/area/quiz">Voltar aos quizzes</Link>
          </Button>
        </div>
      </div>
    );
  }

  /* =========================
   * UI
   * ========================= */

  return (
    <div className="max-w-xl mx-auto mt-8 space-y-4">
      <div className="flex items-center justify-between gap-2 my-2">
        <Link href={"/reader/area/quiz"}>
          <Button className="cursor-pointer">
            Voltar
          </Button>
        </Link>
        {hasAnswered && (
          <RestartQuizButton
            quizId={quiz.id}
            label="Recomeçar"
            variant="ghost"
            size="sm"
            onRestarted={handleRestarted}
          />
        )}
      </div>
      <h1 className="text-lg font-semibold text-center">
        {quiz.title}
      </h1>

      <p className="text-sm text-muted-foreground text-center">
        Pergunta {currentIndex + 1} de {questions.length}
      </p>

      <Card>
        <CardContent className="p-6 space-y-4">
          <h2 className="font-medium text-base">
            {currentQuestion.title}
          </h2>

          <div className="space-y-2">
            {currentQuestion.options.map((opt) => {
              const isSelected = selectedOption === opt.id;

              return (
                <Button
                  key={opt.id}
                  variant="outline"
                  className={cn(
                    "w-full justify-start",
                    isSelected &&
                      feedback === "correct" &&
                      "border-green-600 bg-green-50",
                    isSelected &&
                      feedback === "wrong" &&
                      "border-red-600 bg-red-50"
                  )}
                  disabled={!!selectedOption}
                  onClick={() => handleAnswer(opt.id)}
                >
                  {opt.text}
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
