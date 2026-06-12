import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { StatusBadge, PriorityBadge } from "../components/StatusBadge";
import AIInsightPanel from "../components/AIInsightPanel";
import Loader from "../components/Loader";
import { useToast } from "../context/ToastContext"; 

const STATUS_OPTIONS = ["open", "in_progress", "pending", "resolved", "closed"];

export default function TicketDetail() {
  const toast = useToast();
  const { id } = useParams();
  const navigate = useNavigate();

  const [ticket, setTicket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [statusHistory, setStatusHistory] = useState([]);
  const [aiInsight, setAiInsight] = useState(null);
  const [agents, setAgents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [newMessage, setNewMessage] = useState("");
  const [postingMessage, setPostingMessage] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [updatingAssign, setUpdatingAssign] = useState(false);

  const fetchTicket = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get(`/tickets/${id}`);
      setTicket(data.data.ticket);
      setMessages(data.data.messages);
      setStatusHistory(data.data.statusHistory);
      setAiInsight(data.data.aiInsight);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load ticket");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTicket();
    api.get("/users/agents").then(({ data }) => setAgents(data.data)).catch(() => {});
  }, [fetchTicket]);

  const handleStatusChange = async (newStatus) => {
    setUpdatingStatus(true);
    setError("");
    try {
      const { data } = await api.patch(`/tickets/${id}/status`, { status: newStatus });
      setTicket((t) => ({ ...t, status: data.data.status }));
      toast.success(`Status updated to "${newStatus.replace("_", " ")}"`);
      fetchTicket(); // refresh history too
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to update status";
      setError(msg);
      toast.error(msg);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAssign = async (agentId) => {
    setUpdatingAssign(true);
    setError("");
    try {
      const { data } = await api.patch(`/tickets/${id}/assign`, { agentId: agentId || null });
      setTicket((t) => ({ ...t, assignedAgent: data.data.assignedAgent }));
      toast.success(data.data.assignedAgent ? `Assigned to ${data.data.assignedAgent.name}` : "Ticket unassigned");

    } catch (err) {
      setError(err.response?.data?.message || "Failed to assign ticket");
    } finally {
      setUpdatingAssign(false);
    }
  };

  const handleAddMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    setPostingMessage(true);
    try {
      const { data } = await api.post(`/tickets/${id}/messages`, { message: newMessage, isInternal: true });
      setMessages((prev) => [...prev, data.data]);
      setNewMessage("");
      toast.success("Note added");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to post message");
    } finally {
      setPostingMessage(false);
    }
  };

  if (loading) return <Loader text="Loading ticket..." />;
  if (error && !ticket) return <div className="alert alert-error">{error}</div>;
  if (!ticket) return null;

  return (
    <div className="page">
      <button className="btn btn-ghost btn-sm" onClick={() => navigate("/")}>
        ← Back to tickets
      </button>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="ticket-detail-header">
        <div>
          <h1>{ticket.title}</h1>
          <div className="badge-group">
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </div>
        </div>
      </div>

      <div className="detail-grid">
        <div className="detail-main">
          <section className="card">
            <h3>Description</h3>
            <p>{ticket.description}</p>
          </section>

          <section className="card">
            <h3>Customer</h3>
            <p>
              <strong>{ticket.customer?.name}</strong> — {ticket.customer?.email}
            </p>
            {ticket.customer?.company && <p className="text-muted">{ticket.customer.company}</p>}
          </section>

          <section className="card">
            <AIInsightPanel ticketId={id} insight={aiInsight} onUpdate={setAiInsight} />
          </section>

          <section className="card">
            <h3>Messages / Internal Notes</h3>
            <div className="message-list">
              {messages.length === 0 && <p className="text-muted">No messages yet.</p>}
              {messages.map((m) => (
                <div key={m._id} className="message-item">
                  <div className="message-meta">
                    <strong>{m.author?.name}</strong>
                    <span className="text-muted">{new Date(m.createdAt).toLocaleString()}</span>
                  </div>
                  <p>{m.message}</p>
                </div>
              ))}
            </div>
            <form onSubmit={handleAddMessage} className="message-form">
              <textarea
                placeholder="Add an internal note..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                rows={3}
              />
              <button type="submit" className="btn btn-primary btn-sm" disabled={postingMessage}>
                {postingMessage ? "Posting..." : "Add Note"}
              </button>
            </form>
          </section>
        </div>

        <div className="detail-sidebar">
          <section className="card">
            <h3>Status</h3>
            <select
              value={ticket.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              disabled={updatingStatus}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s.replace("_", " ")}
                </option>
              ))}
            </select>
          </section>

          <section className="card">
            <h3>Assigned Agent</h3>
            <select
              value={ticket.assignedAgent?._id || ""}
              onChange={(e) => handleAssign(e.target.value)}
              disabled={updatingAssign}
            >
              <option value="">Unassigned</option>
              {agents.map((a) => (
                <option key={a._id} value={a._id}>
                  {a.name}
                </option>
              ))}
            </select>
          </section>

          <section className="card">
            <h3>Status History</h3>
            <div className="history-list">
              {statusHistory.map((h) => (
                <div key={h._id} className="history-item">
                  <p>
                    {h.fromStatus ? `${h.fromStatus.replace("_", " ")} → ` : ""}
                    <strong>{h.toStatus.replace("_", " ")}</strong>
                  </p>
                  <span className="text-muted">
                    by {h.changedBy?.name} · {new Date(h.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}