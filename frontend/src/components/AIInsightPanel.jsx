import { useState } from "react";
import api from "../api/axios";
import { SentimentBadge, PriorityBadge } from "./StatusBadge";
import { InlineSpinner } from "./Loader";
import { useToast } from "../context/ToastContext";

export default function AIInsightPanel({ ticketId, insight, onUpdate }) {
  const toast = useToast();
  const [generating, setGenerating] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    summary: insight?.summary || "",
    suggestedPriority: insight?.suggestedPriority || "medium",
    sentiment: insight?.sentiment || "neutral",
    nextAction: insight?.nextAction || "",
  });
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    setGenerating(true);
    setError("");
    try {
      const { data } = await api.post(`/tickets/${ticketId}/ai-insight`);
      if (data.warning) {
        setError(data.warning);
        toast.warning(data.warning);
      } else {
        toast.success("AI insight generated");
      }

      onUpdate(data.data);
      setForm({
        summary: data.data.summary || "",
        suggestedPriority: data.data.suggestedPriority || "medium",
        sentiment: data.data.sentiment || "neutral",
        nextAction: data.data.nextAction || "",
      });
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to generate AI insight";
      setError(msg);
      toast.error(msg);

    } finally {
      setGenerating(false);
    }
  };

  const handleSaveEdit = async () => {
    try {
      const { data } = await api.patch(`/ai-insights/${insight._id}`, form);
      onUpdate(data.data);
      setEditing(false);
      toast.success("AI insight updated");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save edits");
    }
  };

  if (!insight) {
    return (
      <div className="ai-panel ai-panel-empty">
        <p>No AI insight generated yet.</p>
        <button className="btn btn-primary" onClick={handleGenerate} disabled={generating}>
          {generating ? <InlineSpinner /> : "✨ Generate AI Insight"}
        </button>
        {error && <p className="error-text">{error}</p>}
      </div>
    );
  }

  if (insight.status === "failed") {
    return (
      <div className="ai-panel ai-panel-error">
        <p>⚠️ AI insight generation failed previously.</p>
        <button className="btn btn-primary" onClick={handleGenerate} disabled={generating}>
          {generating ? <InlineSpinner /> : "Retry Generation"}
        </button>
        {error && <p className="error-text">{error}</p>}
      </div>
    );
  }

  return (
    <div className="ai-panel">
      <div className="ai-panel-header">
        <h3>✨ AI Insight</h3>
        <div className="ai-panel-actions">
          {insight.status === "low_confidence" && (
            <span className="badge badge-orange">⚠ Low confidence ({Math.round(insight.confidence * 100)}%)</span>
          )}
          {insight.isEdited && <span className="badge badge-gray">Edited by agent</span>}
          <button className="btn btn-ghost btn-sm" onClick={() => setEditing(!editing)}>
            {editing ? "Cancel" : "Edit"}
          </button>
          <button className="btn btn-ghost btn-sm" onClick={handleGenerate} disabled={generating}>
            {generating ? <InlineSpinner /> : "Regenerate"}
          </button>
        </div>
      </div>

      {error && <p className="error-text">{error}</p>}

      {editing ? (
        <div className="ai-edit-form">
          <label>Summary</label>
          <textarea
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
            rows={3}
          />
          <div className="form-row">
            <div>
              <label>Suggested Priority</label>
              <select
                value={form.suggestedPriority}
                onChange={(e) => setForm({ ...form, suggestedPriority: e.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div>
              <label>Sentiment</label>
              <select value={form.sentiment} onChange={(e) => setForm({ ...form, sentiment: e.target.value })}>
                <option value="positive">Positive</option>
                <option value="neutral">Neutral</option>
                <option value="frustrated">Frustrated</option>
                <option value="angry">Angry</option>
              </select>
            </div>
          </div>
          <label>Next Action</label>
          <textarea
            value={form.nextAction}
            onChange={(e) => setForm({ ...form, nextAction: e.target.value })}
            rows={2}
          />
          <button className="btn btn-primary btn-sm" onClick={handleSaveEdit}>
            Save Changes
          </button>
        </div>
      ) : (
        <>
          <p className="ai-summary">{insight.summary}</p>
          <div className="ai-meta-row">
            <div>
              <span className="ai-label">Suggested Priority:</span>{" "}
              <PriorityBadge priority={insight.suggestedPriority} />
            </div>
            <div>
              <span className="ai-label">Sentiment:</span> <SentimentBadge sentiment={insight.sentiment} />
            </div>
          </div>
          <div className="ai-next-action">
            <span className="ai-label">Suggested Next Action:</span>
            <p>{insight.nextAction}</p>
          </div>
        </>
      )}
    </div>
  );
}