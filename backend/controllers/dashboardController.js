import asyncHandler from "express-async-handler";
import Ticket from "../models/Ticket.js";

// @desc Get dashboard statistics + chart data
// @route GET /api/dashboard/stats
export const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalTickets,
    openTickets,
    resolvedTickets,
    criticalTickets,
    statusBreakdown,
    priorityBreakdown,
    monthlyTickets,
    resolutionTrend,
  ] = await Promise.all([
    Ticket.countDocuments({}),
    Ticket.countDocuments({ status: { $in: ["open", "in_progress", "pending"] } }),
    Ticket.countDocuments({ status: { $in: ["resolved", "closed"] } }),
    Ticket.countDocuments({ priority: "urgent" }),

    // Pie chart: tickets by status
    Ticket.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),

    // Bar chart: priority distribution
    Ticket.aggregate([
      { $group: { _id: "$priority", count: { $sum: 1 } } },
    ]),

    // Line chart: tickets created per month (last 6 months)
    Ticket.aggregate([
      {
        $match: {
          createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 5)) },
        },
      },
      {
        $group: {
          _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]),

    // Area chart: resolved tickets per month (last 6 months) — resolution trend
    Ticket.aggregate([
      {
        $match: {
          status: { $in: ["resolved", "closed"] },
          updatedAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 5)) },
        },
      },
      {
        $group: {
          _id: { year: { $year: "$updatedAt" }, month: { $month: "$updatedAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]),
  ]);

  const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // Fill in missing months with 0 so charts don't have gaps
  const fillLastSixMonths = (data) => {
    const now = new Date();
    const result = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const match = data.find((x) => x._id.year === d.getFullYear() && x._id.month === d.getMonth() + 1);
      result.push({ month: MONTH_NAMES[d.getMonth()], count: match ? match.count : 0 });
    }
    return result;
  };

  res.json({
    success: true,
    data: {
      totals: {
        total: totalTickets,
        open: openTickets,
        resolved: resolvedTickets,
        critical: criticalTickets,
      },
      statusBreakdown: statusBreakdown.map((s) => ({ name: s._id, value: s.count })),
      priorityBreakdown: priorityBreakdown.map((p) => ({ name: p._id, value: p.count })),
      monthlyTickets: fillLastSixMonths(monthlyTickets),
      resolutionTrend: fillLastSixMonths(resolutionTrend),
    },
  });
});