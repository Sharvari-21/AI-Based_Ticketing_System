const STATUS_COLORS = {
  open: "badge-blue",
  in_progress: "badge-yellow",
  pending: "badge-orange",
  resolved: "badge-green",
  closed: "badge-gray",
};

const PRIORITY_COLORS = {
  low: "badge-gray",
  medium: "badge-blue",
  high: "badge-orange",
  urgent: "badge-red",
};

export function StatusBadge({ status }) {
  return <span className={`badge ${STATUS_COLORS[status] || "badge-gray"}`}>{status.replace("_", " ")}</span>;
}

export function PriorityBadge({ priority }) {
  return <span className={`badge ${PRIORITY_COLORS[priority] || "badge-gray"}`}>{priority}</span>;
}

const SENTIMENT_COLORS = {
  positive: "badge-green",
  neutral: "badge-gray",
  frustrated: "badge-orange",
  angry: "badge-red",
};

export function SentimentBadge({ sentiment }) {
  if (!sentiment) return null;
  return <span className={`badge ${SENTIMENT_COLORS[sentiment] || "badge-gray"}`}>{sentiment}</span>;
}