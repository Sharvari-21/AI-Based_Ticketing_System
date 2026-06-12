import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
dotenv.config();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const MODEL_NAME = process.env.GEMINI_MODEL || "gemini-2.0-flash";

const SYSTEM_INSTRUCTION = `You are an AI assistant for a customer support dashboard.
Given a support ticket's title, description, and recent messages, analyze it and respond
with ONLY a valid JSON object (no markdown, no code fences, no extra text) in this exact shape:

{
  "summary": "1-2 sentence summary of the issue",
  "suggestedPriority": "low" | "medium" | "high" | "urgent",
  "sentiment": "positive" | "neutral" | "frustrated" | "angry",
  "nextAction": "1 short actionable next step for the agent",
  "confidence": a number between 0 and 1 representing your confidence in this analysis
}`;

export async function generateTicketInsight({ title, description, messages = [] }) {
  console.log(`[Gemini] Using model: ${MODEL_NAME}`);
  console.log(`[Gemini] API key present: ${!!process.env.GEMINI_API_KEY}`);

  const model = genAI.getGenerativeModel({
    model: MODEL_NAME,
    systemInstruction: SYSTEM_INSTRUCTION,
  });

  const messageContext = messages
    .map((m) => `- ${m.isInternal ? "[Internal note]" : "[Customer]"}: ${m.message}`)
    .join("\n");

  const prompt = `Ticket Title: ${title}

Description: ${description}

Recent Messages:
${messageContext || "(no messages yet)"}

Analyze this ticket and return the JSON object as instructed.`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    console.log(`[Gemini] Raw response:`, text);
    return { rawText: text, parsed: safeParseAIJson(text) };
  } catch (err) {
    console.error(`[Gemini] API call failed:`, err.message);
    console.error(`[Gemini] Full error:`, err);
    throw err; // re-throw so aiController catches it and stores the real message
  }
}

function safeParseAIJson(text) {
  try {
    const cleaned = text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned);

    const validPriorities = ["low", "medium", "high", "urgent"];
    const validSentiments = ["positive", "neutral", "frustrated", "angry"];

    return {
      summary: typeof parsed.summary === "string" ? parsed.summary.slice(0, 1000) : "",
      suggestedPriority: validPriorities.includes(parsed.suggestedPriority)
        ? parsed.suggestedPriority
        : "medium",
      sentiment: validSentiments.includes(parsed.sentiment) ? parsed.sentiment : "neutral",
      nextAction: typeof parsed.nextAction === "string" ? parsed.nextAction.slice(0, 500) : "",
      confidence:
        typeof parsed.confidence === "number" && parsed.confidence >= 0 && parsed.confidence <= 1
          ? parsed.confidence
          : 0.5,
      valid: true,
    };
  } catch (err) {
    console.error(`[Gemini] JSON parse failed:`, err.message);
    return { valid: false, error: err.message };
  }
}