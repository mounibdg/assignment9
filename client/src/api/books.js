import { apiRequest } from "./request.js";

export function getBooks(filters = {}) {
  const params = new URLSearchParams();
  if (filters.genre && filters.genre !== "all") params.set("genre", filters.genre);
  if (filters.read && filters.read !== "all") params.set("read", filters.read);
  if (filters.author && filters.author !== "all") params.set("author", filters.author);
  if (filters.tag) params.set("tag", filters.tag);
  if (filters.search) params.set("search", filters.search);
  if (filters.sort) params.set("sort", filters.sort);

  const query = params.toString();
  const path = query ? `/books?${query}` : "/books";
  return apiRequest(path);
}

export function getStats() {
  return apiRequest("/books/stats");
}

export function createBook(bookData) {
  return apiRequest("/books", {
    method: "POST",
    body: bookData
  });
}

export function updateBook(id, bookData) {
  return apiRequest(`/books/${id}`, {
    method: "PUT",
    body: bookData
  });
}

export function deleteBook(id) {
  return apiRequest(`/books/${id}`, {
    method: "DELETE"
  });
}
