import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { useApi } from "../../hooks/useApi";
import { api, toApiError } from "../../lib/api";
import type { ApiError } from "../../lib/api";
import type { ApiItem, Page, PageSection, Status } from "../../types/cms";
import ConfirmDialog from "../components/ConfirmDialog";
import { SelectField, TextArea, TextField } from "../components/Fields";
import MediaPicker from "../components/MediaPicker";
import Notice from "../components/Notice";
import type { NoticeState } from "../components/Notice";
import StatusBadge from "../components/StatusBadge";
import { ICON_OPTIONS, STATUS_OPTIONS } from "../options";
import { guideFor, sectionLabel } from "../sectionGuide";

function PageEditorPage() {
  const { id } = useParams();
  const { data, loading, error, reload } = useApi<ApiItem<Page>>(`/admin/pages/${id}`);
  const [openId, setOpenId] = useState<number | null>(null);
  const [toDelete, setToDelete] = useState<PageSection | null>(null);
  const [notice, setNotice] = useState<NoticeState>(null);
  const page = data?.data;

  if (loading && !page) return <p>Loading page…</p>;
  if (error && !page) return <div className="admin-notice error">{error.message}</div>;
  if (!page) return null;

  return (
    <>
      <header className="admin-page-head">
        <div>
          <Link to="/admin/pages" className="admin-back">← All pages</Link>
          <h1>{page.title}</h1>
        </div>
        <StatusBadge status={page.status} />
      </header>

      <Notice notice={notice} onClose={() => setNotice(null)} />

      <PageMetaForm key={page.id} page={page} onSaved={reload} />

      <div className="admin-card admin-guide">
        <h2>Section guide</h2>
        <p className="admin-muted">The website looks for these section keys on this page:</p>
        <ul>
          {guideFor(page.slug).map((g) => (
            <li key={g.key}><code>{g.key}</code> — {g.label}. <span className="admin-muted">Uses: {g.fields}.</span></li>
          ))}
        </ul>
      </div>

      <h2 className="admin-section-title">Sections</h2>
      {page.sections?.length === 0 && <p className="admin-muted">This page has no sections yet.</p>}

      <div className="admin-sections">
        {page.sections?.map((section) => (
          <div key={section.id} className={`admin-card admin-section ${openId === section.id ? "open" : ""}`}>
            <button
              type="button"
              className="admin-section-head"
              onClick={() => setOpenId(openId === section.id ? null : section.id)}
              aria-expanded={openId === section.id}
            >
              <span>
                <code>{section.section_key}</code>
                <small>{sectionLabel(page.slug, section.section_key)}</small>
              </span>
              <span className="admin-section-preview">{section.heading || section.body || "—"}</span>
              <StatusBadge status={section.status} />
              <span aria-hidden="true">{openId === section.id ? "▲" : "▼"}</span>
            </button>
            {openId === section.id && (
              <SectionForm
                key={section.id}
                section={section}
                onSaved={reload}
                onDelete={() => setToDelete(section)}
              />
            )}
          </div>
        ))}
      </div>

      <NewSectionForm pageId={page.id} onCreated={(sectionId) => { setOpenId(sectionId); reload(); }} />

      {toDelete && (
        <ConfirmDialog
          title="Delete section?"
          message={`The section “${toDelete.section_key}” will be removed from the website permanently. To hide it temporarily, set it to Draft instead.`}
          onConfirm={async () => {
            await api.delete(`/admin/sections/${toDelete.id}`);
            setNotice({ type: "success", text: "Section deleted." });
            reload();
          }}
          onClose={() => setToDelete(null)}
        />
      )}
    </>
  );
}

function PageMetaForm({ page, onSaved }: { page: Page; onSaved: () => void }) {
  const [title, setTitle] = useState(page.title);
  const [slug, setSlug] = useState(page.slug);
  const [status, setStatus] = useState<Status>(page.status);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<ApiError | null>(null);
  const [notice, setNotice] = useState<NoticeState>(null);

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      await api.put(`/admin/pages/${page.id}`, page.is_core ? { title, status } : { title, slug, status });
      setNotice({ type: "success", text: "Page details saved." });
      onSaved();
    } catch (e2) {
      const apiErr = toApiError(e2);
      setErr(apiErr);
      setNotice({ type: "error", text: apiErr.message });
    }
    setBusy(false);
  }

  return (
    <form className="admin-card" onSubmit={save} noValidate>
      <h2>Page details</h2>
      <div className="admin-grid-3">
        <TextField label="Title" value={title} onChange={setTitle} error={err?.field("title")} required />
        <TextField
          label="Slug"
          value={slug}
          onChange={setSlug}
          disabled={page.is_core}
          error={err?.field("slug")}
          hint={page.is_core ? "Core page: the website uses this slug, so it cannot change." : undefined}
        />
        <SelectField label="Status" value={status} onChange={(v) => setStatus(v as Status)} options={STATUS_OPTIONS} />
      </div>
      <div className="admin-actions left">
        <button type="submit" className="admin-btn" disabled={busy}>{busy ? "Saving…" : "Save page details"}</button>
        <Notice notice={notice} />
      </div>
    </form>
  );
}

type SectionValues = Omit<PageSection, "id" | "page_id" | "updated_at">;

function SectionForm({ section, onSaved, onDelete }: { section: PageSection; onSaved: () => void; onDelete: () => void }) {
  const [form, setForm] = useState<SectionValues>({ ...section });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<ApiError | null>(null);
  const [notice, setNotice] = useState<NoticeState>(null);
  const set = <K extends keyof SectionValues>(key: K, value: SectionValues[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    setNotice(null);
    try {
      const { image_url: _ignored, ...payload } = form;
      void _ignored;
      await api.put(`/admin/sections/${section.id}`, payload);
      setNotice({ type: "success", text: "Saved. Refresh the website to see the change." });
      onSaved();
    } catch (e2) {
      const apiErr = toApiError(e2);
      setErr(apiErr);
      setNotice({ type: "error", text: apiErr.message });
    }
    setBusy(false);
  }

  return (
    <form className="admin-section-form" onSubmit={save} noValidate>
      <div className="admin-grid-2">
        <TextField label="Section key" value={form.section_key} onChange={(v) => set("section_key", v)} error={err?.field("section_key")} required />
        <TextField label="Eyebrow (small text above the heading)" value={form.eyebrow} onChange={(v) => set("eyebrow", v)} error={err?.field("eyebrow")} />
      </div>
      <TextField label="Heading" value={form.heading} onChange={(v) => set("heading", v)} error={err?.field("heading")} />
      <TextArea label="Text" value={form.body} onChange={(v) => set("body", v)} rows={4} error={err?.field("body")} hint="Leave a blank line to start a new paragraph." />

      <div className="admin-grid-2">
        <SelectField label="Icon" value={form.icon} onChange={(v) => set("icon", v || null)} options={ICON_OPTIONS} emptyLabel="No icon" error={err?.field("icon")} />
        <MediaPicker
          mediaId={form.media_id}
          imageUrl={form.image_url}
          onChange={(mediaId, url) => setForm((f) => ({ ...f, media_id: mediaId, image_url: url }))}
          error={err?.field("media_id")}
          hint={form.section_key === "hero" ? "Without an image, the default Philippine Eagle photo is used." : undefined}
        />
      </div>

      <div className="admin-grid-2">
        <TextField label="Button text" value={form.cta_text} onChange={(v) => set("cta_text", v)} error={err?.field("cta_text")} />
        <TextField label="Button / card link" value={form.cta_link} onChange={(v) => set("cta_link", v)} error={err?.field("cta_link")} placeholder="/donate, #pillars or https://…" />
      </div>
      <div className="admin-grid-2">
        <TextField label="Second button text (optional)" value={form.secondary_cta_text} onChange={(v) => set("secondary_cta_text", v)} error={err?.field("secondary_cta_text")} />
        <TextField label="Second button link (optional)" value={form.secondary_cta_link} onChange={(v) => set("secondary_cta_link", v)} error={err?.field("secondary_cta_link")} />
      </div>

      <div className="admin-grid-2">
        <TextField label="Display order" type="number" value={String(form.display_order)} onChange={(v) => set("display_order", Number(v) || 0)} error={err?.field("display_order")} hint="Lower numbers appear first." />
        <SelectField label="Status" value={form.status} onChange={(v) => set("status", v as Status)} options={STATUS_OPTIONS} />
      </div>

      <div className="admin-actions">
        <button type="button" className="admin-btn danger secondary-danger" onClick={onDelete}>Delete section</button>
        <Notice notice={notice} />
        <button type="submit" className="admin-btn" disabled={busy}>{busy ? "Saving…" : "Save section"}</button>
      </div>
    </form>
  );
}

function NewSectionForm({ pageId, onCreated }: { pageId: number; onCreated: (id: number) => void }) {
  const [key, setKey] = useState("");
  const [heading, setHeading] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<ApiError | null>(null);

  async function create(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const res = await api.post<ApiItem<PageSection>>(`/admin/pages/${pageId}/sections`, {
        section_key: key,
        heading,
        status: "draft",
      });
      setKey("");
      setHeading("");
      onCreated(res.data.id);
    } catch (e2) {
      setErr(toApiError(e2));
    }
    setBusy(false);
  }

  return (
    <form className="admin-card" onSubmit={create} noValidate>
      <h2>Add a section</h2>
      <p className="admin-muted">New sections start as drafts so you can fill them in before publishing.</p>
      {err && !Object.keys(err.errors).length && <div className="admin-notice error">{err.message}</div>}
      <div className="admin-grid-2">
        <TextField label="Section key" value={key} onChange={setKey} error={err?.field("section_key")} placeholder="e.g. action-events or stat-members" required />
        <TextField label="Heading" value={heading} onChange={setHeading} error={err?.field("heading")} />
      </div>
      <button type="submit" className="admin-btn" disabled={busy}>{busy ? "Adding…" : "Add section"}</button>
    </form>
  );
}

export default PageEditorPage;
