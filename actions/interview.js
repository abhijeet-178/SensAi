"use server";

import { db } from "@/lib/inngest/prisma";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
});

// ==============================
// Generate Quiz
// ==============================

export async function generateQuiz(language = "JavaScript") {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const user = await db.user.findUnique({
    where: {
      clerkUserId: userId,
    },
    select: {
      industry: true,
      skills: true,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  const prompt = `
Generate exactly 10 technical interview multiple-choice questions.

Industry:
${user.industry}

Skills:
${user.skills?.join(", ") || "General"}

Programming Language:
${language}

Rules:

- Generate questions ONLY about ${language}.
- Do NOT include questions from any other programming language.
- Difficulty: Medium to Hard.
- Each question must have exactly 4 options.
- Only one correct answer.
- Include a short explanation.
- Return ONLY valid JSON.
- Do NOT use markdown.
- Do NOT wrap JSON inside \`\`\`.

Return exactly this format:

{
  "questions": [
    {
      "question": "",
      "options": [
        "",
        "",
        "",
        ""
      ],
      "correctAnswer": "",
      "explanation": ""
    }
  ]
}
`;

  try {
    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        temperature: 0.3,
        responseMimeType: "application/json",
      },
    });

    const text = result.response.text().trim();

    const parsed = JSON.parse(text);

    if (
      !parsed.questions ||
      !Array.isArray(parsed.questions) ||
      parsed.questions.length !== 10
    ) {
      throw new Error("Invalid Gemini response");
    }

    return parsed.questions;
  } catch (error) {
    console.error("Quiz Generation Error:", error);
    throw new Error("Failed to generate quiz");
  }
}

// ==============================
// Save Quiz Result
// ==============================

export async function saveQuizResult(
  questions,
  answers,
  score
) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const user = await db.user.findUnique({
    where: {
      clerkUserId: userId,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  const questionResults = questions.map((question, index) => ({
    question: question.question,
    answer: question.correctAnswer,
    userAnswer: answers[index],
    isCorrect: question.correctAnswer === answers[index],
    explanation: question.explanation,
  }));

  const wrongAnswers = questionResults.filter(
    (q) => !q.isCorrect
  );

  let improvementTip = null;

  if (wrongAnswers.length > 0) {
    const wrongQuestionsText = wrongAnswers
      .map(
        (q) => `
Question: ${q.question}

Correct Answer: ${q.answer}

User Answer: ${q.userAnswer}
`
      )
      .join("\n");

    const improvementPrompt = `
The user answered these interview questions incorrectly.

${wrongQuestionsText}

Provide a concise improvement tip.

Rules:

- Maximum 2 sentences.
- Encourage learning.
- Mention only the topics to study.
- Don't mention the user's mistakes directly.
`;

    try {
      const result = await model.generateContent(improvementPrompt);

      improvementTip = result.response
        .text()
        .trim();
    } catch (error) {
      console.error(
        "Improvement Tip Error:",
        error
      );
    }
  }

  try {
    const assessment = await db.assessment.create({
      data: {
        userId: user.id,
        quizScore: score,
        category: "Technical",
        questions: questionResults,
        improvementTip,
      },
    });

    return assessment;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to save quiz result");
  }
}

// ==============================
// Get Assessments
// ==============================

export async function getAssessments() {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const user = await db.user.findUnique({
    where: {
      clerkUserId: userId,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  try {
    return await db.assessment.findMany({
      where: {
        userId: user.id,
      },
      include: {
        questions: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  } catch (error) {
    console.error(error);
    throw new Error("Failed to fetch assessments");
  }
}