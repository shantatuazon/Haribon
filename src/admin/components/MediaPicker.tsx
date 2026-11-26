import { useState } from "react";
import { useApi } from "../../hooks/useApi";
import type { ApiList, Media } from "../../types/cms";
import UploadBox from "./UploadBox";

type Props = {
  label?: string;
  mediaId: number | null;
  imageUrl: string | null;
  onChange: (mediaId: number | null, imageUrl: string | null) => void;
  error?: string;
  hint?: string;
};

/** Image field: shows the current image and lets the admin pick or upload one. */
function MediaPicker({ label = "Image", mediaId, imageUrl, onChange, error, hint }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`admin-field ${error ? "has-error" : ""}`}>
      <span className="admin-label">{label}</span>
      <div className="admin-picker">
        {imageUrl ? (
          <img src={imageUrl} alt="Selected" className="admin-thumb" />
        ) : (
          <div className="admin-thumb empty">No image</div>
        )}
        <div className="admin-picker-buttons">
          <button type="button" className="admin-btn secondary" onClick={() => setOpen(true)}>
            {mediaId ? "Change image" : "Choose image"}
          </button>
          {mediaId && (
            <button type="button" className="admin-btn link" onClick={() => onChange(null, null)}>
              Remove image
            </button>
          )}
        </div>
      </div>
      {hint && !error && <small className="admin-hint">{hint}</small>}
      {error && <small className="admin-error">{error}</small>}

      {open && (
        <MediaLibraryModal
          selectedId={mediaId}
          onSelect={(m) => {
            onChange(m.id, m.url);
            setOpen(false);
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}

function MediaLibraryModal({
  selectedId,
  onSelect,
  onClose,
}: {
  selectedId: number | null;
  onSelect: (media: Media) => void;
  onClose: () => void;
}) {
  const { data, loading, error } = useApi<ApiList<Media>>("/admin/media");
  const media = data?.data ?? [];

  return (
    <div className="admin-modal-backdrop" role="presentation" onClick={onClose}>
      <div className="admin-modal" role="dialog" aria-modal="true" aria-label="Choose an image" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-head">
          <h2>Choose an image</h2>
          <button type="button" className="admin-btn link" onClick={onClose}>Close</button>
        </div>

        <UploadBox onUploaded={onSelect} />

        <h3 className="admin-subtitle">Media library</h3>
        {loading && <p>Loading images…</p>}
        {error && <p className="admin-error">{error.message}</p>}
        {!loading && media.length === 0 && <p className="admin-muted">No images uploaded yet.</p>}
        <div className="admin-media-grid">
          {media.map((m) => (
            <button
              type="button"
              key={m.id}
              className={`admin-media-tile ${m.id === selectedId ? "selected" : ""}`}
              onClick={() => onSelect(m)}
              title={m.filename}
            >
              <img src={m.url} alt={m.alt_text ?? m.filename} />
              <span>{m.filename}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default MediaPicker;
