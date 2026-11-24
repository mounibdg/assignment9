const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

async function request(path, options = {}) {
  const { body, headers, ...rest } = options;

  const config = {
    ...rest,
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {})
  };

  const response = await fetch(`${BASE_URL}${path}`, config);

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error || `Request failed with status ${response.status}`);
  }

  return data;
}

export function fetchBooks(params = {}, signal) {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, String(value));
    }
  }
  const queryString = searchParams.toString();
  const path = queryString ? `/books?${queryString}` : "/books";
  return request(path, { signal });
}

export function fetchStats(signal) {
  return request("/stats", { signal });
}

export function createBook(bookData) {
  return request("/books", { method: "POST", body: bookData });
}

export function replaceBook(id, bookData) {
  return request(`/books/${id}`, { method: "PUT", body: bookData });
}

export function patchBook(id, partialData) {
  return request(`/books/${id}`, { method: "PATCH", body: partialData });
}

export function deleteBook(id) {
  return request(`/books/${id}`, { method: "DELETE" });
}