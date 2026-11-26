import { useState } from "react";
import type { FormEvent } from "react";
import { useApi } from "../../hooks/useApi";
import { api, toApiError } from "../../lib/api";
import type { ApiError } from "../../lib/api";
import { formatDate, fromLocalInput, toLocalInput } from "../../lib/format";
import type { Announcement, ApiItem, ApiList, Status } from "../../types/cms";
import ConfirmDialog from "../components/ConfirmDialog";
import { SelectField, TextArea, TextField } from "../components/Fields";
import MediaPicker from "../components/MediaPicker";
import Notice from "../components/Notice";
import type { NoticeState } from "../components/Notice";
import StatusBadge from "../components/StatusBadge";
import { STATUS_OPTIONS } from "../options";

type Editing = Announcement | "new" | null;

function AnnouncementsPage() {
  const { data, loading, error, reload } = useApi<ApiList<Announcement>>("/admin/announcements");
  const [editing, setEditing] = useState<Editing>(null);
  const [toDelete, setToDelete] = useState<Announcement | null>(null);
  const [notice, setNotice] = useState<NoticeState>(null);

  async function toggle(a: Announcement) {
    const next: Status = a.status === "published" ? "draft" : "published";
    try {
      await api.put(`/admin/announcements/${a.id}`, { status: next });
      setNotice({ type: "success", text: `“${a.title}” ${next === "published" ? "published" : "unpublished"}.` });
      reload();
    } catch (err) {
      setNotice({ type: "error", text: toApiError(err).message });
    }
  }

  return (
    <>
      <header className="admin-page-head">
        <div>
          <h1>Announcements</h1>
          <p className="admin-muted">Published announcements appear on the public <a href="/announcements" target="_blank" rel="noreferrer">Updates</a> page.</p>
        </div>
        <button type="button" className="admin-btn" onClick={() => setEditing("new")}>+ New announcement</button>
      </header>

      <Notice notice={notice} onClose={() => setNotice(null)} />
      {loading && !data && <p>Loading announcements…</p>}
      {error && <div className="admin-notice error">{error.message}</div>}

      {editing && (
        <AnnouncementForm
          key={editing === "new" ? "new" : editing.id}
          announcement={editing === "new" ? null : editing}
          onCancel={() => setEditing(null)}
          onSaved={(saved, message) => {
            setEditing(null);
            setNotice({ type: "success", text: message ?? `“${saved.title}” saved.` });
            reload();
          }}
        />
      )}

      <div className="admin-card admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr><th>Title</th><th>Status</th><th>Publication date</th><th aria-label="Actions" /></tr>
          </thead>
          <tbody>
            {data?.data.length === 0 && (
              <tr><td colSpan={4} className="admin-muted">No announcements yet. Click “New announcement” to write the first one.</td></tr>
            )}
            {data?.data.map((a) => (
              <tr key={a.id}>
                <td><strong>{a.title}</strong></td>
                <td><StatusBadge status={a.status} /></td>
                <td>{a.published_at ? formatDate(a.published_at, true) : "—"}</td>
                <td className="admin-row-actions">
                  {a.status === "published" && (
                    <a href={`/announcements/${a.id}`} target="_blank" rel="noreferrer" className="admin-btn small link">View</a>
                  )}
                  <button type="button" className="admin-btn small" onClick={() => setEditing(a)}>Edit</button>
                  <button type="button" className="admin-btn small secondary" onClick={() => toggle(a)}>
                    {a.status === "published" ? "Unpublish" : "Publish"}
                  </button>
                  <button type="button" className="admin-btn small danger" onClick={() => setToDelete(a)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {toDelete && (
        <ConfirmDialog
          title="Delete announcement?"
          message={`“${toDelete.title}” will be permanently deleted.`}
          onConfirm={async () => {
            await api.delete(`/admin/announcements/${toDelete.id}`);
            setNotice({ type: "success", text: "Announcement deleted." });
            if (editing !== "new" && editing?.id === toDelete.id) setEditing(null);
            reload();
          }}
          onClose={() => setToDelete(null)}
        />
      )}
    </>
  );
}

function AnnouncementForm({
  announcement,
  onCancel,
  onSaved,
}: {
  announcement: Announcement | null;
  onCancel: () => void;
  onSaved: (a: Announcement, message?: string) => void;
}) {
  const [title, setTitle] = useState(announcement?.title ?? "");
  const [content, setContent] = useState(announcement?.content ?? "");
  const [mediaId, setMediaId] = useState<number | null>(announcement?.media_id ?? null);
  const [imageUrl, setImageUrl] = useState<string | null>(announcement?.image_url ?? null);
  const [status, setStatus] = useState<Status>(announcement?.status ?? "published");
  const initialPublishedAt = toLocalInput(announcement?.published_at);
  const [publishedAt, setPublishedAt] = useState(initialPublishedAt);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<ApiError | null>(null);

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    const payload = { title, content, media_id: mediaId, status, // Keep the exact saved date unless the editor changed the field (the input only has minutes).
      published_at: publishedAt === initialPublishedAt ? (announcement?.published_at ?? null) : fromLocalInput(publishedAt) };
    try {
      const res = announcement
        ? await api.put<ApiItem<Announcement>>(`/admin/announcements/${announcement.id}`, payload)
        : await api.post<ApiItem<Announcement>>("/admin/announcements", payload);
      onSaved(res.data, res.message);
    } catch (e2) {
      setErr(toApiError(e2));
      setBusy(false);
    }
  }

  return (
    <form className="admin-card admin-editor" onSubmit={save} noValidate>
      <h2>{announcement ? "Edit announcement" : "New announcement"}</h2>
      {err && <div className="admin-notice error">{err.message}</div>}

      <TextField label="Title" value={title} onChange={setTitle} error={err?.field("title")} required maxLength={255} />
      <TextArea label="Content" value={content} onChange={setContent} rows={8} error={err?.field("content")} required hint="Leave a blank line to start a new paragraph." />
      <MediaPicker
        label="Image (optional)"
        mediaId={mediaId}
        imageUrl={imageUrl}
        onChange={(id, url) => { setMediaId(id); setImageUrl(url); }}
        error={err?.field("media_id")}
      />
      <div className="admin-grid-2">
        <SelectField label="Status" value={status} onChange={(v) => setStatus(v as Status)} options={STATUS_OPTIONS} error={err?.field("status")} />
        <TextField
          label="Publication date (optional)"
          type="datetime-local"
          value={publishedAt}
          onChange={setPublishedAt}
          error={err?.field("published_at")}
          hint="Leave empty to publish now. A future date keeps it hidden until then."
        />
      </div>

      <div className="admin-actions">
        <button type="button" className="admin-btn secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="admin-btn" disabled={busy}>{busy ? "Saving…" : "Save announcement"}</button>
      </div>
    </form>
  );
}

export default AnnouncementsPage;
