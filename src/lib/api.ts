/**
 * Central API client for the Laravel CMS backend.
 *
 * - The base URL comes from VITE_API_BASE_URL (see .env.example).
 *   The default "/api" goes through the Vite dev proxy to Laravel, which keeps
 *   the React site and the API on the same origin so Sanctum cookies just work.
 * - Write requests (POST/PUT/DELETE) send Laravel's XSRF token automatically.
 */

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/+$/, "");

// "/api" -> "" and "http://localhost:8000/api" -> "http://localhost:8000"
const BACKEND_ROOT = API_BASE.replace(/\/api$/, "");

export type ValidationErrors = Record<string, string[]>;

export class ApiError extends Error {
  status: number;
  errors: ValidationErrors;

  constructor(message: string, status: number, errors: ValidationErrors = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }

  /** First validation message for a field, if any. */
  field(name: string): string | undefined {
    return this.errors[name]?.[0];
  }
}

function readCookie(name: string): string | null {
  const match = document.cookie.split("; ").find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : null;
}

/** Asks Laravel for a fresh XSRF-TOKEN cookie (Sanctum SPA flow). */
export async function refreshCsrfCookie(): Promise<void> {
  await fetch(`${BACKEND_ROOT}/sanctum/csrf-cookie`, { credentials: "include" });
}

const defaultMessages: Record<number, string> = {
  401: "Your session has ended. Please sign in again.",
  403: "You are not allowed to do that.",
  404: "The requested content was not found.",
  413: "The file is too large.",
  419: "Your session expired. Please try again.",
  422: "Please check the highlighted fields.",
  429: "Too many attempts. Please wait a minute and try again.",
  500: "The server had a problem. Please try again.",
};

type Method = "GET" | "POST" | "PUT" | "DELETE";

const REQUEST_TIMEOUT_MS = 15000;

// The CMS dashboard registers a callback so an expired session sends the
// administrator back to the login screen.
let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorized = handler;
}

async function request<T>(method: Method, path: string, body?: unknown, retried = false): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
  };

  if (method !== "GET") {
    if (!readCookie("XSRF-TOKEN")) await refreshCsrfCookie().catch(() => undefined);
    const token = readCookie("XSRF-TOKEN");
    if (token) headers["X-XSRF-TOKEN"] = token;
  }

  let payload: BodyInit | undefined;
  if (body instanceof FormData) {
    payload = body; // the browser sets the multipart Content-Type itself
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  // Never spin forever: give up after REQUEST_TIMEOUT_MS and show an error instead.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: payload,
      credentials: "include",
      signal: controller.signal,
    });
  } catch (err) {
    throw new ApiError(
      err instanceof DOMException && err.name === "AbortError"
        ? `The CMS server did not answer within ${REQUEST_TIMEOUT_MS / 1000} seconds. Check the "php artisan serve" window for errors and make sure MySQL is running.`
        : "Cannot reach the CMS server. Make sure the Laravel API is running (php artisan serve).",
      0
    );
  } finally {
    clearTimeout(timer);
  }

  // CSRF token expired: get a new one and retry once.
  if (response.status === 419 && !retried) {
    await refreshCsrfCookie().catch(() => undefined);
    return request<T>(method, path, body, true);
  }

  const text = await response.text();
  let data: { message?: string; errors?: ValidationErrors } | null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (response.status === 401 && path.startsWith("/admin")) onUnauthorized?.();

  // The Vite proxy answers 500/502/504 with no JSON when Laravel is not running.
  if (!response.ok && data === null && response.status >= 500) {
    throw new ApiError(
      "Cannot reach the CMS server. Make sure the Laravel API is running (php artisan serve) and LARAVEL_URL in .env is correct.",
      response.status
    );
  }

  if (!response.ok) {
    const message =
      (response.status === 422 && Object.values(data?.errors ?? {})[0]?.[0]) ||
      data?.message ||
      defaultMessages[response.status] ||
      `Request failed (${response.status}).`;
    throw new ApiError(message, response.status, data?.errors ?? {});
  }

  if (data === null && text) {
    throw new ApiError(
      "The CMS server sent an unexpected response. Check VITE_API_BASE_URL and that Laravel is running.",
      response.status
    );
  }

  return data as T;
}

export function toApiError(err: unknown): ApiError {
  if (err instanceof ApiError) return err;
  return new ApiError(err instanceof Error ? err.message : "Something went wrong.", 0);
}

export const api = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body),
  put: <T>(path: string, body?: unknown) => request<T>("PUT", path, body),
  delete: <T>(path: string) => request<T>("DELETE", path),
  upload: <T>(path: string, file: File, extra: Record<string, string> = {}) => {
    const form = new FormData();
    form.append("file", file);
    Object.entries(extra).forEach(([key, value]) => form.append(key, value));
    return request<T>("POST", path, form);
  },
};
