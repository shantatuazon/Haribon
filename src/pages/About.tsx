import { FaGithub, FaEnvelope, FaLinkedin } from "react-icons/fa";
import Icon from "../components/Icon";
import Paragraphs from "../components/cms/Paragraphs";
import { ContentError, ContentLoader } from "../components/cms/ContentStatus";
import { usePage } from "../hooks/usePage";
import team from "../data/team.json";
import "./About.css";

/*
 * Content comes from the CMS page "about":
 *   intro          -> eyebrow, title and lead text
 *   reasons-intro  -> "Why we chose Haribon" title and text
 *   reason-*       -> one card per reason (icon, heading, text)
 *   any other key  -> an information card (e.g. "What the name means")
 * The team members come from src/data/team.json.
 */
const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

function About() {
  const { page, loading, error, reload, section, sections, sectionsStartingWith } = usePage("about");

  if (loading) return <ContentLoader tall />;
  if (error) return <ContentError tall message={error.message} onRetry={reload} />;

  const intro = section("intro");
  const reasonsIntro = section("reasons-intro");
  const reasons = sectionsStartingWith("reason-");
  const special = new Set(["intro", "reasons-intro", ...reasons.map((r) => r.section_key)]);
  const cards = sections.filter((s) => !special.has(s.section_key));

  return (
    <>
      <section className="section about-section">
        <div className="wrap about-page">
          {intro?.eyebrow && <p className="eyebrow dark">{intro.eyebrow}</p>}
          <h1>{intro?.heading ?? page?.title}</h1>
          {intro?.body && <p className="about-lead">{intro.body}</p>}
          {intro?.image_url && <img src={intro.image_url} alt="" className="about-image" />}

          <ul className="about-stats">
            <li><strong>1972</strong><span> Haribon founded</span></li>
            <li><strong>50+</strong><span> years protecting nature</span></li>
            <li><strong>{team.length}</strong><span> student developers</span></li>
          </ul>

          {cards.length > 0 && (
            <div className="about-cards">
              {cards.map((s) => (
                <article key={s.id} className="card">
                  {s.heading && <h3>{s.heading}</h3>}
                  <Paragraphs text={s.body} />
                  {s.image_url && <img src={s.image_url} alt="" className="about-image" loading="lazy" />}
                </article>
              ))}
            </div>
          )}

          {(reasonsIntro || reasons.length > 0) && (
            <div className="about-reasons">
              {reasonsIntro?.heading && <h2>{reasonsIntro.heading}</h2>}
              {reasonsIntro?.body && <p className="about-lead">{reasonsIntro.body}</p>}
              <div className="grid-2">
                {reasons.map((r) => (
                  <article key={r.id} className="card reason-card">
                    {r.icon && <Icon name={r.icon} size={30} badge="green" />}
                    <h3>{r.heading}</h3>
                    <Paragraphs text={r.body} />
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="team-section">
        <div className="wrap">
          <p className="eyebrow dark">The people behind the site</p>
          <h2>Meet the team</h2>
          <p className="team-lead">
            {team.length} BSIT students from Angeles University Foundation who built this site for
            the Haribon Foundation.
          </p>

          <div className="team-grid">
            {team.map((m, i) => (
              <article
                key={m.id}
                className="team-card"
                style={{ animationDelay: `${i * 90}ms` }}
              >
                <div className="team-banner" />
                <div className="team-avatar">
                  {m.profile.photo ? (
                    <img src={`/team/${m.profile.photo}`} alt={m.profile.fullName} loading="lazy" />
                  ) : (
                    <div className="team-initials" aria-hidden="true">
                      {initials(m.profile.fullName)}
                    </div>
                  )}
                </div>

                <div className="team-body">
                  <h3>{m.profile.fullName}</h3>
                  {m.profile.role && <p className="team-role">{m.profile.role}</p>}
                  <p className="team-story">{m.aboutMe.story}</p>

                  {(m.profile.github || m.profile.linkedin || m.profile.email) && (
                    <div className="team-links">
                      {m.profile.github && (
                        <a
                          href={m.profile.github}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${m.profile.fullName} on GitHub`}
                        >
                          <FaGithub size={18} />
                        </a>
                      )}
                      {m.profile.linkedin && (
                        <a
                          href={m.profile.linkedin}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${m.profile.fullName} on LinkedIn`}
                        >
                          <FaLinkedin size={18} />
                        </a>
                      )}
                      {m.profile.email && (
                        <a
                          href={`mailto:${m.profile.email}`}
                          aria-label={`Email ${m.profile.fullName}`}
                        >
                          <FaEnvelope size={17} />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export default About;