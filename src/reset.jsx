import { useState } from "react";
import "./verification.css"; // reuse the vf-* look
import "./reset.css";
import christmasBackground from "./assets/login.jpg";

const API = "http://localhost:5000"; // your Express backend
const MIN_PASSWORD = 8; // same as server.js

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4.5" y="10.5" width="15" height="9.5" rx="2.25" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </svg>
  );
}

function EyeIcon({ off }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.75" />
      {off && <path d="M4 4l16 16" />}
    </svg>
  );
}

export default function ResetPassword({ email, resetToken, onBack, onDone }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState({ text: "", ok: false });
  const [error, setError] = useState(false);
  const [saving, setSaving] = useState(false);

  const say = (text, ok = false) => setMessage({ text, ok });

  const canSubmit =
    password.length >= MIN_PASSWORD && confirm.length > 0 && !saving;

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;

    if (password.length < MIN_PASSWORD) {
      setError(true);
      return say(`Password must be at least ${MIN_PASSWORD} characters`);
    }
    if (password !== confirm) {
      setError(true);
      return say("Passwords do not match");
    }

    setSaving(true);
    setError(false);
    say("Saving…", true);

    try {
      const res = await fetch(`${API}/api/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, resetToken, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not reset password");

      say("Password updated! Taking you to sign in…", true);
      setTimeout(() => onDone?.(), 900);
    } catch (err) {
      setError(true);
      say(err.message);
      setSaving(false);
    }
  }

  return (
    <main className="vf-shell" style={{ backgroundImage: `url(${christmasBackground})` }}>
      <section className="vf-card" aria-label="Reset password">
        <div className="vf-eyebrow">
          <span className="vf-line" />
          Season&apos;s greetings
          <span className="vf-line" />
        </div>

        <div className="vf-icon">
          <LockIcon />
        </div>

        <p className="vf-script">Almost there</p>
        <h1>Set a new password</h1>
        <p className="vf-sub">
          Choose a new password for
          <b>{email || "your account"}</b>
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <label className="vf-label" htmlFor="rs-password">
            New password
          </label>
          <div className={"rs-field" + (error ? " error" : "")}>
            <input
              id="rs-password"
              type={show ? "text" : "password"}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(false);
                say("");
              }}
              autoFocus
            />
            <button
              type="button"
              className="rs-eye"
              onClick={() => setShow((s) => !s)}
              aria-label={show ? "Hide password" : "Show password"}
            >
              <EyeIcon off={show} />
            </button>
          </div>

          <label className="vf-label rs-gap" htmlFor="rs-confirm">
            Confirm password
          </label>
          <div className={"rs-field" + (error ? " error" : "")}>
            <input
              id="rs-confirm"
              type={show ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Type it again"
              value={confirm}
              onChange={(e) => {
                setConfirm(e.target.value);
                setError(false);
                say("");
              }}
            />
          </div>

          <p
            className={"vf-hint" + (message.text ? (message.ok ? " ok" : " bad") : "")}
            role="status"
            aria-live="polite"
          >
            {message.text || `Use at least ${MIN_PASSWORD} characters`}
          </p>

          <button className="vf-submit" type="submit" disabled={!canSubmit}>
            <span>{saving ? "Saving..." : "Reset password"}</span>
            <span aria-hidden="true">→</span>
          </button>
        </form>

        <div className="vf-divider">
          <span />
          <button type="button" onClick={onBack}>
            <b aria-hidden="true">←</b> Back to sign in
          </button>
          <span />
        </div>
      </section>

      <p className="vf-footer">Made with holiday cheer</p>
    </main>
  );
}