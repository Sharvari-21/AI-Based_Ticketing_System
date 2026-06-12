import asyncHandler from "express-async-handler";
import mongoose from "mongoose";
import Ticket from "../models/Ticket.js";
import Customer from "../models/Customer.js";
import TicketMessage from "../models/TicketMessage.js";
import TicketStatusHistory from "../models/TicketStatusHistory.js";
import AIInsight from "../models/AIInsight.js";

// @desc List tickets with filters + pagination
// @route GET /api/tickets
export const getTickets = asyncHandler(async (req, res) => {
  const { status, priority, assignedAgent, customer, search, page = 1, limit = 10 } = req.query;

  const query = {};
  if (status) query.status = status;
  if (priority) query.priority = priority;
  if (assignedAgent) query.assignedAgent = assignedAgent;
  if (customer) query.customer = customer;
  if (search) {
    query.$text = { $search: search };
  }

  const pageNum = Math.max(parseInt(page), 1);
  const limitNum = Math.min(Math.max(parseInt(limit), 1), 100);
  const skip = (pageNum - 1) * limitNum;

  const [tickets, total] = await Promise.all([
    Ticket.find(query)
      .populate("customer", "name email company")
      .populate("assignedAgent", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Ticket.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: tickets,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
});

// @desc Get single ticket with messages, history, latest AI insight
// @route GET /api/tickets/:id
export const getTicketById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error("Invalid ticket ID");
  }

  const ticket = await Ticket.findById(id)
    .populate("customer")
    .populate("assignedAgent", "name email")
    .populate("createdBy", "name email");

  if (!ticket) {
    res.status(404);
    throw new Error("Ticket not found");
  }

  const [messages, statusHistory, aiInsight] = await Promise.all([
    TicketMessage.find({ ticket: id }).populate("author", "name email role").sort({ createdAt: 1 }),
    TicketStatusHistory.find({ ticket: id }).populate("changedBy", "name email").sort({ createdAt: -1 }),
    AIInsight.findOne({ ticket: id }).sort({ createdAt: -1 }),
  ]);

  res.json({
    success: true,
    data: { ticket, messages, statusHistory, aiInsight },
  });
});

// @desc Create ticket (creates/links customer too)
// @route POST /api/tickets
export const createTicket = asyncHandler(async (req, res) => {
  const { title, description, priority, customer, tags } = req.body;

  let customerDoc;
  if (customer._id) {
    customerDoc = await Customer.findById(customer._id);
    if (!customerDoc) {
      res.status(404);
      throw new Error("Customer not found");
    }
  } else {
    // upsert by email to avoid duplicates
    customerDoc = await Customer.findOneAndUpdate(
      { email: customer.email },
      { name: customer.name, email: customer.email, company: customer.company || "", phone: customer.phone || "" },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  const ticket = await Ticket.create({
    title,
    description,
    priority: priority || "medium",
    customer: customerDoc._id,
    createdBy: req.user._id,
    tags: tags || [],
  });

  await TicketStatusHistory.create({
    ticket: ticket._id,
    fromStatus: null,
    toStatus: "open",
    changedBy: req.user._id,
    note: "Ticket created",
  });

  const populated = await Ticket.findById(ticket._id)
    .populate("customer")
    .populate("assignedAgent", "name email");

  res.status(201).json({ success: true, data: populated });
});

// @desc Update ticket status
// @route PATCH /api/tickets/:id/status
export const updateTicketStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, note } = req.body;

  const ticket = await Ticket.findById(id);
  if (!ticket) {
    res.status(404);
    throw new Error("Ticket not found");
  }

  const fromStatus = ticket.status;
  if (fromStatus === status) {
    res.status(400);
    throw new Error(`Ticket is already in '${status}' status`);
  }

  ticket.status = status;
  await ticket.save();

  await TicketStatusHistory.create({
    ticket: id,
    fromStatus,
    toStatus: status,
    changedBy: req.user._id,
    note: note || "",
  });

  res.json({ success: true, data: ticket });
});

// @desc Assign ticket to agent
// @route PATCH /api/tickets/:id/assign
export const assignTicket = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { agentId } = req.body;

  const ticket = await Ticket.findByIdAndUpdate(
    id,
    { assignedAgent: agentId || null },
    { new: true }
  )
    .populate("assignedAgent", "name email")
    .populate("customer", "name email company");

  if (!ticket) {
    res.status(404);
    throw new Error("Ticket not found");
  }

  res.json({ success: true, data: ticket });
});

// @desc Add internal comment / message
// @route POST /api/tickets/:id/messages
export const addMessage = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { message, isInternal = true } = req.body;

  const ticket = await Ticket.findById(id);
  if (!ticket) {
    res.status(404);
    throw new Error("Ticket not found");
  }

  const newMessage = await TicketMessage.create({
    ticket: id,
    author: req.user._id,
    message,
    isInternal,
  });

  const populated = await newMessage.populate("author", "name email role");

  res.status(201).json({ success: true, data: populated });
});