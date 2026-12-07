import { apiRequest } from "./request.js";

export function getAuthors() {
  return apiRequest("/authors");
}

export function createAuthor(authorData) {
  return apiRequest("/authors", {
    method: "POST",
    body: authorData
  });
}

export function updateAuthor(id, authorData) {
  return apiRequest(`/authors/${id}`, {
    method: "PUT",
    body: authorData
  });
}

export function deleteAuthor(id) {
  return apiRequest(`/authors/${id}`, {
    method: "DELETE"
  });
}
