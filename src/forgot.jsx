import { useEffect, useState } from "react";
import "./forgot.css";
import christmasBackground from "./assets/login.jpg";

const API = "http://localhost:5000"; // your Express backend

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3.5 6.75A2.25 2.25 0 0 1 5.75 4.5h12.5a2.25 2.25 0 0 1 2.25 2.25v10.5a2.25 2.25 0 0 1-2.25 2.25H5.75a2.25 2.25 0 0 1-2.25-2.25V6.75Z" />
      <path d="m4.25 6 7.75 6 7.75-6" />
    </svg>
  );
}

export default function ForgotPassword({ onClose, onSent }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // close with the Escape key
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const cleanEmail = email.trim().toLowerCase();

    try {
      const res = await fetch(`${API}/api/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Something went wrong");
        return;
      }

      // OTP sent: close this popup and open the verification page
      onSent?.(cleanEmail);
    } catch (err) {
      setError(`Cannot reach the server (${err.message}). Is it running on ${API}?`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="vf-shell" style={{ backgroundImage: `url(${christmasBackground})` }}>
      <div
        className="fg-overlay"
        onClick={(e) => e.target === e.currentTarget && onClose?.()}
      >
        <section
          className="fg-card"
          role="dialog"
          aria-modal="true"
          aria-labelledby="fg-title"
        >
          <div className="fg-eyebrow">
            <span className="fg-line" />
            Season&apos;s greetings
            <span className="fg-line" />
          </div>

          <header>
            <p className="fg-script">A little holiday help</p>
            <h2 id="fg-title">Forgot your password?</h2>
            <p className="fg-subtitle">
              Enter your email and we&apos;ll send you an OTP to reset it.
            </p>
          </header>

          <form onSubmit={handleSubmit}>
            <label className="fg-label" htmlFor="fg-email">
              Email address
            </label>
            <div className="fg-input-wrap">
              <span className="fg-icon">
                <MailIcon />
              </span>
              <input
                id="fg-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoFocus
                required
              />
            </div>

            {error && (
              <p className="fg-msg fg-error" role="alert">
                {error}
              </p>
            )}

            <button className="fg-submit" type="submit" disabled={loading}>
              <span>{loading ? "Sending..." : "Send OTP"}</span>
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <button type="button" className="fg-back" onClick={onClose}>
            <span aria-hidden="true">‹</span> Back to sign in
          </button>

          <div className="fg-divider">
            <span />
            <b>✦</b>
            <span />
          </div>
        </section>
      </div>
    </main>
  );
}