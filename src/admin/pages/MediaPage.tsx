import { useState } from "react";
import { useApi } from "../../hooks/useApi";
import { api, toApiError } from "../../lib/api";
import { formatBytes, formatDate } from "../../lib/format";
import type { ApiList, Media } from "../../types/cms";
import ConfirmDialog from "../components/ConfirmDialog";
import Notice from "../components/Notice";
import type { NoticeState } from "../components/Notice";
import UploadBox from "../components/UploadBox";

function MediaPage() {
  const { data, loading, error, reload } = useApi<ApiList<Media>>("/admin/media");
  const [notice, setNotice] = useState<NoticeState>(null);
  const [toDelete, setToDelete] = useState<Media | null>(null);
  const media = data?.data ?? [];

  return (
    <>
      <header className="admin-page-head">
        <div>
          <h1>Media</h1>
          <p className="admin-muted">Upload images here, then choose them in Pages, Programs or Announcements.</p>
        </div>
      </header>

      <Notice notice={notice} onClose={() => setNotice(null)} />

      <div className="admin-card">
        <UploadBox
          onUploaded={(m) => {
            setNotice({ type: "success", text: `“${m.filename}” uploaded.` });
            reload();
          }}
        />
      </div>

      {loading && !data && <p>Loading images…</p>}
      {error && <div className="admin-notice error">{error.message}</div>}
      {!loading && media.length === 0 && <p className="admin-muted">No images uploaded yet.</p>}

      <div className="admin-media-grid large">
        {media.map((m) => (
          <MediaCard
            key={m.id}
            media={m}
            onSaved={() => setNotice({ type: "success", text: "Image description saved." })}
            onError={(text) => setNotice({ type: "error", text })}
            onDelete={() => setToDelete(m)}
          />
        ))}
      </div>

      {toDelete && (
        <ConfirmDialog
          title="Delete image?"
          message={
            toDelete.usage_count
              ? `“${toDelete.filename}” is used in ${toDelete.usage_count} place(s). Deleting it removes the image from those sections too.`
              : `“${toDelete.filename}” will be permanently deleted.`
          }
          onConfirm={async () => {
            await api.delete(`/admin/media/${toDelete.id}`);
            setNotice({ type: "success", text: "Image deleted." });
            reload();
          }}
          onClose={() => setToDelete(null)}
        />
      )}
    </>
  );
}

function MediaCard({
  media,
  onSaved,
  onError,
  onDelete,
}: {
  media: Media;
  onSaved: () => void;
  onError: (text: string) => void;
  onDelete: () => void;
}) {
  const [alt, setAlt] = useState(media.alt_text ?? "");
  const [busy, setBusy] = useState(false);

  async function saveAlt() {
    setBusy(true);
    try {
      await api.put(`/admin/media/${media.id}`, { alt_text: alt });
      onSaved();
    } catch (err) {
      onError(toApiError(err).message);
    }
    setBusy(false);
  }

  return (
    <div className="admin-card admin-media-card">
      <a href={media.url} target="_blank" rel="noreferrer">
        <img src={media.url} alt={media.alt_text ?? media.filename} />
      </a>
      <p className="admin-media-name" title={media.filename}>{media.filename}</p>
      <small className="admin-muted">
        {formatBytes(media.size)} · {formatDate(media.created_at)} · used {media.usage_count ?? 0}×
      </small>
      <label className="admin-field">
        <span className="admin-label">Description (alt text)</span>
        <input value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={255} />
      </label>
      <div className="admin-actions">
        <button type="button" className="admin-btn small danger" onClick={onDelete}>Delete</button>
        <button type="button" className="admin-btn small" onClick={saveAlt} disabled={busy}>{busy ? "Saving…" : "Save"}</button>
      </div>
    </div>
  );
}

export default MediaPage;
