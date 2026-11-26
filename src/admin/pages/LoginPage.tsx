import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import Icon from "../../components/Icon";
import { toApiError } from "../../lib/api";
import type { ApiError } from "../../lib/api";
import { useAuth } from "../auth/authContext";
import { TextField } from "../components/Fields";

function LoginPage() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [localErrors, setLocalErrors] = useState<{ email?: string; password?: string }>({});

  if (!loading && user) return <Navigate to="/admin" replace />;

  async function submit(e: FormEvent) {
    e.preventDefault();
    const errs: typeof localErrors = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) errs.email = "Enter a valid email address.";
    if (!password) errs.password = "Enter your password.";
    setLocalErrors(errs);
    if (Object.keys(errs).length) return;

    setBusy(true);
    setError(null);
    try {
      await login(email, password);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(toApiError(err));
      setBusy(false);
    }
  }

  return (
    <div className="admin-login">
      <form className="admin-card admin-login-card" onSubmit={submit} noValidate>
        <div className="admin-login-brand">
          <Icon name="logo" size={22} badge="green" />
          <div>
            <h1>Haribon CMS</h1>
            <p className="admin-muted">Sign in to manage the website content.</p>
          </div>
        </div>

        {error && !error.field("email") && <div className="admin-notice error">{error.message}</div>}

        <TextField
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          autoComplete="username"
          error={localErrors.email ?? error?.field("email")}
          required
        />
        <TextField
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          error={localErrors.password ?? error?.field("password")}
          required
        />

        <button type="submit" className="admin-btn wide" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
        <Link to="/" className="admin-back">← Back to the website</Link>
      </form>
    </div>
  );
}

export default LoginPage;
