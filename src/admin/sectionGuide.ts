/**
 * Explains to administrators which section keys each public page uses.
 * The React pages look sections up by these keys (see src/pages/*.tsx).
 */

type GuideEntry = { key: string; label: string; fields: string };

export const sectionGuide: Record<string, GuideEntry[]> = {
  home: [
    { key: "hero", label: "Hero banner", fields: "eyebrow, heading, text, image, two buttons" },
    { key: "actions-intro", label: "“Ways to take part” title", fields: "heading" },
    { key: "action-…", label: "Action card (one per key, e.g. action-donate)", fields: "icon, heading, text, link (button link)" },
    { key: "stat-…", label: "Stat in the green band (e.g. stat-founded)", fields: "heading = number, text = caption" },
    { key: "pillars-intro", label: "“Our four pillars” title", fields: "heading, text (the cards are under Programs)" },
    { key: "announcements-intro", label: "“Latest announcements” block", fields: "heading (the items are under Announcements; set to Draft to hide the block)" },
    { key: "cta", label: "Closing call-to-action", fields: "heading, button text, button link" },
  ],
  about: [
    { key: "intro", label: "Page title and introduction", fields: "eyebrow, heading, text, image" },
    { key: "reasons-intro", label: "“Why I chose Haribon” title", fields: "heading, text" },
    { key: "reason-…", label: "Reason card (e.g. reason-conservation)", fields: "icon, heading, text" },
    { key: "any other key", label: "Information card (e.g. name, pioneer)", fields: "heading, text, image" },
  ],
  donate: [
    { key: "intro", label: "Left column introduction", fields: "eyebrow, heading, text" },
    { key: "point-…", label: "Bullet point (e.g. point-forest)", fields: "icon, text" },
    { key: "form", label: "Donation card", fields: "heading, text = small note under the heading" },
  ],
};

const genericGuide: GuideEntry[] = [
  { key: "any key", label: "Card on the page", fields: "eyebrow, heading, text, image, button" },
];

export function guideFor(slug: string): GuideEntry[] {
  return sectionGuide[slug] ?? genericGuide;
}

/** Friendly name for a section, shown in the editor list. */
export function sectionLabel(slug: string, key: string): string {
  const entries = guideFor(slug);
  const exact = entries.find((e) => e.key === key);
  if (exact) return exact.label;
  const prefixed = entries.find((e) => e.key.endsWith("…") && key.startsWith(e.key.slice(0, -1)));
  if (prefixed) return prefixed.label.replace(/ \(.*\)$/, "");
  if (slug === "about") return "Information card";
  return "Content section";
}
