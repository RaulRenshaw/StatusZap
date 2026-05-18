import { clearStoredAuth, getStoredToken } from "@/shared/auth/session";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8080/api";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly error: string,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function handleUnauthorized() {
  clearStoredAuth();
  const current = window.location.pathname;
  if (current !== "/auth") {
    window.location.href = `/auth?from=${encodeURIComponent(current)}`;
  }
}

export async function request<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();

  const headers: Record<string, string> = {
    ...(init.headers as Record<string, string>),
  };

  if (!(init.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (token && !headers["Authorization"]) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });

  if (res.status === 204) return undefined as T;

  if (res.status === 401) {
    handleUnauthorized();
    throw new ApiError(401, "unauthorized", "Sessao expirada. Faca login novamente.");
  }

  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(
      res.status,
      body?.error ?? "server_error",
      body?.message ?? `Erro ${res.status}`
    );
  }

  return body as T;
}
