import { useState } from "react";
import Home from "./home";
import Element from "./element";
import Login from "./login";
import Signup from "./signup";
import ForgotPassword from "./forgot";
import Verification from "./verification";
import ResetPassword from "./reset"; // use your actual file name
import SiteFooter from "./footer";

function App() {
  const [page, setPage] = useState("home");
  // pending = { email, purpose } where purpose is "signup" | "reset"
  const [pending, setPending] = useState(null);
  const [resetToken, setResetToken] = useState(null);
  const [showForgot, setShowForgot] = useState(false);
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem("user") || "null")
  );

  const goVerify = (email, purpose) => {
    setPending({ email, purpose });
    setResetToken(null);
    setShowForgot(false);
    setPage("verification");
  };

  // Called by Login after a successful password check (no OTP)
  const handleLoggedIn = (data) => {
    const info = {
      name: data?.name || data?.user?.name || data?.email || "User",
      email: data?.email || data?.user?.email,
    };
    setUser(info);
    localStorage.setItem("user", JSON.stringify(info));
    setPage("home");
  };

  // Called by Verification after the OTP is confirmed
  const handleVerified = (data) => {
    console.log("verified data:", data, "purpose:", pending?.purpose);

    if (pending?.purpose === "signup") {
      // email verified, now sign in
      setPending(null);
      setPage("login");
    } else if (pending?.purpose === "reset") {
      if (!data?.resetToken) {
        console.error("No resetToken in response", data);
        return;
      }
      setResetToken(data.resetToken);
      setPage("reset");
    }
  };

  const handleVerifyBack = () => {
    if (pending?.purpose === "signup") {
      setPage("signup");
    } else {
      setPage("login");
      setShowForgot(true);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("user");
  };

  if (page === "signup") {
    return (
      <Signup
        onBack={() => setPage("home")}
        onSignIn={() => setPage("login")}
        onRegistered={(email) => goVerify(email, "signup")}
      />
    );
  }

  if (page === "login") {
    return (
      <>
        <Login
          onBack={() => setPage("home")}
          onLoggedIn={handleLoggedIn}
          onSignUp={() => setPage("signup")}
          onForgot={() => setShowForgot(true)}
        />
        {showForgot && (
          <ForgotPassword
            onClose={() => setShowForgot(false)}
            onSent={(email) => goVerify(email, "reset")}
          />
        )}
      </>
    );
  }

  if (page === "verification" && pending) {
    return (
      <Verification
        email={pending.email}
        purpose={pending.purpose}
        onBack={handleVerifyBack}
        onSuccess={handleVerified}
      />
    );
  }

  if (page === "reset" && pending && resetToken) {
    return (
      <ResetPassword
        email={pending.email}
        resetToken={resetToken}
        onBack={() => setPage("login")}
        onDone={() => {
          setPending(null);
          setResetToken(null);
          setPage("login");
        }}
      />
    );
  }

  return (
    <>
      <Home
        user={user}
        onLoginClick={() => setPage("login")}
        onLogout={handleLogout}
      />
      <Element user={user} onLoginClick={() => setPage("login")} />
      <SiteFooter />
    </>
  );
}

export default App;