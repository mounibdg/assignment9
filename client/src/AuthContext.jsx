import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { loginUser, registerUser } from "./api/auth.js";
import { setAuthToken, setUnauthorizedHandler } from "./api/request.js";

const STORAGE_KEY = "readinglist_session";

function loadStoredSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { token: null, user: null };
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.token === "string" && parsed.user) {
      setAuthToken(parsed.token);
      return { token: parsed.token, user: parsed.user };
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
  return { token: null, user: null };
}

const initialSession = loadStoredSession();

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(initialSession.token);
  const [user, setUser] = useState(initialSession.user);
  const [sessionMessage, setSessionMessage] = useState("");

  const persistSession = useCallback((nextToken, nextUser) => {
    setAuthToken(nextToken);
    setToken(nextToken);
    setUser(nextUser);
    if (nextToken && nextUser) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ token: nextToken, user: nextUser })
      );
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const logout = useCallback(
    (message = "") => {
      persistSession(null, null);
      setSessionMessage(message);
    },
    [persistSession]
  );

  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout("Your session has expired");
    });
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  async function login(email, password) {
    setSessionMessage("");
    const data = await loginUser(email, password);
    persistSession(data.token, data.user);
    return data.user;
  }

  async function register(email, password) {
    setSessionMessage("");
    await registerUser(email, password);
    const data = await loginUser(email, password);
    persistSession(data.token, data.user);
    return data.user;
  }

  return (
    <AuthContext.Provider
      value={{ user, token, sessionMessage, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
