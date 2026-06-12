import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  LineChart, Line, PieChart, Pie, Cell, BarChart, Bar,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import {
  FaTicketAlt, FaChartLine, FaCheckCircle, FaExclamationTriangle, FaPlus,
} from "react-icons/fa";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/Loader";

const STATUS_COLORS = {
  open: "#3b82f6",
  in_progress: "#eab308",
  pending: "#f97316",
  resolved: "#22c55e",
  closed: "#9ca3af",
};

const PRIORITY_COLORS = {
  low: "#9ca3af",
  medium: "#3b82f6",
  high: "#f97316",
  urgent: "#ef4444",
};

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/dashboard/stats")
      .then(({ data }) => setStats(data.data))
      .catch((err) => setError(err.response?.data?.message || "Failed to load dashboard"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader text="Loading dashboard..." />;
  if (error) return <div className="alert alert-error">{error}</div>;

  return (
    <div className="page">
            {/* Hero Section */}
            <section className="hero-banner">
              <div className="hero-text">
                <h1>Welcome back, {user?.name?.split(" ")[0]} 👋</h1>
                <p>Here's what's happening with your support tickets today.</p>
                <Link to="/tickets/new" className="btn btn-primary">
                  <FaPlus /> New Ticket
                </Link>
              </div>
            </section>

            {/* Stat Cards */}
            <section className="stats-grid">
              <div className="stat-card stat-blue">
                <div className="stat-icon"><FaTicketAlt /></div>
                <div>
                  <p className="stat-label">Total Tickets</p>
                  <h2>{stats.totals.total}</h2>
                </div>
              </div>
              <div className="stat-card stat-yellow">
                <div className="stat-icon"><FaChartLine /></div>
                <div>
                  <p className="stat-label">Open Tickets</p>
                  <h2>{stats.totals.open}</h2>
                </div>
              </div>
              <div className="stat-card stat-green">
                <div className="stat-icon"><FaCheckCircle /></div>
                <div>
                  <p className="stat-label">Resolved Tickets</p>
                  <h2>{stats.totals.resolved}</h2>
                </div>
              </div>
              <div className="stat-card stat-red">
                <div className="stat-icon"><FaExclamationTriangle /></div>
                <div>
                  <p className="stat-label">Critical Tickets</p>
                  <h2>{stats.totals.critical}</h2>
                </div>
              </div>
            </section>

            {/* Charts - stacked one below another */}
            <section className="charts-grid">
              <div className="chart-card">
                <h3>Tickets Per Month</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={stats.monthlyTickets}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="month" fontSize={12} />
                    <YAxis fontSize={12} allowDecimals={false} />
                    <Tooltip />
                    <Line type="monotone" dataKey="count" stroke="#4f46e5" strokeWidth={2} name="Tickets Created" />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-card">
                <h3>Tickets by Status</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={stats.statusBreakdown}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label={({ name, value }) => `${name.replace("_", " ")}: ${value}`}
                    >
                      {stats.statusBreakdown.map((entry) => (
                        <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || "#9ca3af"} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-card">
                <h3>Priority Distribution</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={stats.priorityBreakdown}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="name" fontSize={12} />
                    <YAxis fontSize={12} allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="value" name="Tickets" radius={[6, 6, 0, 0]}>
                      {stats.priorityBreakdown.map((entry) => (
                        <Cell key={entry.name} fill={PRIORITY_COLORS[entry.name] || "#9ca3af"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-card">
                <h3>Resolution Trend</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={stats.resolutionTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="month" fontSize={12} />
                    <YAxis fontSize={12} allowDecimals={false} />
                    <Tooltip />
                    <Area type="monotone" dataKey="count" stroke="#22c55e" fill="#bbf7d0" name="Tickets Resolved" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>
  );
}