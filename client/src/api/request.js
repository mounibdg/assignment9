const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

let authToken = null;
let onUnauthorized = null;

export function setAuthToken(token) {
  authToken = token || null;
}

export function setUnauthorizedHandler(handler) {
  onUnauthorized = typeof handler === "function" ? handler : null;
}

export async function apiRequest(path, options = {}) {
  const { headers = {}, body, ...rest } = options;
  const finalHeaders = { ...headers };

  if (body !== undefined && !finalHeaders["Content-Type"]) {
    finalHeaders["Content-Type"] = "application/json";
  }

  const sentToken = Boolean(authToken);
  if (authToken) {
    finalHeaders["Authorization"] = `Bearer ${authToken}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: finalHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  if (res.status === 401 && sentToken && onUnauthorized) {
    onUnauthorized();
  }

  if (res.status === 204) {
    return null;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }

  return data;
}
