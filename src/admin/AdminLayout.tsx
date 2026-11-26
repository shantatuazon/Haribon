import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import Icon from "../components/Icon";
import { useAuth } from "./auth/authContext";

const links = [
  { to: "/admin", label: "Dashboard", end: true },
  { to: "/admin/pages", label: "Pages" },
  { to: "/admin/programs", label: "Programs" },
  { to: "/admin/announcements", label: "Announcements" },
  { to: "/admin/media", label: "Media" },
  { to: "/admin/settings", label: "Website settings" },
];

function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  async function signOut() {
    await logout();
    navigate("/admin/login", { replace: true });
  }

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${menuOpen ? "open" : ""}`}>
        <div className="admin-brand-row">
          <Link to="/admin" className="admin-brand">
            <Icon name="logo" size={18} badge="white" />
            <span>Haribon <em>CMS</em></span>
          </Link>
          <button type="button" className="admin-menu-btn" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
            <Icon name={menuOpen ? "close" : "menu"} size={22} white />
          </button>
        </div>

        <nav className="admin-nav" onClick={() => setMenuOpen(false)}>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end}>{l.label}</NavLink>
          ))}
          <a href="/" target="_blank" rel="noreferrer">View website ↗</a>
        </nav>

        <div className="admin-user">
          <p>{user?.name}</p>
          <small>{user?.email}</small>
          <button type="button" className="admin-btn secondary" onClick={signOut}>Sign out</button>
        </div>
      </aside>

      <section className="admin-content">
        <Outlet />
      </section>
    </div>
  );
}

export default AdminLayout;
