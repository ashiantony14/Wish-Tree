import { useState } from "react";
import "./signup.css";
import christmasBackground from "./assets/login.jpg"; // change to your signup background if you have one

const API = "http://localhost:5000"; // your Express backend

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="3.75" />
      <path d="M4.5 19.5a7.5 7.5 0 0 1 15 0" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3.5 6.75A2.25 2.25 0 0 1 5.75 4.5h12.5a2.25 2.25 0 0 1 2.25 2.25v10.5a2.25 2.25 0 0 1-2.25 2.25H5.75a2.25 2.25 0 0 1-2.25-2.25V6.75Z" />
      <path d="m4.25 6 7.75 6 7.75-6" />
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

export default function Signup({ onSignIn, onRegistered, onBack }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (name.trim().length < 2) return setError("Please enter your full name.");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirm) return setError("Passwords do not match.");
    if (!agreed) return setError("Please accept the terms and privacy policy.");

    setLoading(true);
    try {
      const res = await fetch(`${API}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        // e.g. "Email already registered"
        setError(data.message || "Something went wrong");
      } else if (typeof onRegistered === "function") {
        onRegistered(email.trim().toLowerCase());
      } else {
        setSuccess("Account created! Check your email to verify your address.");
      }
    } catch (err) {
      setError(`Cannot reach the server (${err.message}). Is it running on ${API}?`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      className="su-page"
      style={{ backgroundImage: `url(${christmasBackground})` }}
    >
      <section className="su-wrap" aria-label="Create your account">
        <div className="su-card">
          <button type="button" className="su-back" onClick={onBack}>
            <span aria-hidden="true">←</span> Back to home
          </button>
          <div className="su-eyebrow">
            <span className="su-line" />
            Season&apos;s greetings
            <span className="su-line" />
          </div>

          <header>
            <h1>Create your wonder</h1>
            <p className="su-subtitle">
              Join us and make this season unforgettable.
            </p>
          </header>

          <form onSubmit={handleSubmit} noValidate>
            <label className="su-label" htmlFor="su-name">
              Full name
            </label>
            <div className="su-input-wrap">
              <span className="su-icon">
                <UserIcon />
              </span>
              <input
                id="su-name"
                type="text"
                autoComplete="name"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <label className="su-label" htmlFor="su-email">
              Email address
            </label>
            <div className="su-input-wrap">
              <span className="su-icon">
                <MailIcon />
              </span>
              <input
                id="su-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <label className="su-label" htmlFor="su-password">
              Password
            </label>
            <div className="su-input-wrap">
              <span className="su-icon">
                <LockIcon />
              </span>
              <input
                id="su-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                className="su-eye"
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <EyeIcon open={showPassword} />
              </button>
            </div>

            <label className="su-label" htmlFor="su-confirm">
              Confirm password
            </label>
            <div className="su-input-wrap">
              <span className="su-icon">
                <LockIcon />
              </span>
              <input
                id="su-confirm"
                type={showConfirm ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Enter it once more"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
              />
              <button
                className="su-eye"
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                aria-label={showConfirm ? "Hide password" : "Show password"}
              >
                <EyeIcon open={showConfirm} />
              </button>
            </div>

            <label className="su-terms">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
              />
              <span className="su-check" aria-hidden="true" />
              <span>
                I agree to the <a href="#terms">terms</a> and{" "}
                <a href="#privacy">privacy policy</a>
              </span>
            </label>

            {error && (
              <p className="su-msg su-error" role="alert">
                {error}
              </p>
            )}
            {success && (
              <p className="su-msg su-success" role="status">
                {success}
              </p>
            )}

            <button className="su-submit" type="submit" disabled={loading}>
              <span>{loading ? "Creating account..." : "Create account"}</span>
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <p className="su-switch">
            Already part of the workshop?{" "}
            <button type="button" className="su-link" onClick={onSignIn}>
              Sign in
            </button>
          </p>

          <div className="su-divider">
            <span />
            <b>✦</b>
            <span />
          </div>
        </div>
      </section>

      <p className="su-footer">Made with holiday cheer</p>
    </main>
  );
}