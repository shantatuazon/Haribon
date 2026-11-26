import { Link } from "react-router-dom";
import { useApi } from "../../hooks/useApi";
import { excerpt, formatDate } from "../../lib/format";
import type { Announcement, Paginated } from "../../types/cms";

/**
 * Homepage block with the newest published announcements.
 * Shows nothing when there are no announcements, so the homepage stays clean.
 */
function LatestAnnouncements({ heading }: { heading: string }) {
  const { data } = useApi<Paginated<Announcement>>("/announcements");
  const items = (data?.data ?? []).slice(0, 4);

  if (items.length === 0) return null;

  return (
    <section className="section" id="announcements">
      <div className="wrap">
        <h2 className="section-title">{heading}</h2>
        <div className="grid-2 announcement-grid">
          {items.map((a) => (
            <article key={a.id} className="card announcement-card">
              {a.image_url && <img src={a.image_url} alt="" className="announcement-image" loading="lazy" />}
              {a.published_at && <p className="announcement-date">{formatDate(a.published_at)}</p>}
              <h3><Link to={`/announcements/${a.id}`}>{a.title}</Link></h3>
              <p>{excerpt(a.content, 180)}</p>
            </article>
          ))}
        </div>
        <p className="announcement-all">
          <Link to="/announcements" className="btn btn-outline-dark">See all updates</Link>
        </p>
      </div>
    </section>
  );
}

export default LatestAnnouncements;
