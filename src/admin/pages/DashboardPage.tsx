import { Link } from "react-router-dom";
import { useApi } from "../../hooks/useApi";
import type { ApiItem, DashboardStats } from "../../types/cms";
import { useAuth } from "../auth/authContext";

function DashboardPage() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useApi<ApiItem<DashboardStats>>("/admin/stats");
  const s = data?.data;

  const cards = s
    ? [
        { label: "Pages", value: s.pages, detail: `${s.published_sections} of ${s.sections} sections published`, to: "/admin/pages" },
        { label: "Programs", value: s.programs, detail: "Pillars on the homepage", to: "/admin/programs" },
        { label: "Announcements", value: s.announcements, detail: `${s.published_announcements} visible on the site`, to: "/admin/announcements" },
        { label: "Images", value: s.media, detail: "In the media library", to: "/admin/media" },
        { label: "Settings", value: s.settings, detail: "Contact details and links", to: "/admin/settings" },
      ]
    : [];

  return (
    <>
      <header className="admin-page-head">
        <div>
          <h1>Welcome, {user?.name}</h1>
          <p className="admin-muted">Everything you change here is saved in the database and shown on the public website.</p>
        </div>
      </header>

      {loading && <p>Loading overview…</p>}
      {error && (
        <div className="admin-notice error">
          {error.message} <button className="admin-btn link" onClick={reload}>Retry</button>
        </div>
      )}

      <div className="admin-stats">
        {cards.map((c) => (
          <Link key={c.label} to={c.to} className="admin-card admin-stat">
            <strong>{c.value}</strong>
            <span>{c.label}</span>
            <small>{c.detail}</small>
          </Link>
        ))}
      </div>

      <div className="admin-card">
        <h2>Quick links</h2>
        <ul className="admin-quick">
          <li><Link to="/admin/pages">Edit the homepage hero, cards and stats</Link></li>
          <li><Link to="/admin/announcements">Post a new announcement</Link></li>
          <li><Link to="/admin/media">Upload images</Link></li>
          <li><Link to="/admin/settings">Update contact details and social links</Link></li>
        </ul>
        <p className="admin-muted">
          Donation amounts and Stripe payment settings are not editable here — they stay in the
          code and the server environment for security.
        </p>
      </div>
    </>
  );
}

export default DashboardPage;
