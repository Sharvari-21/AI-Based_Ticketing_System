export default function TicketFilters({ filters, onChange, agents = [] }) {
  const handleChange = (key, value) => {
    onChange({ ...filters, [key]: value, page: 1 });
  };

  return (
    <div className="filters-bar">
      <input
        type="text"
        placeholder="Search title or description..."
        value={filters.search || ""}
        onChange={(e) => handleChange("search", e.target.value)}
        className="filter-search"
      />

      <select value={filters.status || ""} onChange={(e) => handleChange("status", e.target.value)}>
        <option value="">All Statuses</option>
        <option value="open">Open</option>
        <option value="in_progress">In Progress</option>
        <option value="pending">Pending</option>
        <option value="resolved">Resolved</option>
        <option value="closed">Closed</option>
      </select>

      <select value={filters.priority || ""} onChange={(e) => handleChange("priority", e.target.value)}>
        <option value="">All Priorities</option>
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
        <option value="urgent">Urgent</option>
      </select>

      <select value={filters.assignedAgent || ""} onChange={(e) => handleChange("assignedAgent", e.target.value)}>
        <option value="">All Agents</option>
        {agents.map((a) => (
          <option key={a._id} value={a._id}>
            {a.name}
          </option>
        ))}
      </select>
    </div>
  );
}