import type { ReactNode } from "react";
import { Link } from "react-router-dom";

type Props = {
  to: string | null | undefined;
  className?: string;
  children: ReactNode;
};

/**
 * Renders a CMS link the right way:
 *  /donate            -> React Router <Link> (no page reload)
 *  #pillars           -> in-page anchor
 *  https://... mailto -> normal link (external sites open in a new tab)
 * Laravel already rejects unsafe links such as javascript: URLs.
 */
function SmartLink({ to, className, children }: Props) {
  if (!to) return <span className={className}>{children}</span>;

  if (to.startsWith("/") && !to.startsWith("//")) {
    return <Link to={to} className={className}>{children}</Link>;
  }

  if (to.startsWith("#") || to.startsWith("mailto:")) {
    return <a href={to} className={className}>{children}</a>;
  }

  if (/^https?:\/\//i.test(to)) {
    return <a href={to} target="_blank" rel="noreferrer" className={className}>{children}</a>;
  }

  return <span className={className}>{children}</span>;
}

export default SmartLink;
