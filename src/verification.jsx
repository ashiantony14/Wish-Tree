import { useEffect, useRef, useState } from "react";
import "./verification.css";
import christmasBackground from "./assets/login.jpg"; // same background as login.jsx

const API = "http://localhost:5000"; // your Express backend
const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3.5 6.75A2.25 2.25 0 0 1 5.75 4.5h12.5a2.25 2.25 0 0 1 2.25 2.25v10.5a2.25 2.25 0 0 1-2.25 2.25H5.75a2.25 2.25 0 0 1-2.25-2.25V6.75Z" />
      <path d="m4.25 6 7.75 6 7.75-6" />
    </svg>
  );
}

export default function Verification({ email, purpose, onBack, onSuccess }) {
  const [digits, setDigits] = useState(Array(OTP_LENGTH).fill(""));
  const [message, setMessage] = useState({ text: "", ok: false });
  const [error, setError] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_SECONDS);
  const inputs = useRef([]);

  useEffect(() => {
    inputs.current[0]?.focus();
  }, []);

  // resend cooldown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const code = digits.join("");
  const say = (text, ok = false) => setMessage({ text, ok });

  async function verify(otp) {
    if (verifying) return;
    setVerifying(true);
    say("Checking…", true);
    try {
      const res = await fetch(`${API}/api/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, purpose }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Invalid code");

      say(
        purpose === "reset"
          ? "Verified! Set your new password…"
          : "Verified! Signing you in…",
        true
      );
      // pass the FULL response: for reset it contains resetToken
      setTimeout(() => onSuccess(data), 600);
    } catch (err) {
      setError(true);
      say(err.message);
      setDigits(Array(OTP_LENGTH).fill(""));
      inputs.current[0]?.focus();
    } finally {
      setVerifying(false);
    }
  }

  function handleChange(i, value) {
    const d = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[i] = d;
    setDigits(next);
    setError(false);
    say("");
    if (d && i < OTP_LENGTH - 1) inputs.current[i + 1]?.focus();
    if (next.every(Boolean)) verify(next.join(""));
  }

  function handleKeyDown(i, e) {
    if (e.key === "Backspace" && !digits[i] && i > 0) inputs.current[i - 1]?.focus();
    if (e.key === "ArrowLeft" && i > 0) inputs.current[i - 1]?.focus();
    if (e.key === "ArrowRight" && i < OTP_LENGTH - 1) inputs.current[i + 1]?.focus();
  }

  function handlePaste(e) {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = Array(OTP_LENGTH).fill("");
    pasted.split("").forEach((d, k) => (next[k] = d));
    setDigits(next);
    inputs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
    if (pasted.length === OTP_LENGTH) verify(pasted);
  }

  async function resend() {
    setCooldown(RESEND_SECONDS);
    try {
      const res = await fetch(`${API}/api/auth/resend-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, purpose }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not resend");
      say("A new code is on its way.", true);
    } catch (err) {
      say(err.message);
    }
  }

  return (
    <main className="vf-shell" style={{ backgroundImage: `url(${christmasBackground})` }}>
      <section className="vf-card" aria-label="Email verification">
        <div className="vf-eyebrow">
          <span className="vf-line" />
          Season&apos;s greetings
          <span className="vf-line" />
        </div>

        <div className="vf-icon">
          <MailIcon />
        </div>

        <p className="vf-script">One more little step</p>
        <h1>Check your inbox</h1>
        <p className="vf-sub">
          We sent a 6-digit verification code to
          <b>{email || "your email"}</b>
        </p>

        <label className="vf-label" htmlFor="otp-0">
          Verification code
        </label>
        <div className={"vf-otp" + (error ? " error" : "")}>
          {digits.map((d, i) => (
            <input
              key={i}
              id={`otp-${i}`}
              ref={(el) => (inputs.current[i] = el)}
              value={d}
              inputMode="numeric"
              autoComplete={i === 0 ? "one-time-code" : "off"}
              maxLength={1}
              aria-label={`Digit ${i + 1}`}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onPaste={handlePaste}
            />
          ))}
        </div>

        <p className={"vf-hint" + (message.text ? (message.ok ? " ok" : " bad") : "")} role="status" aria-live="polite">
          {message.text || "The code will expire in 5 minutes"}
        </p>

        <button
          className="vf-submit"
          type="button"
          disabled={code.length !== OTP_LENGTH || verifying}
          onClick={() => verify(code)}
        >
          <span>{verifying ? "Verifying..." : "Verify code"}</span>
          <span aria-hidden="true">→</span>
        </button>

        <p className="vf-resend">
          Didn&apos;t receive the code?{" "}
          <button type="button" disabled={cooldown > 0} onClick={resend}>
            Resend code
          </button>
          {cooldown > 0 && <span className="vf-timer"> ({cooldown}s)</span>}
        </p>

        <div className="vf-divider">
          <span />
          <button type="button" onClick={onBack}>
            <b aria-hidden="true">←</b> {purpose === "signup" ? "Back to sign up" : "Back to sign in"}
          </button>
          <span />
        </div>
      </section>

      <p className="vf-footer">Made with holiday cheer</p>
    </main>
  );
}