import { useState } from "react";
import type { ChangeEvent } from "react";
import { api, toApiError } from "../../lib/api";
import { formatBytes } from "../../lib/format";
import type { ApiItem, Media } from "../../types/cms";

// Same limits as config/cms.php in Laravel (the server checks them again).
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_BYTES = 4 * 1024 * 1024;

/** Choose an image, preview it, upload it to POST /api/admin/media. */
function UploadBox({ onUploaded }: { onUploaded: (media: Media) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [altText, setAltText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function choose(e: ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0] ?? null;
    setError("");
    if (preview) URL.revokeObjectURL(preview);
    setPreview("");
    setFile(null);
    if (!picked) return;

    if (!ALLOWED_TYPES.includes(picked.type)) {
      setError("Please choose a JPG, PNG, WebP or GIF image.");
      return;
    }
    if (picked.size > MAX_BYTES) {
      setError(`This image is ${formatBytes(picked.size)}. The maximum is 4 MB.`);
      return;
    }
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
  }

  async function upload() {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const res = await api.upload<ApiItem<Media>>("/admin/media", file, altText ? { alt_text: altText } : {});
      if (preview) URL.revokeObjectURL(preview);
      setFile(null);
      setPreview("");
      setAltText("");
      onUploaded(res.data);
    } catch (err) {
      const apiErr = toApiError(err);
      setError(apiErr.field("file") ?? apiErr.message);
    }
    setBusy(false);
  }

  return (
    <div className="admin-upload">
      <label className="admin-field">
        <span className="admin-label">Upload a new image</span>
        <input type="file" accept={ALLOWED_TYPES.join(",")} onChange={choose} />
        <small className="admin-hint">JPG, PNG, WebP or GIF, up to 4 MB.</small>
      </label>
      {preview && (
        <div className="admin-upload-preview">
          <img src={preview} alt="Preview of the selected file" />
          <div>
            <p><strong>{file?.name}</strong> · {file && formatBytes(file.size)}</p>
            <label className="admin-field">
              <span className="admin-label">Description (alt text, optional)</span>
              <input value={altText} onChange={(e) => setAltText(e.target.value)} maxLength={255} />
            </label>
            <button type="button" className="admin-btn" onClick={upload} disabled={busy}>
              {busy ? "Uploading…" : "Upload image"}
            </button>
          </div>
        </div>
      )}
      {error && <p className="admin-error">{error}</p>}
    </div>
  );
}

export default UploadBox;
