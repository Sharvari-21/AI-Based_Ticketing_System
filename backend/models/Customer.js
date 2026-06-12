import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    company: { type: String, trim: true, default: "" },
    phone: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

// Compound index: fast lookup + dedupe by email
customerSchema.index({ email: 1 }, { unique: true });
customerSchema.index({ name: "text", company: "text" });

export default mongoose.model("Customer", customerSchema);