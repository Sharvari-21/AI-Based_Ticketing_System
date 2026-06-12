import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true },
    status: {
      type: String,
      enum: ["open", "in_progress", "pending", "resolved", "closed"],
      default: "open",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true },
    assignedAgent: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    tags: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

// Indexes designed for the required filters
ticketSchema.index({ status: 1 });
ticketSchema.index({ priority: 1 });
ticketSchema.index({ assignedAgent: 1 });
ticketSchema.index({ customer: 1 });
ticketSchema.index({ createdAt: -1 });
// Text index for search by title/description
ticketSchema.index({ title: "text", description: "text" });
// Compound index for common dashboard query: status + priority sorted by recency
ticketSchema.index({ status: 1, priority: 1, createdAt: -1 });

export default mongoose.model("Ticket", ticketSchema);