/**
 * API client for ForkLog backend. Uses Vite proxy: /api -> Django.
 * Sends the Taurus Holdings token as "Authorization: Bearer <token>".
 */
import { storedToken, goToSignIn } from "./taurusSession";

const BASE = "/api";

// Thrown for a non-OK response; status lets callers tell "not the admin" (403) from other errors.
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, options = {}) {
  const url = path.startsWith("http") ? path : `${BASE}${path}`;
  const token = storedToken();
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  // Expired or missing sign-in: go back to Taurus Holdings, which returns here with a new token.
  if (res.status === 401) goToSignIn();
  if (!res.ok)
    throw new ApiError(data.error || data.detail || res.statusText, res.status);
  return data;
}

export const api = {
  auth: {
    me: () => request("/auth/me/"),
  },
  recipes: {
    list: () => request("/recipes/"),
    get: (slug) => request(`/recipes/${slug}/`),
    create: (body) =>
      request("/recipes/", { method: "POST", body: JSON.stringify(body) }),
    update: (slug, body) =>
      request(`/recipes/${slug}/`, {
        method: "PATCH",
        body: JSON.stringify(body),
      }),
    delete: (slug) => request(`/recipes/${slug}/`, { method: "DELETE" }),
  },
  versions: {
    list: (slug) => request(`/recipes/${slug}/versions/`),
    get: (slug, id) => request(`/recipes/${slug}/versions/${id}/`),
    create: (slug, body) =>
      request(`/recipes/${slug}/versions/`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
    update: (slug, id, body) =>
      request(`/recipes/${slug}/versions/${id}/`, {
        method: "PATCH",
        body: JSON.stringify(body),
      }),
    delete: (slug, id) =>
      request(`/recipes/${slug}/versions/${id}/`, { method: "DELETE" }),
  },
  meals: {
    list: (slug) => request(`/recipes/${slug}/meals/`),
    get: (slug, id) => request(`/recipes/${slug}/meals/${id}/`),
    create: (slug, body) =>
      request(`/recipes/${slug}/meals/`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
    update: (slug, id, body) =>
      request(`/recipes/${slug}/meals/${id}/`, {
        method: "PATCH",
        body: JSON.stringify(body),
      }),
    listMine: () => request(`/meals/`),
    getMine: (id) => request(`/meals/${id}/`),
  },
  ai: {
    guide: (body) =>
      request("/ai/guide/", { method: "POST", body: JSON.stringify(body) }),
    import: (source) =>
      request("/ai/import/", {
        method: "POST",
        body: JSON.stringify({ source }),
      }),
    importFromWebpage: (url, content, language = "en") =>
      request("/ai/import/", {
        method: "POST",
        body: JSON.stringify({ url, content, language }),
      }),
  },
};

