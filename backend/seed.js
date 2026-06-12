import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.js";
import Customer from "./models/Customer.js";
import Ticket from "./models/Ticket.js";
import TicketMessage from "./models/TicketMessage.js";
import TicketStatusHistory from "./models/TicketStatusHistory.js";

dotenv.config();

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected. Seeding...");

  await Promise.all([
    User.deleteMany({}),
    Customer.deleteMany({}),
    Ticket.deleteMany({}),
    TicketMessage.deleteMany({}),
    TicketStatusHistory.deleteMany({}),
  ]);

  const admin = await User.create({
    name: "Admin Agent",
    email: "admin@codesncoffee.com",
    password: "password123",
    role: "admin",
  });

  const agent1 = await User.create({
    name: "Sharvari More",
    email: "sharvari@codesncoffee.com",
    password: "password123",
    role: "agent",
  });

  const customer1 = await Customer.create({
    name: "Riya Shah",
    email: "riya@acmecorp.com",
    company: "Acme Corp",
    phone: "9876543210",
  });

  const customer2 = await Customer.create({
    name: "Karan Mehta",
    email: "karan@globex.com",
    company: "Globex Inc",
    phone: "9123456780",
  });

  const ticket1 = await Ticket.create({
    title: "Unable to access billing invoices",
    description:
      "After upgrading to the Pro plan yesterday, I can no longer view or download past invoices from the billing section. The page just shows a spinner indefinitely.",
    status: "open",
    priority: "high",
    customer: customer1._id,
    assignedAgent: agent1._id,
    createdBy: admin._id,
    tags: ["billing", "bug"],
  });

  const ticket2 = await Ticket.create({
    title: "Feature request: dark mode",
    description: "Would love to see a dark mode option in the dashboard settings.",
    status: "open",
    priority: "low",
    customer: customer2._id,
    createdBy: admin._id,
    tags: ["feature-request"],
  });

  const ticket3 = await Ticket.create({
    title: "Login fails with 500 error intermittently",
    description:
      "Roughly 1 in 5 login attempts return a 500 error. Refreshing and trying again usually works. This started after the last deployment.",
    status: "in_progress",
    priority: "urgent",
    customer: customer1._id,
    assignedAgent: agent1._id,
    createdBy: agent1._id,
    tags: ["bug", "auth"],
  });

  await TicketMessage.create([
    {
      ticket: ticket1._id,
      author: agent1._id,
      message: "Checked billing service logs, looking into a possible cache issue.",
      isInternal: true,
    },
    {
      ticket: ticket3._id,
      author: agent1._id,
      message: "Reproduced the issue locally. Seems related to session token race condition.",
      isInternal: true,
    },
  ]);

  await TicketStatusHistory.create([
    { ticket: ticket1._id, fromStatus: null, toStatus: "open", changedBy: admin._id, note: "Ticket created" },
    { ticket: ticket2._id, fromStatus: null, toStatus: "open", changedBy: admin._id, note: "Ticket created" },
    { ticket: ticket3._id, fromStatus: null, toStatus: "open", changedBy: agent1._id, note: "Ticket created" },
    { ticket: ticket3._id, fromStatus: "open", toStatus: "in_progress", changedBy: agent1._id, note: "Investigation started" },
  ]);

  console.log("Seed complete.");
  console.log("Login with: admin@codesncoffee.com / password123  OR  sharvari@codesncoffee.com / password123");
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});