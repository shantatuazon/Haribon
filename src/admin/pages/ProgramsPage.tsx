import { useState } from "react";
import type { FormEvent } from "react";
import { useApi } from "../../hooks/useApi";
import { api, toApiError } from "../../lib/api";
import type { ApiError } from "../../lib/api";
import { formatDate, fromLocalInput, toLocalInput } from "../../lib/format";
import type { ApiItem, ApiList, Program, Status } from "../../types/cms";
import ConfirmDialog from "../components/ConfirmDialog";
import { SelectField, TextArea, TextField } from "../components/Fields";
import MediaPicker from "../components/MediaPicker";
import Notice from "../components/Notice";
import type { NoticeState } from "../components/Notice";
import StatusBadge from "../components/StatusBadge";
import { ICON_OPTIONS, STATUS_OPTIONS } from "../options";

type Editing = Program | "new" | null;

function ProgramsPage() {
  const { data, loading, error, reload } = useApi<ApiList<Program>>("/admin/programs");
  const [editing, setEditing] = useState<Editing>(null);
  const [toDelete, setToDelete] = useState<Program | null>(null);
  const [notice, setNotice] = useState<NoticeState>(null);

  async function toggle(p: Program) {
    const next: Status = p.status === "published" ? "draft" : "published";
    try {
      await api.put(`/admin/programs/${p.id}`, { status: next });
      setNotice({ type: "success", text: `“${p.title}” ${next === "published" ? "published" : "unpublished"}.` });
      reload();
    } catch (err) {
      setNotice({ type: "error", text: toApiError(err).message });
    }
  }

  return (
    <>
      <header className="admin-page-head">
        <div>
          <h1>Programs</h1>
          <p className="admin-muted">The “Our four pillars” cards on the homepage, with the programs listed under each.</p>
        </div>
        <button type="button" className="admin-btn" onClick={() => setEditing("new")}>+ New program</button>
      </header>

      <Notice notice={notice} onClose={() => setNotice(null)} />
      {loading && !data && <p>Loading programs…</p>}
      {error && <div className="admin-notice error">{error.message}</div>}

      {editing && (
        <ProgramForm
          key={editing === "new" ? "new" : editing.id}
          program={editing === "new" ? null : editing}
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
            <tr><th>Order</th><th>Title</th><th>Programs listed</th><th>Status</th><th>Updated</th><th aria-label="Actions" /></tr>
          </thead>
          <tbody>
            {data?.data.length === 0 && (
              <tr><td colSpan={6} className="admin-muted">No programs yet.</td></tr>
            )}
            {data?.data.map((p) => (
              <tr key={p.id}>
                <td>{p.display_order}</td>
                <td><strong>{p.title}</strong></td>
                <td>{p.items.length}</td>
                <td><StatusBadge status={p.status} /></td>
                <td>{formatDate(p.updated_at)}</td>
                <td className="admin-row-actions">
                  <button type="button" className="admin-btn small" onClick={() => setEditing(p)}>Edit</button>
                  <button type="button" className="admin-btn small secondary" onClick={() => toggle(p)}>
                    {p.status === "published" ? "Unpublish" : "Publish"}
                  </button>
                  <button type="button" className="admin-btn small danger" onClick={() => setToDelete(p)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {toDelete && (
        <ConfirmDialog
          title="Delete program?"
          message={`“${toDelete.title}” will be permanently removed from the website.`}
          onConfirm={async () => {
            await api.delete(`/admin/programs/${toDelete.id}`);
            setNotice({ type: "success", text: "Program deleted." });
            if (editing !== "new" && editing?.id === toDelete.id) setEditing(null);
            reload();
          }}
          onClose={() => setToDelete(null)}
        />
      )}
    </>
  );
}

function ProgramForm({
  program,
  onCancel,
  onSaved,
}: {
  program: Program | null;
  onCancel: () => void;
  onSaved: (p: Program, message?: string) => void;
}) {
  const [title, setTitle] = useState(program?.title ?? "");
  const [description, setDescription] = useState(program?.description ?? "");
  const [icon, setIcon] = useState(program?.icon ?? "");
  const [items, setItems] = useState(program?.items_text ?? "");
  const [mediaId, setMediaId] = useState<number | null>(program?.media_id ?? null);
  const [imageUrl, setImageUrl] = useState<string | null>(program?.image_url ?? null);
  const [order, setOrder] = useState(program ? String(program.display_order) : "");
  const [status, setStatus] = useState<Status>(program?.status ?? "draft");
  const initialPublishedAt = toLocalInput(program?.published_at);
  const [publishedAt, setPublishedAt] = useState(initialPublishedAt);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<ApiError | null>(null);

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    const payload = {
      title,
      description,
      icon: icon || null,
      items: items || null,
      media_id: mediaId,
      display_order: order === "" ? null : Number(order),
      status,
      // Keep the exact saved date unless the editor changed the field (the input only has minutes).
      published_at: publishedAt === initialPublishedAt ? (program?.published_at ?? null) : fromLocalInput(publishedAt),
    };
    try {
      const res = program
        ? await api.put<ApiItem<Program>>(`/admin/programs/${program.id}`, payload)
        : await api.post<ApiItem<Program>>("/admin/programs", payload);
      onSaved(res.data, res.message);
    } catch (e2) {
      setErr(toApiError(e2));
      setBusy(false);
    }
  }

  return (
    <form className="admin-card admin-editor" onSubmit={save} noValidate>
      <h2>{program ? `Edit “${program.title}”` : "New program"}</h2>
      {err && <div className="admin-notice error">{err.message}</div>}

      <TextField label="Title" value={title} onChange={setTitle} error={err?.field("title")} required />
      <TextArea label="Description" value={description} onChange={setDescription} rows={3} error={err?.field("description")} required />
      <TextArea
        label="Programs under this pillar"
        value={items}
        onChange={setItems}
        rows={4}
        error={err?.field("items")}
        hint="One program name per line. Each line becomes a small tag on the card."
      />
      <div className="admin-grid-2">
        <SelectField label="Icon" value={icon} onChange={setIcon} options={ICON_OPTIONS} emptyLabel="No icon" error={err?.field("icon")} />
        <MediaPicker
          label="Image (optional)"
          mediaId={mediaId}
          imageUrl={imageUrl}
          onChange={(id, url) => { setMediaId(id); setImageUrl(url); }}
          error={err?.field("media_id")}
        />
      </div>
      <div className="admin-grid-3">
        <TextField label="Display order" type="number" value={order} onChange={setOrder} error={err?.field("display_order")} hint="Lower numbers appear first." />
        <SelectField label="Status" value={status} onChange={(v) => setStatus(v as Status)} options={STATUS_OPTIONS} error={err?.field("status")} />
        <TextField label="Publication date" type="datetime-local" value={publishedAt} onChange={setPublishedAt} error={err?.field("published_at")} hint="Filled in automatically when first published." />
      </div>

      <div className="admin-actions">
        <button type="button" className="admin-btn secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="admin-btn" disabled={busy}>{busy ? "Saving…" : "Save program"}</button>
      </div>
    </form>
  );
}

export default ProgramsPage;
