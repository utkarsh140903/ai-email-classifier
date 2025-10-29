import { NextRequest, NextResponse } from "next/server";
import { ChatOpenAI } from "@langchain/openai";
import { PromptTemplate } from "@langchain/core/prompts";

const classificationPrompt = PromptTemplate.fromTemplate(`
You are an email classification assistant. Classify the following email into ONE of these categories:
- Important: Personal or work-related emails that require immediate attention
- Promotions: Sales, discounts, and marketing campaigns
- Social: Social networks, friends, and family
- Marketing: Marketing emails, newsletters, and notifications
- Spam: Unwanted or unsolicited emails
- General: If none of the above categories match

Email Details:
From: {from}
Subject: {subject}
Body: {body}

Respond with ONLY the category name (Important, Promotions, Social, Marketing, Spam, or General).
`);

export async function POST(request: NextRequest) {
  try {
    const { emails, apiKey } = await request.json();

    if (!apiKey) {
      return NextResponse.json(
        { error: "OpenAI API key is required" },
        { status: 400 }
      );
    }

    if (!emails || !Array.isArray(emails)) {
      return NextResponse.json(
        { error: "Emails array is required" },
        { status: 400 }
      );
    }

    const model = new ChatOpenAI({
      modelName: "gpt-4o",
      openAIApiKey: apiKey,
      temperature: 0,
    });

    // Classify each email
    const classificationPromises = emails.map(async (email: any) => {
      try {
        const prompt = await classificationPrompt.format({
          from: email.from || email.senderName,
          subject: email.subject,
          body: email.snippet || email.body || "",
        });

        const response = await model.invoke(prompt);
        const category = response.content.toString().trim();

        // Validate category
        const validCategories = [
          "Important",
          "Promotions",
          "Social",
          "Marketing",
          "Spam",
          "General",
        ];

        const finalCategory = validCategories.includes(category)
          ? category
          : "General";

        return {
          id: email.id,
          category: finalCategory,
        };
      } catch (error) {
        console.error(`Error classifying email ${email.id}:`, error);
        return {
          id: email.id,
          category: "General",
        };
      }
    });

    const classifications = await Promise.all(classificationPromises);

    return NextResponse.json({ classifications });
  } catch (error: any) {
    console.error("Error in classification:", error);
    return NextResponse.json(
      { error: error.message || "Failed to classify emails" },
      { status: 500 }
    );
  }
}
