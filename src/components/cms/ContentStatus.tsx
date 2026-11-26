type LoaderProps = { label?: string; tall?: boolean };

/** Placeholder shown while CMS content is loading. */
export function ContentLoader({ label = "Loading content…", tall = false }: LoaderProps) {
  return (
    <div className={`cms-status ${tall ? "tall" : ""}`} role="status" aria-live="polite">
      <span className="cms-spinner" aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}

type ErrorProps = { message?: string; onRetry?: () => void; tall?: boolean };

/** Friendly error with an optional retry button. */
export function ContentError({ message, onRetry, tall = false }: ErrorProps) {
  return (
    <div className={`cms-status error-state ${tall ? "tall" : ""}`} role="alert">
      <p>{message || "This content could not be loaded."}</p>
      {onRetry && (
        <button type="button" className="btn" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
