/**
 * Shows plain CMS text. A blank line starts a new paragraph.
 * Text is rendered as React text (escaped), never as raw HTML.
 */
function Paragraphs({ text, className }: { text: string | null | undefined; className?: string }) {
  if (!text) return null;

  return (
    <>
      {text
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p, i) => (
          <p key={i} className={className} style={{ whiteSpace: "pre-line" }}>
            {p}
          </p>
        ))}
    </>
  );
}

export default Paragraphs;
