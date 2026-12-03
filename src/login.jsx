import { useState } from "react";
import "./login.css";
import christmasBackground from "./assets/login.jpg";

const API = "http://localhost:5000"; // your Express backend

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="3.75" />
      <path d="M4.5 19.5a7.5 7.5 0 0 1 15 0" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4.5" y="10" width="15" height="10" rx="2.25" />
      <path d="M8 10V7.5a4 4 0 0 1 8 0V10M12 14.25v2" />
    </svg>
  );
}

function EyeIcon({ open }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2.75 12s3.25-5.25 9.25-5.25S21.25 12 21.25 12 18 17.25 12 17.25 2.75 12 2.75 12Z" />
      <circle cx="12" cy="12" r="2.25" />
      {!open && <path d="m4 4 16 16" />}
    </svg>
  );
}

export default function Login({ onBack, onLoggedIn, onSignUp, onForgot }) {
  const [showPassword, setShowPassword] = useState(false);
  const [identifier, setIdentifier] = useState(""); // username OR email
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${API}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Something went wrong");
      } else if (typeof onLoggedIn === "function") {
        onLoggedIn(data);
      } else {
        setError("Login.jsx is not connected to App.jsx (onLoggedIn missing).");
      }
    } catch (err) {
      setError(`Cannot reach the server (${err.message}). Is it running on ${API}?`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      className="page-shell"
      style={{ backgroundImage: `url(${christmasBackground})` }}
    >
      <div className="ambient-glow ambient-glow-one" />
      <div className="ambient-glow ambient-glow-two" />

      <section className="login-wrap" aria-label="Christmas account login">
        <div className="login-card">
          <div className="card-shine" />

          <div className="form-content">
            <button type="button" className="back-home" onClick={onBack}>
              <span aria-hidden="true">←</span> Back to home
            </button>

            <div className="eyebrow">
              <span className="eyebrow-line" />
              Season&apos;s greetings
              <span className="eyebrow-line" />
            </div>

            <header>
              <p className="script-title">Welcome back</p>
              <h1>Let the magic begin</h1>
              <p className="subtitle">Sign in to unwrap something wonderful.</p>
            </header>

            <form onSubmit={handleSubmit}>
              <label className="field-label" htmlFor="identifier">
                Username or email
              </label>
              <div className="input-wrap">
                <span className="input-icon">
                  <UserIcon />
                </span>
                <input
                  id="identifier"
                  name="identifier"
                  type="text"
                  autoComplete="username"
                  placeholder="Enter your username or email"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                />
              </div>

              <div className="password-row">
                <label className="field-label" htmlFor="password">
                  Password
                </label>
                <a
                  href="#forgot"
                  onClick={(e) => {
                    e.preventDefault();
                    onForgot?.();
                  }}
                >
                  Forgot password?
                </a>
              </div>
              <div className="input-wrap">
                <span className="input-icon">
                  <LockIcon />
                </span>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  className="eye-button"
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <EyeIcon open={showPassword} />
                </button>
              </div>

              <label className="remember-row">
                <input type="checkbox" name="remember" />
                <span className="custom-check" aria-hidden="true" />
                Keep me signed in
              </label>

              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}

              <button className="submit-button" type="submit" disabled={loading}>
                <span>{loading ? "Signing in..." : "Sign in"}</span>
                <span aria-hidden="true">→</span>
              </button>
            </form>

            <p className="signup-copy">
              New to the workshop?{" "}
              <a
                href="#create-account"
                onClick={(e) => {
                  e.preventDefault();
                  onSignUp?.();
                }}
              >
                Create account
              </a>
            </p>

            <div className="festive-divider">
              <span />
              <b>✦</b>
              <span />
            </div>
          </div>
        </div>
      </section>

      <p className="footer-note">Made with holiday cheer</p>
    </main>
  );
}