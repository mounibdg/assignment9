import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

export default function LoginPage() {
  const { user, token, sessionMessage, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destination = location.state?.from?.pathname || "/";

  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (token && user) {
    return <Navigate to={destination} replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register(email, password);
      }
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setError("");
  }

  return (
    <div className="app-container" style={{ maxWidth: "420px", margin: "3rem auto" }}>
      <header className="app-header">
        <h1>Reading List</h1>
        <p>{mode === "login" ? "Sign in to your account" : "Create a new account"}</p>
      </header>

      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
        <button
          type="button"
          onClick={() => switchMode("login")}
          disabled={submitting || mode === "login"}
        >
          Login
        </button>
        <button
          type="button"
          onClick={() => switchMode("register")}
          disabled={submitting || mode === "register"}
        >
          Register
        </button>
      </div>

      {sessionMessage && <div className="error-banner">{sessionMessage}</div>}
      {error && <div className="error-banner">{error}</div>}

      <form className="book-form" onSubmit={handleSubmit}>
        <div className="form-grid" style={{ gridTemplateColumns: "1fr" }}>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="email"
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === "register" ? "8 to 72 characters" : "Your password"}
              required
              autoComplete={mode === "login" ? "current-password" : "new-password"}
            />
          </label>
        </div>

        <div className="form-actions">
          <button type="submit" disabled={submitting}>
            {submitting
              ? mode === "login"
                ? "Signing in..."
                : "Creating account..."
              : mode === "login"
              ? "Login"
              : "Register"}
          </button>
        </div>
      </form>
    </div>
  );
}
