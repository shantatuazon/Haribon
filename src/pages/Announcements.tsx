import { useState } from "react";
import { Link } from "react-router-dom";
import { ContentError, ContentLoader } from "../components/cms/ContentStatus";
import { useApi } from "../hooks/useApi";
import { formatDate, excerpt } from "../lib/format";
import type { Announcement, Paginated } from "../types/cms";

/** Public list of published announcements (GET /api/announcements). */
function Announcements() {
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useApi<Paginated<Announcement>>(`/announcements?page=${page}`);
  const items = data?.data ?? [];
  const meta = data?.meta;

  return (
    <section className="section">
      <div className="wrap news-wrap">
        <h1 className="section-title">Updates</h1>
        <p className="section-sub">News and announcements from the team.</p>

        {loading && <ContentLoader label="Loading updates…" />}
        {error && <ContentError message={error.message} onRetry={reload} />}
        {!loading && !error && items.length === 0 && (
          <p className="news-empty card">There are no announcements yet. Please check back soon.</p>
        )}

        <div className="news-list">
          {items.map((a) => (
            <article key={a.id} className="card news-card">
              {a.image_url && <img src={a.image_url} alt="" className="news-image" />}
              <div>
                {a.published_at && <p className="eyebrow dark">{formatDate(a.published_at)}</p>}
                <h2><Link to={`/announcements/${a.id}`}>{a.title}</Link></h2>
                <p>{excerpt(a.content, 220)}</p>
                <Link to={`/announcements/${a.id}`} className="news-more">Read more →</Link>
              </div>
            </article>
          ))}
        </div>

        {meta && meta.last_page > 1 && (
          <div className="news-pager">
            <button className="btn" disabled={page <= 1} onClick={() => setPage(page - 1)}>Newer</button>
            <span>Page {meta.current_page} of {meta.last_page}</span>
            <button className="btn" disabled={page >= meta.last_page} onClick={() => setPage(page + 1)}>Older</button>
          </div>
        )}
      </div>
    </section>
  );
}

export default Announcements;
