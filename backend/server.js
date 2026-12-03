
// Loads .env if dotenv is installed (npm i dotenv)
try {
  require("dotenv").config();
} catch (e) {
  /* dotenv not installed, using real environment variables */
}

const express = require("express");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { Resend } = require("resend");
const nodemailer = require("nodemailer");


const app = express();

app.use(express.json());

/* ---------- CORS ---------- */

const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173"
]
  .filter(Boolean)
  .map(o => o.replace(/\/$/, ""));

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      callback(new Error("CORS blocked: " + origin));
    }
  })
);

/* ---------- SERVER ---------- */

const PORT = process.env.PORT || 5000;

/* ---------- EMAIL CONFIGURATION ---------- */

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const smtp =
  process.env.SMTP_USER && process.env.SMTP_PASS
    ? nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        }
      })
    : null;

async function sendMail({ to, subject, html }) {
  if (smtp) {
    await smtp.sendMail({
      from: `"Season's Greetings" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html
    });
    return;
  }

  if (!resend) {
    throw new Error("No email provider configured");
  }

  const { error } = await resend.emails.send({
    from: process.env.EMAIL_FROM,
    to,
    subject,
    html
  });

  if (error) {
    throw new Error(error.message);
  }
}

/* ---------- DATABASE (users.json) ---------- */

const DB_FILE = path.join(__dirname, "users.json");

function loadUsers() {
  if (!fs.existsSync(DB_FILE)) {
    return [];
  }
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  } catch (e) {
    console.error("users.json is corrupted:", e.message);
    return [];
  }
}

function saveUsers(users) {
  fs.writeFileSync(DB_FILE, JSON.stringify(users, null, 2));
}

const findByEmail = (users, email) =>
  users.find(user => user.email === String(email).trim().toLowerCase());

/* ---------- HELPERS ---------- */

const hash = text =>
  crypto.createHash("sha256").update(text).digest("hex");

const MIN_PASSWORD = 8; // matches Signup.jsx
const OTP_TTL_MS = 5 * 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const OTP_RESEND_GAP_MS = 30 * 1000;
const RESET_TOKEN_TTL_MS = 10 * 60 * 1000;

function generateOtp() {
  return String(crypto.randomInt(100000, 1000000));
}

const normalizeEmail = value => String(value || "").trim().toLowerCase();

/* ---------- EMAIL OTP (signup + reset) ---------- */

async function sendOtp(users, user, purpose) {
  const otp = generateOtp();

  user.otp = {
    purpose, // "signup" | "reset"
    hash: hash(otp),
    expires: Date.now() + OTP_TTL_MS,
    attempts: 0,
    sentAt: Date.now()
  };
  saveUsers(users);

  const isSignup = purpose === "signup";

  await sendMail({
    to: user.email,
    subject: isSignup ? "Verify Your Account" : "Reset Your Password",
    html: `
      <div style="font-family:Arial;padding:20px">
        <h2>Hello ${user.name}!</h2>
        <p>${
          isSignup
            ? "Welcome! Use this OTP to verify your account."
            : "Use this OTP to reset your password."
        }</p>
        <h1 style="letter-spacing:8px">${otp}</h1>
        <p>This OTP expires in 5 minutes.</p>
        <p>If you didn't request this, ignore this email.</p>
      </div>
    `
  });
}

function clearOtp(users, user) {
  delete user.otp;
  saveUsers(users);
}

/* =====================================
   ROUTES
===================================== */

/* ---------- 1. REGISTER (sends signup OTP) ---------- */

app.post("/api/auth/register", async (req, res) => {
  try {
    const name = String(req.body.name || req.body.username || "").trim();
    const email = normalizeEmail(req.body.email);
    const password = req.body.password || "";

    if (
      name.length < 2 ||
      !/^\S+@\S+\.\S+$/.test(email) ||
      password.length < MIN_PASSWORD
    ) {
      return res.status(400).json({
        message: `Enter all details. Password must contain at least ${MIN_PASSWORD} characters.`
      });
    }

    const users = loadUsers();

    // username must be unique, because login accepts username or email
    const nameTaken = users.some(
      u => u.name.toLowerCase() === name.toLowerCase() && u.email !== email
    );
    if (nameTaken) {
      return res
        .status(409)
        .json({ message: "Username already taken. Choose another." });
    }

    let user = findByEmail(users, email);

    if (user && user.isVerified) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    if (user) {
      // registered earlier but never verified: update details, resend OTP
      user.name = name;
      user.password = passwordHash;
    } else {
      user = {
        id: crypto.randomUUID(),
        name,
        email,
        password: passwordHash,
        isVerified: false,
        createdAt: new Date().toISOString()
      };
      users.push(user);
    }

    saveUsers(users);
    await sendOtp(users, user, "signup");

    res.status(201).json({
      message: "OTP sent to your email",
      email: user.email
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not send signup OTP" });
  }
});

/* ---------- 2. LOGIN (username or email, no OTP) ---------- */

app.post("/api/auth/login", async (req, res) => {
  try {
    const identifier = String(req.body.identifier || req.body.email || "")
      .trim()
      .toLowerCase();
    const { password } = req.body;

    if (!identifier || !password) {
      return res
        .status(400)
        .json({ message: "Username/email and password required" });
    }

    const users = loadUsers();
    const user = users.find(
      u => u.email === identifier || u.name.toLowerCase() === identifier
    );

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res
        .status(401)
        .json({ message: "Invalid username/email or password" });
    }

    if (!user.isVerified) {
      return res.status(403).json({
        message: "Please verify your email first",
        needsVerification: true,
        email: user.email
      });
    }

    res.json({
      message: "Login successful",
      name: user.name,
      email: user.email,
      user: { name: user.name, email: user.email }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Login failed" });
  }
});

/* ---------- 3. FORGOT PASSWORD (sends reset OTP) ---------- */

app.post("/api/auth/forgot-password", async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: "Enter a valid email address." });
    }

    const users = loadUsers();
    const user = findByEmail(users, email);

    const generic = {
      message: "If the account exists, an OTP has been sent.",
      email
    };

    // unknown or unverified email: same response, nothing sent
    if (!user || !user.isVerified) {
      return res.json(generic);
    }

    // OTP was sent very recently: don't send another, just continue to verification
    if (
      user.otp?.purpose === "reset" &&
      Date.now() - user.otp.sentAt < OTP_RESEND_GAP_MS
    ) {
      return res.json(generic);
    }

    await sendOtp(users, user, "reset");
    res.json(generic);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not send reset OTP" });
  }
});

/* ---------- 4. VERIFY OTP (signup + reset) ---------- */

app.post("/api/auth/verify-otp", (req, res) => {
  const { otp, purpose } = req.body;
  const email = normalizeEmail(req.body.email);

  if (!["signup", "reset"].includes(purpose)) {
    return res.status(400).json({ message: "Invalid request" });
  }

  const users = loadUsers();
  const user = findByEmail(users, email);

  if (!user || !user.otp || user.otp.purpose !== purpose) {
    return res.status(400).json({ message: "Please request a new OTP" });
  }

  if (Date.now() > user.otp.expires) {
    clearOtp(users, user);
    return res
      .status(400)
      .json({ message: "OTP expired. Request a new OTP." });
  }

  if (hash(String(otp || "")) !== user.otp.hash) {
    user.otp.attempts += 1;

    if (user.otp.attempts >= OTP_MAX_ATTEMPTS) {
      clearOtp(users, user);
      return res.status(429).json({
        message: "Too many incorrect attempts. Request a new OTP."
      });
    }

    saveUsers(users);
    return res.status(400).json({ message: "Incorrect OTP" });
  }

  // OTP is correct
  if (purpose === "signup") {
    user.isVerified = true;
    clearOtp(users, user);

    return res.json({
      message: "Account verified successfully",
      user: { name: user.name, email: user.email }
    });
  }

  // purpose === "reset": issue a short-lived reset token
  const resetToken = crypto.randomBytes(32).toString("hex");
  user.resetTokenHash = hash(resetToken);
  user.resetTokenExpires = Date.now() + RESET_TOKEN_TTL_MS;
  clearOtp(users, user);

  res.json({ message: "OTP verified", resetToken });
});

/* ---------- 5. RESEND OTP (signup + reset) ---------- */

app.post("/api/auth/resend-otp", async (req, res) => {
  try {
    const { purpose } = req.body;
    const email = normalizeEmail(req.body.email);

    const users = loadUsers();
    const user = findByEmail(users, email);

    const generic = {
      message: "If the account is eligible, a new OTP will be sent."
    };

    const eligible =
      user &&
      ((purpose === "signup" && !user.isVerified) ||
        (purpose === "reset" && user.isVerified));

    if (!eligible) {
      return res.json(generic);
    }

    if (
      user.otp?.purpose === purpose &&
      Date.now() - user.otp.sentAt < OTP_RESEND_GAP_MS
    ) {
      return res.status(429).json({
        message: "Please wait 30 seconds before requesting another OTP."
      });
    }

    await sendOtp(users, user, purpose);
    res.json({ message: "New OTP sent" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not resend OTP" });
  }
});

/* ---------- 6. RESET PASSWORD ---------- */

app.post("/api/auth/reset-password", async (req, res) => {
  try {
    const { resetToken, password } = req.body;
    const email = normalizeEmail(req.body.email);

    if (!password || password.length < MIN_PASSWORD) {
      return res.status(400).json({
        message: `Password must be at least ${MIN_PASSWORD} characters.`
      });
    }

    const users = loadUsers();
    const user = findByEmail(users, email);

    if (
      !user ||
      !user.resetTokenHash ||
      Date.now() > user.resetTokenExpires ||
      hash(String(resetToken || "")) !== user.resetTokenHash
    ) {
      return res
        .status(400)
        .json({ message: "Reset session expired. Please start again." });
    }

    user.password = await bcrypt.hash(password, 10);
    delete user.resetTokenHash;
    delete user.resetTokenExpires;
    saveUsers(users);

    res.json({ message: "Password updated. You can sign in now." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not reset password" });
  }
});

/* ---------- SERVER START ---------- */

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});