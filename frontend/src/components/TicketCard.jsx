import { Link } from "react-router-dom";
import { StatusBadge, PriorityBadge } from "./StatusBadge";

export default function TicketCard({ ticket }) {
  return (
    <Link to={`/tickets/${ticket._id}`} className="ticket-card">
      <div className="ticket-card-header">
        <h3>{ticket.title}</h3>
        <div className="badge-group">
          <StatusBadge status={ticket.status} />
          <PriorityBadge priority={ticket.priority} />
        </div>
      </div>
      <p className="ticket-card-desc">{ticket.description.slice(0, 120)}{ticket.description.length > 120 ? "..." : ""}</p>
      <div className="ticket-card-footer">
        <span>👤 {ticket.customer?.name || "Unknown"}</span>
        <span>🧑‍💻 {ticket.assignedAgent?.name || "Unassigned"}</span>
        <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
      </div>
    </Link>
  );
}