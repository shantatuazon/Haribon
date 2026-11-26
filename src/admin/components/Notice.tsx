export type NoticeState = { type: "success" | "error"; text: string } | null;

/** Success / error message bar used on every CMS screen. */
function Notice({ notice, onClose }: { notice: NoticeState; onClose?: () => void }) {
  if (!notice) return null;
  return (
    <div className={`admin-notice ${notice.type}`} role={notice.type === "error" ? "alert" : "status"}>
      <span>{notice.text}</span>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Dismiss message">×</button>
      )}
    </div>
  );
}

export default Notice;
