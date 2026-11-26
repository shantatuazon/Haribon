import { Link, useParams } from "react-router-dom";
import Paragraphs from "../components/cms/Paragraphs";
import { ContentError, ContentLoader } from "../components/cms/ContentStatus";
import { useApi } from "../hooks/useApi";
import { formatDate } from "../lib/format";
import type { Announcement, ApiItem } from "../types/cms";

function AnnouncementDetail() {
  const { id } = useParams();
  const valid = id !== undefined && /^\d+$/.test(id);
  const { data, loading, error, reload } = useApi<ApiItem<Announcement>>(valid ? `/announcements/${id}` : null);
  const a = data?.data;

  return (
    <section className="section">
      <div className="wrap news-wrap">
        <Link to="/announcements" className="news-more">← All updates</Link>

        {!valid && <ContentError message="This announcement does not exist." />}
        {loading && <ContentLoader />}
        {error && (
          <ContentError
            message={error.status === 404 ? "This announcement is not available." : error.message}
            onRetry={error.status === 404 ? undefined : reload}
          />
        )}

        {a && !loading && (
          <article className="card news-article">
            {a.published_at && <p className="eyebrow dark">{formatDate(a.published_at)}</p>}
            <h1>{a.title}</h1>
            {a.image_url && <img src={a.image_url} alt="" className="news-article-image" />}
            <Paragraphs text={a.content} />
          </article>
        )}
      </div>
    </section>
  );
}

export default AnnouncementDetail;
