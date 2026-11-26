import { useState } from "react";
import { toApiError } from "../../lib/api";

type Props = {
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => Promise<void>;
  onClose: () => void;
};

/** Modal "Are you sure?" dialog used before every delete. */
function ConfirmDialog({ title, message, confirmLabel = "Delete", onConfirm, onClose }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function confirm() {
    setBusy(true);
    setError("");
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(toApiError(err).message);
      setBusy(false);
    }
  }

  return (
    <div className="admin-modal-backdrop" role="presentation" onClick={busy ? undefined : onClose}>
      <div
        className="admin-modal small"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="confirm-title">{title}</h2>
        <p>{message}</p>
        {error && <p className="admin-error">{error}</p>}
        <div className="admin-actions">
          <button type="button" className="admin-btn secondary" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="admin-btn danger" onClick={confirm} disabled={busy}>
            {busy ? "Deleting…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
