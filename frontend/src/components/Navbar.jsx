import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/">🎫 Support Dashboard</Link>
      </div>
      <div className="navbar-links">
        <Link to="/">Dashboard</Link>
        <Link to="/tickets">Tickets</Link>
      </div>
      <div className="navbar-actions">
        <Link to="/tickets/new" className="btn btn-primary btn-sm">
          + New Ticket
        </Link>
        <span className="navbar-user">{user?.name}</span>
        <button onClick={handleLogout} className="btn btn-ghost btn-sm">
          Logout
        </button>
      </div>
    </nav>
  );
}