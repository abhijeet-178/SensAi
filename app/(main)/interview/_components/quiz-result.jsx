"use client";

import { CheckCircle2, XCircle, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Badge,
} from "@/components/ui/badge";

export default function QuizResult({
  result,
  onStartNew,
  hideStartNew = false,
}) {
  if (!result) return null;

  const score = Number(result.quizScore || 0);

  const totalQuestions = result.questions?.length || 0;

  const correctAnswers =
    result.questions?.filter((q) => q.isCorrect).length || 0;

  const wrongAnswers = totalQuestions - correctAnswers;

  const getScoreColor = () => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="space-y-6">

      {/* Summary Card */}

      <Card>

        <CardHeader>

          <CardTitle className="text-3xl text-center">
            Quiz Result
          </CardTitle>

        </CardHeader>

        <CardContent className="space-y-6">

          <div className="text-center">

            <div
              className={`text-6xl font-bold ${getScoreColor()}`}
            >
              {score.toFixed(1)}%
            </div>

            <p className="text-muted-foreground mt-2">
              Your Technical Quiz Score
            </p>

          </div>

          <div className="grid grid-cols-3 gap-4">

            <Card>

              <CardContent className="py-6 text-center">

                <div className="text-3xl font-bold">
                  {totalQuestions}
                </div>

                <div className="text-muted-foreground text-sm">
                  Questions
                </div>

              </CardContent>

            </Card>

            <Card>

              <CardContent className="py-6 text-center">

                <div className="text-3xl font-bold text-green-600">
                  {correctAnswers}
                </div>

                <div className="text-muted-foreground text-sm">
                  Correct
                </div>

              </CardContent>

            </Card>

            <Card>

              <CardContent className="py-6 text-center">

                <div className="text-3xl font-bold text-red-600">
                  {wrongAnswers}
                </div>

                <div className="text-muted-foreground text-sm">
                  Wrong
                </div>

              </CardContent>

            </Card>

          </div>

          {result.improvementTip && (

            <Card className="border-blue-300">

              <CardHeader>

                <CardTitle className="text-lg">
                  Improvement Tip
                </CardTitle>

              </CardHeader>

              <CardContent>

                <p className="text-muted-foreground">
                  {result.improvementTip}
                </p>

              </CardContent>

            </Card>

          )}

          {!hideStartNew && (

            <Button
              onClick={onStartNew}
              className="w-full"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Start New Quiz
            </Button>

          )}

        </CardContent>

      </Card>

      {/* Question Review Starts Here */}
            <Card>
        <CardHeader>
          <CardTitle>
            Question Review
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          {result.questions?.map((question, index) => (
            <div
              key={index}
              className="rounded-lg border p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-semibold flex-1">
                  {index + 1}. {question.question}
                </h3>

                {question.isCorrect ? (
                  <Badge className="bg-green-600 hover:bg-green-600">
                    <CheckCircle2 className="mr-1 h-4 w-4" />
                    Correct
                  </Badge>
                ) : (
                  <Badge variant="destructive">
                    <XCircle className="mr-1 h-4 w-4" />
                    Wrong
                  </Badge>
                )}
              </div>

              <div className="space-y-2">

                <div>
                  <span className="font-medium">
                    Your Answer:
                  </span>

                  <p
                    className={
                      question.isCorrect
                        ? "text-green-600"
                        : "text-red-600"
                    }
                  >
                    {question.userAnswer || "Not Answered"}
                  </p>
                </div>

                <div>
                  <span className="font-medium">
                    Correct Answer:
                  </span>

                  <p className="text-green-600">
                    {question.answer}
                  </p>
                </div>

                <div>
                  <span className="font-medium">
                    Explanation:
                  </span>

                  <p className="text-muted-foreground">
                    {question.explanation}
                  </p>
                </div>

              </div>
            </div>
          ))}
        </CardContent>
      </Card>

    </div>
  );
}