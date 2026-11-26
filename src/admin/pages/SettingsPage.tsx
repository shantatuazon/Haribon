import { useState } from "react";
import type { FormEvent } from "react";
import { useApi } from "../../hooks/useApi";
import { api, toApiError } from "../../lib/api";
import type { ApiError } from "../../lib/api";
import type { ApiList, SettingRow } from "../../types/cms";
import { TextArea, TextField } from "../components/Fields";
import Notice from "../components/Notice";
import type { NoticeState } from "../components/Notice";

function SettingsPage() {
  const { data, loading, error } = useApi<ApiList<SettingRow>>("/admin/settings");

  return (
    <>
      <header className="admin-page-head">
        <div>
          <h1>Website settings</h1>
          <p className="admin-muted">Organization name, footer text, contact details and links shown on every page.</p>
        </div>
      </header>
      {loading && !data && <p>Loading settings…</p>}
      {error && <div className="admin-notice error">{error.message}</div>}
      {data && <SettingsForm rows={data.data} />}
    </>
  );
}

function SettingsForm({ rows }: { rows: SettingRow[] }) {
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(rows.map((r) => [r.setting_key, r.setting_value ?? ""]))
  );
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<ApiError | null>(null);
  const [notice, setNotice] = useState<NoticeState>(null);

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    setNotice(null);
    try {
      await api.put("/admin/settings", { settings: values });
      setNotice({ type: "success", text: "Settings saved. Refresh the website to see the changes." });
    } catch (e2) {
      const apiErr = toApiError(e2);
      setErr(apiErr);
      setNotice({ type: "error", text: apiErr.message });
    }
    setBusy(false);
  }

  return (
    <form className="admin-card" onSubmit={save} noValidate>
      <Notice notice={notice} onClose={() => setNotice(null)} />
      <div className="admin-grid-2">
        {rows.map((r) => {
          const props = {
            label: r.label,
            value: values[r.setting_key],
            onChange: (v: string) => setValues((old) => ({ ...old, [r.setting_key]: v })),
            error: err?.field(`settings.${r.setting_key}`),
          };
          return r.type === "textarea" ? (
            <TextArea key={r.id} {...props} rows={3} />
          ) : (
            <TextField
              key={r.id}
              {...props}
              type={r.type === "email" ? "email" : "text"}
              placeholder={r.type === "url" ? "https://…" : undefined}
            />
          );
        })}
      </div>
      <div className="admin-actions">
        <button type="submit" className="admin-btn" disabled={busy}>{busy ? "Saving…" : "Save settings"}</button>
      </div>
    </form>
  );
}

export default SettingsPage;
