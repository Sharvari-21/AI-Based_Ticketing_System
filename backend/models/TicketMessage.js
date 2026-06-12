import mongoose from "mongoose";

const ticketMessageSchema = new mongoose.Schema(
  {
    ticket: { type: mongoose.Schema.Types.ObjectId, ref: "Ticket", required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    message: { type: String, required: true, trim: true },
    isInternal: { type: Boolean, default: true }, // internal note vs customer-visible
  },
  { timestamps: true }
);

// Fetch all messages for a ticket, sorted chronologically
ticketMessageSchema.index({ ticket: 1, createdAt: 1 });

export default mongoose.model("TicketMessage", ticketMessageSchema);