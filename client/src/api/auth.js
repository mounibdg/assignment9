import { apiRequest } from "./request.js";

export function registerUser(email, password) {
  return apiRequest("/auth/register", {
    method: "POST",
    body: { email, password }
  });
}

export function loginUser(email, password) {
  return apiRequest("/auth/login", {
    method: "POST",
    body: { email, password }
  });
}

export function getMe() {
  return apiRequest("/me");
}
