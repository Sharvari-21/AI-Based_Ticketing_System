import express from "express";
import { body, param } from "express-validator";
import {
  getTickets,
  getTicketById,
  createTicket,
  updateTicketStatus,
  assignTicket,
  addMessage,
} from "../controllers/ticketController.js";
import { generateInsight, editInsight } from "../controllers/aiController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

router.use(protect); // all ticket routes require auth

router.get("/", getTickets);

router.get("/:id", param("id").isMongoId(), validate, getTicketById);

router.post(
  "/",
  [
    body("title").trim().notEmpty().withMessage("Title is required"),
    body("description").trim().notEmpty().withMessage("Description is required"),
    body("priority").optional().isIn(["low", "medium", "high", "urgent"]),
    body("customer.email").isEmail().withMessage("Valid customer email is required"),
    body("customer.name").trim().notEmpty().withMessage("Customer name is required"),
  ],
  validate,
  createTicket
);

router.patch(
  "/:id/status",
  [
    param("id").isMongoId(),
    body("status").isIn(["open", "in_progress", "pending", "resolved", "closed"]),
  ],
  validate,
  updateTicketStatus
);

router.patch(
  "/:id/assign",
  [param("id").isMongoId(), body("agentId").optional({ nullable: true }).isMongoId()],
  validate,
  assignTicket
);

router.post(
  "/:id/messages",
  [param("id").isMongoId(), body("message").trim().notEmpty().withMessage("Message cannot be empty")],
  validate,
  addMessage
);

// AI endpoints scoped under ticket
router.post("/:id/ai-insight", param("id").isMongoId(), validate, generateInsight);

export default router;