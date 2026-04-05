"use server";

import { db } from "@/lib/inngest/prisma";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
});

/**
 * Generate AI insights for a given industry
 */
export const generateAIInsights = async (industry) => {
  if (!industry) throw new Error("Industry is required");

  const prompt = `
Analyze the current state of the ${industry} industry and provide insights in ONLY the following JSON format without any additional notes or explanations:
{
  "salaryRanges": [
    { "role": "string", "min": number, "max": number, "median": number, "location": "string" }
  ],
  "growthRate": number,
  "demandLevel": "High" | "Medium" | "Low",
  "topSkills": ["skill1", "skill2"],
  "marketOutlook": "Positive" | "Neutral" | "Negative",
  "keyTrends": ["trend1", "trend2"],
  "recommendedSkills": ["skill1", "skill2"]
}
IMPORTANT: Return ONLY the JSON. No notes, text, or markdown.
Include at least 5 common roles, 5 skills, and 5 trends.
`;

  try {
    // ✅ Wrap input in array to satisfy SDK
    const result = await model.generateContent([{ text: prompt }]);

    if (!result || !result.response || !result.response.text) {
      throw new Error("Invalid response from AI");
    }

    const text = await result.response.text();
    const cleanedText = text.replace(/```(?:json)?|```/g, "").trim();
    const insights = JSON.parse(cleanedText);

    // Validate required fields
    if (!Array.isArray(insights.salaryRanges)) throw new Error("Invalid salaryRanges");
    if (typeof insights.growthRate !== "number") throw new Error("Invalid growthRate");
    if (!["High", "Medium", "Low"].includes(insights.demandLevel)) throw new Error("Invalid demandLevel");
    if (!Array.isArray(insights.topSkills)) throw new Error("Invalid topSkills");
    if (!Array.isArray(insights.keyTrends)) throw new Error("Invalid keyTrends");
    if (!Array.isArray(insights.recommendedSkills)) throw new Error("Invalid recommendedSkills");

    return insights;
  } catch (error) {
    console.error("Error generating AI insights:", error.message);
    throw new Error("Failed to generate AI insights");
  }
};



/**
 * Get or create industry insights for a user
 */
export async function getIndustryInsights() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
    include: { industryInsight: true },
  });

  if (!user) throw new Error("User not found");
  if (!user.industry) throw new Error("User industry not set");

  // Return existing insights if available
  if (user.industryInsight) return user.industryInsight;

  try {
    const insights = await generateAIInsights(user.industry);

    const industryInsight = await db.industryInsight.create({
      data: {
        industry: user.industry,
        salaryRanges: insights.salaryRanges ?? [],
        growthRate: insights.growthRate ?? 0,
        demandLevel: insights.demandLevel ?? "Medium",
        topSkills: insights.topSkills ?? [],
        marketOutlook: insights.marketOutlook ?? "Neutral",
        keyTrends: insights.keyTrends ?? [],
        recommendedSkills: insights.recommendedSkills ?? [],
        nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week later
      },
    });

    return industryInsight;
  } catch (error) {
    console.error("Error generating or saving industry insights:", error.message);
    throw new Error("Failed to generate or save industry insights");
  }
}

/**
 * Update user profile and create industry insights if missing
 */
export async function updateUser(data) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  try {
    const result = await db.$transaction(async (tx) => {
      // Ensure industry insights exist
      let industryInsight = await tx.industryInsight.findUnique({
        where: { industry: data.industry },
      });

      if (!industryInsight) {
        const insights = await generateAIInsights(data.industry);

        industryInsight = await tx.industryInsight.create({
          data: {
            industry: data.industry,
            salaryRanges: insights.salaryRanges ?? [],
            growthRate: insights.growthRate ?? 0,
            demandLevel: insights.demandLevel ?? "Medium",
            topSkills: insights.topSkills ?? [],
            marketOutlook: insights.marketOutlook ?? "Neutral",
            keyTrends: insights.keyTrends ?? [],
            recommendedSkills: insights.recommendedSkills ?? [],
            nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          },
        });
      }

      // Update user profile
      const updatedUser = await tx.user.update({
        where: { id: user.id },
        data: {
          industry: data.industry,
          experience: data.experience,
          bio: data.bio,
          skills: data.skills,
        },
      });

      return { updatedUser, industryInsight };
    }, { timeout: 20000 }); // increased timeout for AI

    return {
      success: true,
      user: result.updatedUser,
      industryInsight: result.industryInsight,
    };
  } catch (error) {
    console.error("Error updating user and industry:", error.message);
    throw new Error("Failed to update profile and industry insights");
  }
}

/**
 * Check if the user is onboarded
 */
export async function getUserOnboardingStatus() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  try {
    const user = await db.user.findUnique({
      where: { clerkUserId: userId },
      select: { industry: true },
    });

    if (!user) throw new Error("User not found");

    return { isOnboarded: !!user.industry };
  } catch (error) {
    console.error("Error checking onboarding status:", error.message);
    throw new Error("Failed to check onboarding status");
  }
}
