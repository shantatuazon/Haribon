import { useParams } from "react-router-dom";
import Paragraphs from "../components/cms/Paragraphs";
import SmartLink from "../components/cms/SmartLink";
import { ContentError, ContentLoader } from "../components/cms/ContentStatus";
import { usePage } from "../hooks/usePage";

/**
 * Extra pages created in the CMS (Pages → New page) are shown at /pages/<slug>.
 */
function CmsPage() {
  const { slug = "" } = useParams();
  const { page, sections, loading, error, reload } = usePage(slug);

  if (loading) return <ContentLoader tall />;
  if (error) {
    return (
      <ContentError
        tall
        message={error.status === 404 ? "This page is not available." : error.message}
        onRetry={error.status === 404 ? undefined : reload}
      />
    );
  }

  return (
    <section className="section">
      <div className="wrap about-page">
        <h1>{page?.title}</h1>
        <div className="about-cards">
          {sections.map((s) => (
            <article key={s.id} className="card">
              {s.eyebrow && <p className="eyebrow dark">{s.eyebrow}</p>}
              {s.heading && <h3>{s.heading}</h3>}
              <Paragraphs text={s.body} />
              {s.image_url && <img src={s.image_url} alt="" className="about-image" loading="lazy" />}
              {s.cta_text && <SmartLink to={s.cta_link} className="btn cms-card-btn">{s.cta_text}</SmartLink>}
            </article>
          ))}
        </div>
        {sections.length === 0 && <p className="about-lead">This page has no content yet.</p>}
      </div>
    </section>
  );
}

export default CmsPage;
