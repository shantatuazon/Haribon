import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { api, refreshCsrfCookie, setUnauthorizedHandler } from "../../lib/api";
import type { AdminUser, ApiItem } from "../../types/cms";
import { AuthContext } from "./authContext";

/**
 * Keeps track of the signed-in administrator.
 * Laravel (Sanctum) stores the session in an HttpOnly cookie, so no token is
 * ever kept in localStorage or visible to JavaScript.
 */
function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ user: AdminUser | null; loading: boolean }>({
    user: null,
    loading: true,
  });

  useEffect(() => {
    let cancelled = false;
    api
      .get<ApiItem<AdminUser>>("/user")
      .then((res) => {
        if (!cancelled) setState({ user: res.data.is_admin ? res.data : null, loading: false });
      })
      .catch(() => {
        if (!cancelled) setState({ user: null, loading: false });
      });

    setUnauthorizedHandler(() => setState({ user: null, loading: false }));
    return () => {
      cancelled = true;
      setUnauthorizedHandler(null);
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    await refreshCsrfCookie();
    const res = await api.post<ApiItem<AdminUser>>("/login", { email, password });
    setState({ user: res.data, loading: false });
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/logout");
    } finally {
      setState({ user: null, loading: false });
    }
  }, []);

  const value = useMemo(() => ({ ...state, login, logout }), [state, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
