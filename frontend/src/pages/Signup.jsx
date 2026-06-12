import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function Signup() {
  const navigate = useNavigate();
  const toast = useToast();
  const { setUser } = useAuth(); // see AuthContext update below

  const [form, setForm] = useState({ name: "", email: "", password: "", role: "agent" });
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setGeneralError("");
    setLoading(true);

    try {
      const { data } = await api.post("/auth/register", form);
      localStorage.setItem("token", data.data.token);
      localStorage.setItem("user", JSON.stringify(data.data.user));
      setUser(data.data.user);
      toast.success(`Welcome, ${data.data.user.name}!`);
      navigate("/");
    } catch (err) {
      if (err.response?.data?.errors) {
        const fieldErrors = {};
        err.response.data.errors.forEach((e) => (fieldErrors[e.field] = e.message));
        setErrors(fieldErrors);
      } else {
        setGeneralError(err.response?.data?.message || "Signup failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>🎫 Create Agent Account</h1>
        <p className="auth-subtitle">Sign up to manage support tickets</p>

        {generalError && <div className="alert alert-error">{generalError}</div>}

        <label>Full Name</label>
        <input name="name" value={form.name} onChange={handleChange} required />
        {errors.name && <span className="field-error">{errors.name}</span>}

        <label>Email</label>
        <input type="email" name="email" value={form.email} onChange={handleChange} required />
        {errors.email && <span className="field-error">{errors.email}</span>}

        <label>Password</label>
        <input type="password" name="password" value={form.password} onChange={handleChange} required minLength={6} />
        {errors.password && <span className="field-error">{errors.password}</span>}

        <label>Role</label>
        <select name="role" value={form.role} onChange={handleChange}>
          <option value="agent">Agent</option>
          <option value="admin">Admin</option>
        </select>

        <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
          {loading ? "Creating account..." : "Sign Up"}
        </button>

        <p className="auth-hint">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </div>
  );
}