import mongoose from "mongoose";

const statusHistorySchema = new mongoose.Schema(
  {
    ticket: { type: mongoose.Schema.Types.ObjectId, ref: "Ticket", required: true },
    fromStatus: { type: String, default: null },
    toStatus: { type: String, required: true },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    note: { type: String, default: "" },
  },
  { timestamps: true }
);

statusHistorySchema.index({ ticket: 1, createdAt: -1 });

export default mongoose.model("TicketStatusHistory", statusHistorySchema);