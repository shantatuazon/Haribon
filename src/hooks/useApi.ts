import { useCallback, useEffect, useState } from "react";
import { api, toApiError } from "../lib/api";
import type { ApiError } from "../lib/api";

type State<T> = { key: string | null; data?: T; error?: ApiError };

/**
 * Fetches a GET endpoint and tracks loading / error state.
 * Pass null to skip fetching. Call reload() to fetch again.
 */
export function useApi<T>(path: string | null) {
  const [version, setVersion] = useState(0);
  const key = path ? `${path}#${version}` : null;
  const [state, setState] = useState<State<T>>({ key: null });

  useEffect(() => {
    if (!path || !key) return;
    let cancelled = false;
    api
      .get<T>(path)
      .then((data) => {
        if (!cancelled) setState({ key, data });
      })
      .catch((err) => {
        if (!cancelled) setState({ key, error: toApiError(err) });
      });
    return () => {
      cancelled = true;
    };
  }, [path, key]);

  const loading = key !== null && state.key !== key;
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return {
    data: state.data,
    error: loading ? undefined : state.error,
    loading,
    reload,
  };
}
