import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useToast } from "../context/ToastContext"; 

export default function CreateTicket() {
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "medium",
    customerName: "",
    customerEmail: "",
    customerCompany: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setGeneralError("");
    setSubmitting(true);

    try {
      const payload = {
        title: form.title,
        description: form.description,
        priority: form.priority,
        customer: {
          name: form.customerName,
          email: form.customerEmail,
          company: form.customerCompany,
        },
      };
      
      const { data } = await api.post("/tickets", payload);
      toast.success(`Ticket "${data.data.title}" created successfully`);
      navigate(`/tickets/${data.data._id}`);

    } catch (err) {
      if (err.response?.data?.errors) {
        const fieldErrors = {};
        err.response.data.errors.forEach((e) => (fieldErrors[e.field] = e.message));
        setErrors(fieldErrors);
      } else {
        setGeneralError(err.response?.data?.message || "Failed to create ticket");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page page-narrow">
      <h1>Create New Ticket</h1>

      {generalError && <div className="alert alert-error">{generalError}</div>}

      <form className="card-form" onSubmit={handleSubmit}>
        <label>Title *</label>
        <input name="title" value={form.title} onChange={handleChange} required />
        {errors["title"] && <span className="field-error">{errors["title"]}</span>}

        <label>Description *</label>
        <textarea name="description" value={form.description} onChange={handleChange} rows={5} required />
        {errors["description"] && <span className="field-error">{errors["description"]}</span>}

        <label>Priority</label>
        <select name="priority" value={form.priority} onChange={handleChange}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>

        <hr />
        <h3>Customer Details</h3>

        <label>Customer Name *</label>
        <input name="customerName" value={form.customerName} onChange={handleChange} required />
        {errors["customer.name"] && <span className="field-error">{errors["customer.name"]}</span>}

        <label>Customer Email *</label>
        <input type="email" name="customerEmail" value={form.customerEmail} onChange={handleChange} required />
        {errors["customer.email"] && <span className="field-error">{errors["customer.email"]}</span>}

        <label>Company</label>
        <input name="customerCompany" value={form.customerCompany} onChange={handleChange} />

        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={() => navigate("/")}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Creating..." : "Create Ticket"}
          </button>
        </div>
      </form>
    </div>
  );
}