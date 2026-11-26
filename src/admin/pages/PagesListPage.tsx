import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApi } from "../../hooks/useApi";
import { api, toApiError } from "../../lib/api";
import type { ApiError } from "../../lib/api";
import { formatDate } from "../../lib/format";
import type { ApiItem, ApiList, Page, Status } from "../../types/cms";
import ConfirmDialog from "../components/ConfirmDialog";
import { SelectField, TextField } from "../components/Fields";
import Notice from "../components/Notice";
import type { NoticeState } from "../components/Notice";
import StatusBadge from "../components/StatusBadge";
import { STATUS_OPTIONS } from "../options";

function publicPath(slug: string) {
  if (slug === "home") return "/";
  if (slug === "about" || slug === "donate") return `/${slug}`;
  return `/pages/${slug}`;
}

function PagesListPage() {
  const { data, loading, error, reload } = useApi<ApiList<Page>>("/admin/pages");
  const [notice, setNotice] = useState<NoticeState>(null);
  const [toDelete, setToDelete] = useState<Page | null>(null);
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [status, setStatus] = useState<Status>("draft");
  const [createError, setCreateError] = useState<ApiError | null>(null);
  const [creating, setCreating] = useState(false);

  async function toggle(page: Page) {
    const next: Status = page.status === "published" ? "draft" : "published";
    try {
      await api.put(`/admin/pages/${page.id}`, { status: next });
      setNotice({ type: "success", text: `“${page.title}” is now ${next === "published" ? "published" : "a draft (hidden)"}.` });
      reload();
    } catch (err) {
      setNotice({ type: "error", text: toApiError(err).message });
    }
  }

  async function create(e: FormEvent) {
    e.preventDefault();
    setCreating(true);
    setCreateError(null);
    try {
      const res = await api.post<ApiItem<Page>>("/admin/pages", { title, slug: slug || undefined, status });
      navigate(`/admin/pages/${res.data.id}`);
    } catch (err) {
      setCreateError(toApiError(err));
      setCreating(false);
    }
  }

  return (
    <>
      <header className="admin-page-head">
        <div>
          <h1>Pages</h1>
          <p className="admin-muted">Choose a page to edit its sections (headings, text, images and buttons).</p>
        </div>
      </header>

      <Notice notice={notice} onClose={() => setNotice(null)} />
      {loading && !data && <p>Loading pages…</p>}
      {error && <div className="admin-notice error">{error.message}</div>}

      <div className="admin-card admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Page</th>
              <th>Address</th>
              <th>Sections</th>
              <th>Status</th>
              <th>Updated</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {data?.data.map((page) => (
              <tr key={page.id}>
                <td><Link to={`/admin/pages/${page.id}`}><strong>{page.title}</strong></Link></td>
                <td><a href={publicPath(page.slug)} target="_blank" rel="noreferrer">{publicPath(page.slug)}</a></td>
                <td>{page.sections_count}</td>
                <td><StatusBadge status={page.status} /></td>
                <td>{formatDate(page.updated_at)}</td>
                <td className="admin-row-actions">
                  <Link to={`/admin/pages/${page.id}`} className="admin-btn small">Edit</Link>
                  <button type="button" className="admin-btn small secondary" onClick={() => toggle(page)}>
                    {page.status === "published" ? "Unpublish" : "Publish"}
                  </button>
                  {!page.is_core && (
                    <button type="button" className="admin-btn small danger" onClick={() => setToDelete(page)}>
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form className="admin-card" onSubmit={create} noValidate>
        <h2>New page</h2>
        <p className="admin-muted">New pages appear at /pages/your-slug. Add sections after creating it.</p>
        {createError && !Object.keys(createError.errors).length && <div className="admin-notice error">{createError.message}</div>}
        <div className="admin-grid-3">
          <TextField label="Title" value={title} onChange={setTitle} error={createError?.field("title")} required />
          <TextField
            label="Slug (optional)"
            value={slug}
            onChange={setSlug}
            error={createError?.field("slug")}
            hint="Lowercase letters, numbers and dashes. Made from the title if empty."
          />
          <SelectField label="Status" value={status} onChange={(v) => setStatus(v as Status)} options={STATUS_OPTIONS} />
        </div>
        <button type="submit" className="admin-btn" disabled={creating}>{creating ? "Creating…" : "Create page"}</button>
      </form>

      {toDelete && (
        <ConfirmDialog
          title="Delete page?"
          message={`“${toDelete.title}” and all of its sections will be permanently deleted.`}
          onConfirm={async () => {
            await api.delete(`/admin/pages/${toDelete.id}`);
            setNotice({ type: "success", text: "Page deleted." });
            reload();
          }}
          onClose={() => setToDelete(null)}
        />
      )}
    </>
  );
}

export default PagesListPage;
