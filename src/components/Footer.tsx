import { Link } from "react-router-dom";
import Icon from "./Icon";
import { useSettings } from "../context/settingsContext";

/*
 * Organization details, contact info and links come from the CMS
 * "Website settings" screen (GET /api/settings).
 */
function Footer() {
  const { settings: s } = useSettings();

  const socials = [
    { key: "facebook_url", icon: "facebook", label: "Facebook" },
    { key: "instagram_url", icon: "instagram", label: "Instagram" },
    { key: "linkedin_url", icon: "linkedin", label: "LinkedIn" },
  ] as const;

  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <h3 className="footer-brand">
            <Icon name="logo" size={20} badge="white" /> {s.org_name}
          </h3>
          {s.footer_description && <p>{s.footer_description}</p>}
          <div className="socials">
            {socials.map(({ key, icon, label }) =>
              s[key] ? (
                <a key={key} href={s[key]!} target="_blank" rel="noreferrer" aria-label={label}>
                  <Icon name={icon} size={16} badge="white" />
                </a>
              ) : null
            )}
          </div>
        </div>

        <div>
          <h4>Contact</h4>
          {s.contact_address && (
            <p className="icon-line">
              <Icon name="location" size={16} badge="white" />
              <span>{s.contact_address}</span>
            </p>
          )}
          {s.contact_email && (
            <p className="icon-line">
              <Icon name="email" size={16} badge="white" />
              <span>{s.contact_email}</span>
            </p>
          )}
        </div>

        <div>
          <h4>Get involved</h4>
          <p><Link to="/donate">Donate</Link></p>
          {s.member_url && <p><a href={s.member_url} target="_blank" rel="noreferrer">Become a member</a></p>}
          {s.partner_url && <p><a href={s.partner_url} target="_blank" rel="noreferrer">Partner with us</a></p>}
          {s.official_url && <p><a href={s.official_url} target="_blank" rel="noreferrer">Official website</a></p>}
        </div>
      </div>

      <div className="footer-bottom">
        {s.footer_note && <p>{s.footer_note}</p>}
        {s.footer_credits && <p>{s.footer_credits}</p>}
      </div>
    </footer>
  );
}

export default Footer;
