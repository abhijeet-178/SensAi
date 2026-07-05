import { NextResponse } from "next/server";
import { saveQuizResult } from "@/actions/interview";

export async function POST(req) {
  try {
    const body = await req.json();

    const { quizData, answers, score } = body;

    // Validate request body
    if (!quizData || !answers || score === undefined) {
      return NextResponse.json(
        {
          error: "Missing required fields",
        },
        {
          status: 400,
        }
      );
    }

    const result = await saveQuizResult(
      quizData,
      answers,
      score
    );

    return NextResponse.json(result, {
      status: 200,
    });
  } catch (error) {
    console.error("Save Quiz Error:", error);

    return NextResponse.json(
      {
        error: error.message || "Failed to save quiz result",
      },
      {
        status: 500,
      }
    );
  }
}