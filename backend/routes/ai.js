import express from "express";
import { param, body } from "express-validator";
import { editInsight } from "../controllers/aiController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

router.use(protect);

router.patch(
  "/:id",
  [
    param("id").isMongoId(),
    body("suggestedPriority").optional().isIn(["low", "medium", "high", "urgent"]),
    body("sentiment").optional().isIn(["positive", "neutral", "frustrated", "angry"]),
  ],
  validate,
  editInsight
);

export default router;