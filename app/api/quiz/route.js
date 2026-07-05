import { NextResponse } from "next/server";
import { generateQuiz } from "@/actions/interview";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);

    const language =
      searchParams.get("language") || "JavaScript";

    const quiz = await generateQuiz(language);

    return NextResponse.json(quiz, {
      status: 200,
    });
  } catch (error) {
    console.error("Quiz API Error:", error);

    return NextResponse.json(
      {
        error: error.message || "Failed to generate quiz",
      },
      {
        status: 500,
      }
    );
  }
}