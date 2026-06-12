import { NavLink } from "react-router-dom";
import { FaTachometerAlt, FaTicketAlt, FaPlus, FaSignOutAlt, FaHeadset } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

export default function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <FaHeadset />
        <span>Support Dashboard</span>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}>
          <FaTachometerAlt /> Dashboard
        </NavLink>
        <NavLink to="/tickets" className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}>
          <FaTicketAlt /> Tickets
        </NavLink>
        <NavLink to="/tickets/new" className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}>
          <FaPlus /> New Ticket
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">{user?.name || "Admin Agent"}</div>
        <button className="btn btn-ghost btn-full" onClick={logout}>
          <FaSignOutAlt /> Logout
        </button>
      </div>
    </aside>
  );
}