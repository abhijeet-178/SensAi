"use client";

import { useState } from "react";
import { toast } from "sonner";
import { BarLoader } from "react-spinners";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import QuizResult from "./quiz-result";

const LANGUAGES = [
  "JavaScript",
  "TypeScript",
  "React",
  "Node.js",
  "Express.js",
  "MongoDB",
  "SQL",
  "Java",
  "Python",
  "C",
  "C++",
  "C#",
  "Go",
  "Rust",
  "PHP",
];

export default function Quiz() {
  const [language, setLanguage] = useState("");

  const [quizData, setQuizData] = useState(null);
  const [resultData, setResultData] = useState(null);

  const [currentQuestion, setCurrentQuestion] = useState(0);

  const [answers, setAnswers] = useState([]);

  const [generatingQuiz, setGeneratingQuiz] =
    useState(false);

  const [savingResult, setSavingResult] =
    useState(false);

  const [showExplanation, setShowExplanation] =
    useState(false);

  // ================================
  // Generate Quiz
  // ================================

  const generateQuizFn = async () => {
    if (!language) {
      toast.error("Please select a language.");
      return;
    }

    setGeneratingQuiz(true);

    try {
      const res = await fetch(
        `/api/quiz?language=${encodeURIComponent(language)}`
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.error || "Failed to generate quiz."
        );
      }

      setQuizData(data);
      setAnswers(new Array(data.length).fill(null));
      setCurrentQuestion(0);
      setShowExplanation(false);
      setResultData(null);
    } catch (error) {
      console.error(error);
      toast.error(error.message);
    } finally {
      setGeneratingQuiz(false);
    }
  };

  // ================================
  // Save Quiz
  // ================================

  const saveQuizResultFn = async (
    quiz,
    userAnswers,
    score
  ) => {
    setSavingResult(true);

    try {
      const res = await fetch("/api/quiz/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          quizData: quiz,
          answers: userAnswers,
          score,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.error || "Failed to save result."
        );
      }

      setResultData(data);

      toast.success("Quiz completed successfully!");
    } catch (error) {
      console.error(error);
      toast.error(error.message);
    } finally {
      setSavingResult(false);
    }
  };

  // ================================
  // Handle Answer
  // ================================

  const handleAnswer = (value) => {
    const updatedAnswers = [...answers];
    updatedAnswers[currentQuestion] = value;

    setAnswers(updatedAnswers);
  };

  // ================================
  // Score
  // ================================

  const calculateScore = () => {
    let correct = 0;

    answers.forEach((answer, index) => {
      if (answer === quizData[index].correctAnswer) {
        correct++;
      }
    });

    return Number(
      ((correct / quizData.length) * 100).toFixed(1)
    );
  };

  // ================================
  // Finish Quiz
  // ================================

  const finishQuiz = async () => {
    const score = calculateScore();

    await saveQuizResultFn(
      quizData,
      answers,
      score
    );
  };

  // ================================
  // Next Question
  // ================================

  const handleNext = () => {
    if (currentQuestion < quizData.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
      setShowExplanation(false);
    } else {
      finishQuiz();
    }
  };

  // ================================
  // Start New Quiz
  // ================================

  const startNewQuiz = () => {
    setQuizData(null);
    setResultData(null);
    setCurrentQuestion(0);
    setAnswers([]);
    setShowExplanation(false);
  };

  // ================================
  // Loading
  // ================================

  if (generatingQuiz) {
    return (
      <BarLoader
        width={"100%"}
        color="gray"
        className="mt-4"
      />
    );
  }

  // ================================
  // Result Screen
  // ================================
  console.log("resultData:", resultData);
  if (resultData) {
    return (
      <div className="mx-2">
        <QuizResult
          result={resultData}
          onStartNew={startNewQuiz}
        />
      </div>
    );
  }
    // ================================
  // Language Selection Screen
  // ================================

  if (!quizData) {
    return (
      <Card className="mx-2">
        <CardHeader>
          <CardTitle>
            Ready to test your knowledge?
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            This quiz contains 10 technical interview
            questions. Select a programming language
            before starting.
          </p>

          <div className="space-y-2">
            <Label>Programming Language</Label>

            <Select
              value={language}
              onValueChange={setLanguage}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select Language" />
              </SelectTrigger>

              <SelectContent>
                {LANGUAGES.map((lang) => (
                  <SelectItem
                    key={lang}
                    value={lang}
                  >
                    {lang}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>

        <CardFooter>
          <Button
            className="w-full"
            onClick={generateQuizFn}
            disabled={!language}
          >
            Start Quiz
          </Button>
        </CardFooter>
      </Card>
    );
  }

  const question = quizData[currentQuestion];

  // ================================
  // Quiz Screen
  // ================================

  return (
    <Card className="mx-2">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>
            Question {currentQuestion + 1} of{" "}
            {quizData.length}
          </CardTitle>

          <span className="text-sm font-semibold text-blue-600">
            {language}
          </span>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <h2 className="text-lg font-semibold">
          {question.question}
        </h2>

        <RadioGroup
          value={answers[currentQuestion] || ""}
          onValueChange={handleAnswer}
          className="space-y-3"
        >
          {question.options.map((option, index) => (
            <div
              key={index}
              className="flex items-center space-x-2 rounded-md border p-3"
            >
              <RadioGroupItem
                id={`option-${index}`}
                value={option}
              />

              <Label
                htmlFor={`option-${index}`}
                className="cursor-pointer flex-1"
              >
                {option}
              </Label>
            </div>
          ))}
        </RadioGroup>

        {showExplanation && (
          <div className="rounded-lg border bg-muted p-4">
            <h3 className="font-semibold mb-2">
              Explanation
            </h3>

            <p className="text-muted-foreground">
              {question.explanation}
            </p>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex justify-between">
        {!showExplanation ? (
          <Button
            variant="outline"
            onClick={() =>
              setShowExplanation(true)
            }
            disabled={
              !answers[currentQuestion]
            }
          >
            Show Explanation
          </Button>
        ) : (
          <div />
        )}

        <Button
          onClick={handleNext}
          disabled={
            !answers[currentQuestion] ||
            savingResult
          }
        >
          {savingResult
            ? "Saving..."
            : currentQuestion ===
              quizData.length - 1
            ? "Finish Quiz"
            : "Next Question"}
        </Button>
      </CardFooter>
    </Card>
  );
}