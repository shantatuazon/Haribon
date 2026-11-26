/** Dropdown options shared by the CMS forms. */

export const STATUS_OPTIONS = [
  { value: "published", label: "Published (visible on the website)" },
  { value: "draft", label: "Draft (hidden)" },
];

/** Must match config/cms.php "icons" in Laravel and src/components/Icon.tsx. */
export const ICON_OPTIONS = [
  { value: "donate", label: "Heart (donate)" },
  { value: "member", label: "People (member)" },
  { value: "partner", label: "Handshake (partner)" },
  { value: "volunteer", label: "Sprout (volunteer)" },
  { value: "forest", label: "Trees (forest)" },
  { value: "species", label: "Paw print (species)" },
  { value: "people", label: "Heart handshake (people)" },
  { value: "sustainability", label: "Recycle (sustainability)" },
  { value: "location", label: "Map pin (location)" },
  { value: "email", label: "Envelope (email)" },
  { value: "logo", label: "Bird (logo)" },
];
