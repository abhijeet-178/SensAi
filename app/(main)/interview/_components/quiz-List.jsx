"use client";

import { useState } from "react";
import { format } from "date-fns";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import QuizResult from "./quiz-result";

export default function QuizList({ assessments = [] }) {
  const router = useRouter();
  const [selectedQuiz, setSelectedQuiz] = useState(null);

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="gradient-title text-3xl md:text-4xl">
                Recent Quizzes
              </CardTitle>

              <CardDescription>
                Review your previous quiz performance.
              </CardDescription>
            </div>

            <Button onClick={() => router.push("/interview/mock")}>
              Start New Quiz
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          {assessments.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground">
              No quiz history found.
            </div>
          ) : (
            <div className="space-y-4">
              {assessments.map((assessment, index) => (
                <Card
                  key={assessment.id}
                  className="cursor-pointer transition-all hover:bg-muted/50 hover:shadow-md"
                  onClick={() => setSelectedQuiz(assessment)}
                >
                  <CardHeader>
                    <CardTitle className="text-2xl gradient-title">
                      Quiz #{index + 1}
                    </CardTitle>

                    <CardDescription className="flex items-center justify-between">
                      <span>
                        Score:{" "}
                        <span className="font-semibold">
                          {assessment.quizScore.toFixed(1)}%
                        </span>
                      </span>

                      <span>
                        {format(
                          new Date(assessment.createdAt),
                          "dd MMM yyyy, hh:mm a"
                        )}
                      </span>
                    </CardDescription>
                  </CardHeader>

                  {assessment.improvementTip && (
                    <CardContent>
                      <div className="rounded-md border bg-muted p-3">
                        <h4 className="font-medium">
                          Improvement Tip
                        </h4>

                        <p className="mt-1 text-sm text-muted-foreground">
                          {assessment.improvementTip}
                        </p>
                      </div>
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={!!selectedQuiz}
        onOpenChange={(open) => {
          if (!open) setSelectedQuiz(null);
        }}
      >
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Quiz Result</DialogTitle>
          </DialogHeader>

          {selectedQuiz && (
            <QuizResult
              result={selectedQuiz}
              hideStartNew
              onStartNew={() => router.push("/interview/mock")}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}