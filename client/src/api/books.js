const API_BASE = "http://localhost:3000/api";
async function handleResponse(res) {
  if (res.status === 204) {
    return null;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data;
}

export async function getAuthors() {
  const res = await fetch(`${API_BASE}/authors`);
  return handleResponse(res);
}

export async function createAuthor(authorData) {
  const res = await fetch(`${API_BASE}/authors`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(authorData)
  });
  return handleResponse(res);
}

export async function deleteAuthor(id) {
  const res = await fetch(`${API_BASE}/authors/${id}`, {
    method: "DELETE"
  });
  return handleResponse(res);
}

export async function getBooks(filters = {}) {
  const params = new URLSearchParams();
  if (filters.genre && filters.genre !== "all") params.set("genre", filters.genre);
  if (filters.read && filters.read !== "all") params.set("read", filters.read);
  if (filters.author && filters.author !== "all") params.set("author", filters.author);
  if (filters.tag) params.set("tag", filters.tag);
  if (filters.search) params.set("search", filters.search);
  if (filters.sort) params.set("sort", filters.sort);

  const query = params.toString();
  const url = query ? `${API_BASE}/books?${query}` : `${API_BASE}/books`;
  const res = await fetch(url);
  return handleResponse(res);
}

export async function getStats() {
  const res = await fetch(`${API_BASE}/books/stats`);
  return handleResponse(res);
}

export async function createBook(bookData) {
  const res = await fetch(`${API_BASE}/books`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(bookData)
  });
  return handleResponse(res);
}

export async function updateBook(id, bookData) {
  const res = await fetch(`${API_BASE}/books/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(bookData)
  });
  return handleResponse(res);
}

export async function deleteBook(id) {
  const res = await fetch(`${API_BASE}/books/${id}`, {
    method: "DELETE"
  });
  return handleResponse(res);
}