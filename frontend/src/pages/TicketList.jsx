import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";
import TicketCard from "../components/TicketCard";
import TicketFilters from "../components/TicketFilters";
import Loader from "../components/Loader";

export default function TicketList() {
  const [tickets, setTickets] = useState([]);
  const [agents, setAgents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [filters, setFilters] = useState({ status: "", priority: "", assignedAgent: "", search: "", page: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ""));
      const { data } = await api.get("/tickets", { params });
      setTickets(data.data);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load tickets");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    api.get("/users/agents").then(({ data }) => setAgents(data.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(fetchTickets, 300); // debounce search
    return () => clearTimeout(timer);
  }, [fetchTickets]);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Support Tickets</h1>
        <p className="text-muted">{pagination.total} total tickets</p>
      </div>

      <TicketFilters filters={filters} onChange={setFilters} agents={agents} />

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader text="Loading tickets..." />
      ) : tickets.length === 0 ? (
        <div className="empty-state">
          <p>No tickets found matching your filters.</p>
        </div>
      ) : (
        <>
          <div className="ticket-grid">
            {tickets.map((t) => (
              <TicketCard key={t._id} ticket={t} />
            ))}
          </div>

          <div className="pagination">
            <button
              className="btn btn-ghost btn-sm"
              disabled={pagination.page <= 1}
              onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
            >
              ← Prev
            </button>
            <span>
              Page {pagination.page} of {pagination.pages || 1}
            </span>
            <button
              className="btn btn-ghost btn-sm"
              disabled={pagination.page >= pagination.pages}
              onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
            >
              Next →
            </button>
          </div>
        </>
      )}
    </div>
  );
}