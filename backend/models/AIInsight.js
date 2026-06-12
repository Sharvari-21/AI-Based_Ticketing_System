import mongoose from "mongoose";

const aiInsightSchema = new mongoose.Schema(
  {
    ticket: { type: mongoose.Schema.Types.ObjectId, ref: "Ticket", required: true },
    summary: { type: String, default: "" },
    suggestedPriority: {
      type: String,
      enum: ["low", "medium", "high", "urgent", null],
      default: null,
    },
    sentiment: {
      type: String,
      enum: ["positive", "neutral", "frustrated", "angry", null],
      default: null,
    },
    nextAction: { type: String, default: "" },
    confidence: { type: Number, min: 0, max: 1, default: 0.5 }, // model self-reported confidence
    rawModelResponse: { type: String, default: "" }, // for debugging/audit
    isEdited: { type: Boolean, default: false }, // agent manually edited AI output
    editedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    generatedBy: { type: String, default: "gemini-2.0-flash" },
    status: {
      type: String,
      enum: ["success", "low_confidence", "failed"],
      default: "success",
    },
  },
  { timestamps: true }
);

// Latest insight per ticket is the most common query
aiInsightSchema.index({ ticket: 1, createdAt: -1 });

export default mongoose.model("AIInsight", aiInsightSchema);