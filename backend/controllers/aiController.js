import asyncHandler from "express-async-handler";
import Ticket from "../models/Ticket.js";
import TicketMessage from "../models/TicketMessage.js";
import AIInsight from "../models/AIInsight.js";
import { generateTicketInsight } from "../utils/geminiClient.js";

// @desc Generate (or regenerate) AI insight for a ticket
// @route POST /api/tickets/:id/ai-insight
export const generateInsight = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const ticket = await Ticket.findById(id);
  if (!ticket) {
    res.status(404);
    throw new Error("Ticket not found");
  }

  const messages = await TicketMessage.find({ ticket: id }).sort({ createdAt: 1 }).limit(10);

  let insightData;
  let status = "success";

  try {
    const { rawText, parsed } = await generateTicketInsight({
      title: ticket.title,
      description: ticket.description,
      messages,
    });

    if (!parsed.valid) {
      // AI returned unparseable output — store a failed record, don't crash the UX
      const failedInsight = await AIInsight.create({
        ticket: id,
        status: "failed",
        rawModelResponse: rawText?.slice(0, 2000) || "",
        generatedBy: process.env.GEMINI_MODEL || "gemini-2.0-flash",
      });
      return res.status(200).json({
        success: true,
        data: failedInsight,
        warning: "AI returned an unexpected format. Please try regenerating.",
      });
    }

    status = parsed.confidence < 0.5 ? "low_confidence" : "success";

    insightData = {
      ticket: id,
      summary: parsed.summary,
      suggestedPriority: parsed.suggestedPriority,
      sentiment: parsed.sentiment,
      nextAction: parsed.nextAction,
      confidence: parsed.confidence,
      rawModelResponse: rawText.slice(0, 2000),
      generatedBy: process.env.GEMINI_MODEL || "gemini-2.0-flash",
      status,
    };
  } catch (err) {
    console.error(`[AI Insight] Generation failed for ticket ${id}:`, err.message);
    console.error(err);

    const failedInsight = await AIInsight.create({
      ticket: id,
      status: "failed",
      rawModelResponse: err.message?.slice(0, 500) || "Unknown error",
      generatedBy: process.env.GEMINI_MODEL || "gemini-2.0-flash",
    });
    return res.status(200).json({
      success: true,
      data: failedInsight,
      warning: `AI service error: ${err.message}`, // show real reason in dev
    });
  }

  const insight = await AIInsight.create(insightData);
  res.status(201).json({ success: true, data: insight });
});

// @desc Agent edits an AI insight manually
// @route PATCH /api/ai-insights/:id
export const editInsight = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { summary, suggestedPriority, sentiment, nextAction } = req.body;

  const insight = await AIInsight.findById(id);
  if (!insight) {
    res.status(404);
    throw new Error("AI insight not found");
  }

  if (summary !== undefined) insight.summary = summary;
  if (suggestedPriority !== undefined) insight.suggestedPriority = suggestedPriority;
  if (sentiment !== undefined) insight.sentiment = sentiment;
  if (nextAction !== undefined) insight.nextAction = nextAction;

  insight.isEdited = true;
  insight.editedBy = req.user._id;

  await insight.save();

  res.json({ success: true, data: insight });
});