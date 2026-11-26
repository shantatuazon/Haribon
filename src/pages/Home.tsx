import defaultHero from "../assets/philippine eagle.jpg";
import Icon from "../components/Icon";
import SmartLink from "../components/cms/SmartLink";
import Paragraphs from "../components/cms/Paragraphs";
import { ContentError, ContentLoader } from "../components/cms/ContentStatus";
import LatestAnnouncements from "../components/cms/LatestAnnouncements";
import { useApi } from "../hooks/useApi";
import { usePage } from "../hooks/usePage";
import type { ApiList, Program } from "../types/cms";

/*
 * All text on this page comes from the Laravel CMS (page "home"):
 *   hero, actions-intro, action-*, stat-*, pillars-intro, announcements-intro, cta
 * The four pillars come from /api/programs.
 */
function Home() {
  const { loading, error, reload, section, sectionsStartingWith } = usePage("home");
  const programs = useApi<ApiList<Program>>("/programs");

  if (loading) return <ContentLoader tall />;
  if (error) return <ContentError tall message={error.message} onRetry={reload} />;

  const hero = section("hero");
  const actionsIntro = section("actions-intro");
  const actions = sectionsStartingWith("action-");
  const stats = sectionsStartingWith("stat-");
  const pillarsIntro = section("pillars-intro");
  const announcementsIntro = section("announcements-intro");
  const cta = section("cta");
  const pillars = programs.data?.data ?? [];

  return (
    <>
      {hero && (
        <section className="hero" style={{ backgroundImage: `url("${hero.image_url ?? defaultHero}")` }}>
          <div className="wrap hero-content">
            {hero.eyebrow && <p className="eyebrow">{hero.eyebrow}</p>}
            {hero.heading && <h1>{hero.heading}</h1>}
            <Paragraphs text={hero.body} className="hero-text" />
            <div className="hero-buttons">
              {hero.cta_text && (
                <SmartLink to={hero.cta_link} className="btn btn-gold">{hero.cta_text}</SmartLink>
              )}
              {hero.secondary_cta_text && (
                <SmartLink to={hero.secondary_cta_link} className="btn btn-outline">
                  {hero.secondary_cta_text}
                </SmartLink>
              )}
            </div>
          </div>
        </section>
      )}

      {(actionsIntro || actions.length > 0) && (
        <section className="section">
          <div className="wrap">
            {actionsIntro?.heading && <h2 className="section-title">{actionsIntro.heading}</h2>}
            <div className="grid-4">
              {actions.map((a) => (
                <SmartLink key={a.id} to={a.cta_link} className="action-card">
                  {a.icon && <Icon name={a.icon} size={32} badge="green" />}
                  {a.image_url && <img src={a.image_url} alt="" className="action-image" />}
                  <h3>{a.heading}</h3>
                  <p>{a.body}</p>
                </SmartLink>
              ))}
            </div>
          </div>
        </section>
      )}

      {stats.length > 0 && (
        <section className="section band">
          <div className="wrap stats">
            {stats.map((s) => (
              <div key={s.id}><strong>{s.heading}</strong><span>{s.body}</span></div>
            ))}
          </div>
        </section>
      )}

      <section className="section" id="pillars">
        <div className="wrap">
          {pillarsIntro?.heading && <h2 className="section-title">{pillarsIntro.heading}</h2>}
          {pillarsIntro?.body && <p className="section-sub">{pillarsIntro.body}</p>}
          {programs.loading && <ContentLoader label="Loading programs…" />}
          {programs.error && <ContentError message={programs.error.message} onRetry={programs.reload} />}
          <div className="grid-2">
            {pillars.map((p) => (
              <article key={p.id} className="pillar card">
                {p.image_url && <img src={p.image_url} alt="" className="pillar-image" />}
                {p.icon && <Icon name={p.icon} size={30} badge="green" />}
                <h3>{p.title}</h3>
                <p>{p.description}</p>
                {p.items.length > 0 && (
                  <ul>
                    {p.items.map((program) => (
                      <li key={program}>{program}</li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {announcementsIntro && <LatestAnnouncements heading={announcementsIntro.heading ?? "Latest announcements"} />}

      {cta && (
        <section className="cta">
          <div className="wrap">
            {cta.heading && <h2>{cta.heading}</h2>}
            {cta.cta_text && <SmartLink to={cta.cta_link} className="btn btn-gold">{cta.cta_text}</SmartLink>}
          </div>
        </section>
      )}
    </>
  );
}

export default Home;
