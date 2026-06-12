import express from "express";
import asyncHandler from "express-async-handler";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// List agents (for assignment dropdown)
router.get(
  "/agents",
  protect,
  asyncHandler(async (req, res) => {
    const agents = await User.find({ isActive: true }).select("name email role");
    res.json({ success: true, data: agents });
  })
);

export default router;