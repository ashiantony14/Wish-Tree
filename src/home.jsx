import { useEffect, useRef, useState } from "react";
import homeImg from "./assets/home.png";
import "./home.css";
import avatarImg from "./assets/143151.jpg";

// The image is 1600 x 1200. Positions below are centre points (cx, cy) and sizes in image pixels.
const box = (cx, cy, w, h) => ({
  left: `${(cx - w / 2) / 16}%`,
  top: `${(cy - h / 2) / 12}%`,
  width: `${w / 16}%`,
  height: `${h / 12}%`,
});

// Teardrop toys (the goal). "extra" ones are drawn on top of the tree as SVG.
const TEARDROPS = [
  { id: "t1", cx: 1260, cy: 308, w: 90, h: 100 },
  { id: "t2", cx: 222, cy: 748, w: 90, h: 100 },
  { id: "t3", cx: 800, cy: 305, w: 64, h: 110, extra: true },
  { id: "t4", cx: 1335, cy: 650, w: 64, h: 110, extra: true },
  { id: "t5", cx: 470, cy: 705, w: 64, h: 110, extra: true },
];
const TOTAL = TEARDROPS.length;

// Other toys: clicking these is a wrong guess
const DECOYS = [
  { id: "d1", cx: 462, cy: 432, w: 70, h: 80 },
  { id: "d2", cx: 299, cy: 568, w: 64, h: 70 },
  { id: "d3", cx: 1048, cy: 440, w: 70, h: 80 },
  { id: "d4", cx: 1133, cy: 795, w: 70, h: 90 },
  { id: "d5", cx: 522, cy: 940, w: 80, h: 60 },
  { id: "d6", cx: 640, cy: 458, w: 90, h: 150 },
  { id: "d7", cx: 1160, cy: 400, w: 140, h: 100 },
  { id: "d8", cx: 1363, cy: 490, w: 60, h: 140 },
  { id: "d9", cx: 950, cy: 890, w: 130, h: 150 },
  { id: "d10", cx: 190, cy: 505, w: 60, h: 80 },
  { id: "d11", cx: 398, cy: 812, w: 70, h: 90 },
  { id: "d12", cx: 337, cy: 770, w: 90, h: 90 },
  { id: "d13", cx: 1190, cy: 520, w: 60, h: 80 },
  { id: "d14", cx: 457, cy: 285, w: 70, h: 60 },
  { id: "d15", cx: 610, cy: 258, w: 70, h: 60 },
  { id: "d16", cx: 1045, cy: 640, w: 60, h: 70 },
];

function Drop({ uid }) {
  return (
    <svg viewBox="0 0 64 110" className="drop" aria-hidden="true">
      <defs>
        <linearGradient id={`g${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor="#7a0c14" />
          <stop offset=".4" stopColor="#e0303c" />
          <stop offset="1" stopColor="#5b070d" />
        </linearGradient>
      </defs>
      <line x1="32" y1="0" x2="32" y2="30" stroke="#d9b765" strokeWidth="1.5" />
      <rect x="27" y="28" width="10" height="8" fill="#d9b765" />
      <path d="M32 36 C58 56 62 80 32 104 C2 80 6 56 32 36Z" fill={`url(#g${uid})`} />
      <path d="M20 58 C22 52 26 48 30 46" stroke="#fff" strokeOpacity=".6" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function DropIcon() {
  return (
    <svg width="14" height="18" viewBox="0 0 64 80" aria-hidden="true">
      <path d="M32 6 C58 26 62 52 32 76 C2 52 6 26 32 6Z" fill="#fff" />
    </svg>
  );
}
function Avatar({ size = 32 }) {
  return (
    <img
      className="avatar"
      src={avatarImg}
      alt="Ashi"
      width={size}
      height={size}
      style={{ width: size, height: size }}
    />
  );
}

function TopBar({ user, onLogin, onLogout }) {
  return (
    <div className="topbar">
      <div className="topbar-left">
        <span className="topbar-title">Wish tree for designers</span>
        <span className="topbar-by">by</span>
        <Avatar size={32} />
        <a className="author-link" href="#">Ashi</a>
      </div>

      <div className="topbar-actions">
        {user ? (
          <div className="user-chip">
            <span className="user-initial" aria-hidden="true">{user.name[0].toUpperCase()}</span>
            <span className="user-name">{user.name}</span>
            <button className="logout-btn" onClick={onLogout}>Log out</button>
          </div>
        ) : (
          <button className="user-btn" aria-label="Log in" title="Log in" onClick={onLogin}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
            </svg>
          </button>
        )}
        <button aria-label="Share">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="6" cy="12" r="2.5" />
            <circle cx="18" cy="5.5" r="2.5" />
            <circle cx="18" cy="18.5" r="2.5" />
            <path d="M8.2 10.8l7.6-4M8.2 13.2l7.6 4" />
          </svg>
        </button>
        <button aria-label="Open in new tab">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5" />
            <path d="M14 3h7v7M21 3l-10 10" />
          </svg>
        </button>
      </div>
    </div>
  );
}

function Hero() {
  return (
    <header className="hero">
      <p className="hero-meta">Honorable Mention - Nov 26, 2026</p>
      <h1 className="hero-title">Wish tree for designers</h1>
      <div className="hero-author">
        <Avatar size={40} />
        <a className="author-link big" href="#">Ashi</a>
      </div>
    </header>
  );

}
function LoginModal({ onClose, onSubmit }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    onSubmit({ email, name: email.split("@")[0] });
  };

  return (
    <div className="login-overlay" onClick={onClose}>
      <form className="login-card" onClick={(e) => e.stopPropagation()} onSubmit={submit} noValidate>
        <h2>Log in</h2>
        <p>Save your points and goal for 2027.</p>

        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(""); }}
            placeholder="you@example.com"
            autoFocus
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(""); }}
            placeholder="At least 6 characters"
          />
        </label>

        {error && <p className="login-error" role="alert">{error}</p>}

        <button type="submit" className="login-submit">Log in</button>
        <button type="button" className="login-cancel" onClick={onClose}>Cancel</button>
      </form>
    </div>
  );
}
function Footer() {
  return (
    <footer className="footer">
      <p>
        Step into a magical New Year adventure! Register, complete tasks, find hidden gifts in the tree,
        earn points, and exchange them for exclusive designer rewards &amp; fun bonuses! by Ashi
      </p>
    </footer>
  );
}
// Paste your 31 quotes here, in order. Quote 1 is for the 1st, quote 31 for the 31st.
const QUOTES = [
  "Let this December heal what the year couldn't.",
  "A little faith, a little courage, and a whole new beginning.",
  "Even the smallest star knows how to shine.",
  "May the magic I give others finally find its way back to me.",
  "Silent nights, loud dreams.",
  "Dear December, leave me stronger than you found me.",
  "I deserve the magic I've been wishing for.",
  "Some blessings arrive after the longest winters.",
  "This Christmas, I'm gifting myself another chance.",
  "May my dreams find their way home.",
  "Growing quietly, glowing differently.",
  "Not every miracle makes a sound.",
  "A heart full of hope and a mind full of plans.",
  "Let the old worries melt like winter snow.",
  "The best gift is becoming someone I love being.",
  "Even in the coldest seasons, I can bloom.",
  "My next chapter deserves a fearless author.",
  "May the coming year surprise me with my own strength.",
  "Behind every silent prayer lives a beautiful possibility.",
  "A little more faith, a little less fear.",
  "This season, I'll be my own reason to celebrate.",
  "Some dreams are worth waiting through every winter.",
  "I am worthy of every beautiful thing I'm working towards.",
  "Let my efforts become my answered prayers.",
  "New snow, new hopes, new versions of me.",
  "The universe hasn't seen the best of me yet.",
  "May I never shrink to fit into places I've outgrown.",
  "Christmas lights remind me that darkness never owns the whole sky.",
  "A new year is another chance to surprise myself.",
  "I'll carry the lessons, not the limitations.",
  "This time, the promise is to never stop believing in myself.",
];

// "daily"  = quote matches today's date
// "random" = a new random quote each time you play
const QUOTE_MODE = "random";

const randomIndex = () => Math.floor(Math.random() * QUOTES.length);
export default function Home({ user, onLoginClick, onLogout }) {
  const [found, setFound] = useState([]);
  const [points, setPoints] = useState(10);
  const [ballDone, setBallDone] = useState(false);
  const [goal, setGoal] = useState("");
  const [draft, setDraft] = useState("");
  const [modal, setModal] = useState(null); // ball | goal | gift | info | win
  const [toast, setToast] = useState(null);
  const [shake, setShake] = useState(null);
  const [floats, setFloats] = useState([]);
  const [hint, setHint] = useState(false);
  const [muted, setMuted] = useState(false);
  const [today, setToday] = useState(() => new Date());
  const [showLoginMsg, setShowLoginMsg] = useState(false);
  
  const [randomIdx, setRandomIdx] = useState(randomIndex);
  useEffect(() => {
    // check every minute so the ball changes at midnight
    const id = setInterval(() => {
      setToday((prev) => {
        const now = new Date();
        return now.toDateString() === prev.toDateString() ? prev : now;
      });
    }, 60 * 1000);
    return () => clearInterval(id);
  }, []);
  const guard = (e) => {
    if (user) return;               // logged in: let the game work
    e.stopPropagation();
    e.preventDefault();
    setShowLoginMsg(true);
  };

  const dayNum = today.getDate();
  const monthName = today.toLocaleString("en-US", { month: "long" });
  const monthShort = today.toLocaleString("en-US", { month: "short" });
  const quote =QUOTE_MODE === "random" ? QUOTES[randomIdx] : QUOTES[(dayNum - 1) % QUOTES.length];

  const audio = useRef(null);
  const toastTimer = useRef(null);

  const toysDone = found.length === TOTAL;
  const goalDone = goal !== "";
  const allDone = toysDone && ballDone && goalDone;

  useEffect(() => {
    if (!allDone) return;
    const t = setTimeout(() => setModal("win"), 700);
    return () => clearTimeout(t);
  }, [allDone]);

  const chime = (notes) => {
    if (muted) return;
    try {
      if (!audio.current) audio.current = new (window.AudioContext || window.webkitAudioContext)();
      const ctx = audio.current;
      notes.forEach((f, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        const t = ctx.currentTime + i * 0.09;
        o.type = "sine";
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        o.connect(g).connect(ctx.destination);
        o.start(t);
        o.stop(t + 0.4);
      });
    } catch {
      /* audio not available */
    }
  };

  const showToast = (msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2000);
  };

  const spawnFloat = (x, y, text) => {
    const id = Math.random();
    setFloats((f) => [...f, { id, x, y, text }]);
    setTimeout(() => setFloats((f) => f.filter((i) => i.id !== id)), 1100);
  };

  const clickTeardrop = (t) => {
    if (found.includes(t.id)) return;
    const next = [...found, t.id];
    setFound(next);
    setPoints((p) => p + 10);
    spawnFloat(t.cx, t.cy, "+10");
    chime([660, 880]);
    showToast(next.length === TOTAL ? "You found every teardrop!" : `Found one! ${TOTAL - next.length} to go.`);
  };

  const clickDecoy = (d) => {
    setShake(d.id);
    setTimeout(() => setShake(null), 400);
    chime([220]);
    showToast("Not this shape. Look for the teardrop.");
  };

  const openBall = () => setModal("ball");

  const collectBall = () => {
    setBallDone(true);
    setPoints((p) => p + 10);
    spawnFloat(540, 530, "+10");
    chime([523, 659, 784]);
    setModal(null);
  };

  const saveGoal = () => {
    if (!draft.trim()) return;
    if (!goalDone) {
      setPoints((p) => p + 10);
      chime([523, 659, 784]);
    }
    setGoal(draft.trim());
    setModal(null);
  };
  const openGoal = () => {
  setDraft(goal);
  setModal("goal");
  };
  const giveHint = () => {
    if (toysDone) return showToast("You already found every teardrop.");
    setHint(true);
    showToast("Look for toys shaped like the teardrop.");
    setTimeout(() => setHint(false), 2500);
  };

  const reset = () => {
    setFound([]);
    setPoints(10);
    setBallDone(false);
    setGoal("");
    setDraft("");
    setModal(null);
  };

  const Check = ({ on }) => <span className={`check ${on ? "on" : ""}`}>{on && "✓"}</span>;

  return (

    <main className="home">
       
  <TopBar user={user} onLogin={onLoginClick} onLogout={onLogout} />
  <Hero />

  
      <div className="stage" onClickCapture={guard}
            onMouseDownCapture={guard}
            onPointerDownCapture={guard}
            onTouchStartCapture={guard}>
        <img className="bg" src={homeImg} alt="Wish Tree" draggable="false" />

        {/* Wrong toys */}
        {DECOYS.map((d) => (
          <button
            key={d.id}
            className={`spot ${shake === d.id ? "shake" : ""}`}
            style={box(d.cx, d.cy, d.w, d.h)}
            aria-label="Toy"
            onClick={() => clickDecoy(d)}
          />
        ))}

        {/* Teardrop toys */}
        {TEARDROPS.map((t) => {
          const isFound = found.includes(t.id);
          return (
            <button
              key={t.id}
              className="spot"
              style={box(t.cx, t.cy, t.w, t.h)}
              aria-label="Toy"
              onClick={() => clickTeardrop(t)}
            >
              {t.extra && <Drop uid={t.id} />}
              {hint && !isFound && <i className="pulse" />}
              {isFound && (
                <>
                  <i className="ring" />
                  <b className="badge">✓</b>
                </>
              )}
            </button>
          );
        })}

        {/* Date ball: the cap hides the baked-in "22" and shows today's date */}
        <button
          className="spot"
          style={box(540, 530, 90, 90)}
          aria-label={`Open the ball for ${monthName} ${dayNum}`}
          onClick={openBall}
        >
        <span className="datecap">
          <b>{dayNum}</b>
          <small>{monthShort}</small>
        </span>
        {!ballDone && <i className="pulse slow" />}
      </button>

        {/* Points pill (covers the one in the image) */}
        <div className="pill" style={box(230.5, 467, 56, 30)}>
          {points} points
        </div>

        {/* Buttons that are part of the image */}
        <button className="spot" style={box(279, 467, 34, 34)} aria-label="Gifts" onClick={() => setModal("gift")} />
        <button
          className={`spot sound ${muted ? "muted" : ""}`}
          style={box(246, 891, 34, 34)}
          aria-label="Toggle sound"
          onClick={() => setMuted((m) => !m)}
        />
        <button className="spot" style={box(751, 892, 40, 40)} aria-label="Hint" onClick={giveHint} />
        <button className="spot" style={box(800, 892, 50, 50)} aria-label="Write your goal" onClick={() => setModal("goal")} />
        <button className="spot" style={box(849, 892, 40, 40)} aria-label="How to play" onClick={() => setModal("info")} />

        {/* Task card (covers the one in the image) */}
        <aside className="card" style={box(799.5, 735, 195, 230)}>
          <header>
            <svg width="26" height="22" viewBox="0 0 26 22" fill="#fff" aria-hidden="true">
              <path d="M2 0l7 4h8l7-4v14c0 5-5 8-11 8S2 19 2 14z" />
            </svg>
            <span>
              Wish Tree
              <br />
              by Ashi
            </span>
          </header>
          <ul>
            <li>
              <Check on={toysDone} />
              <div>
                <span>
                  Find all toys this shape: {found.length}/{TOTAL}
                </span>
                <DropIcon />
              </div>
            </li>
            <li>
              <Check on={ballDone} />
              <div>
                <span>Open the current day's ball</span>
              </div>
            </li>
            <li>
              <Check on={goalDone} />
              <button className="rowbtn" onClick={() => setModal("goal")}>
                Write down your goal for 2027
              </button>
            </li>
          </ul>
        </aside>

        {floats.map((f) => (
          <span key={f.id} className="float" style={{ left: `${f.x / 16}%`, top: `${f.y / 12}%` }}>
            {f.text}
          </span>
        ))}

        {toast && <p className="toast">{toast}</p>}

        {modal && (
          <div className="overlay" onClick={() => modal !== "win" && setModal(null)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              {modal === "ball" && (
                <>
                  <h2>{monthName} {dayNum}</h2>
                  <div className="secret">
                    <small>hey it's for you</small>
                    <q>{quote}</q>
                  </div>
                  {ballDone ? (
                    <button className="cta" onClick={() => setModal(null)}>Close</button>
                  ) : (
                    <>
                      <p>Collect today's surprise: +10 points.</p>
                      <button className="cta" onClick={collectBall}>Collect points</button>
                    </>
                  )}
                </>
              )}
              {modal === "goal" && (
                <>
                  <h2>Your goal for 2027</h2>
                  <textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Write it down…"
                    rows={4}
                  />
                  <button className="cta" onClick={saveGoal}>Save goal</button>
                </>
              )}
              {modal === "gift" && (
                <>
                  <h2>{points} points</h2>
                  <p>Find toys, open the day's ball and write your goal to finish Day 1.</p>
                  <button className="cta" onClick={() => setModal(null)}>Keep playing</button>
                </>
              )}
              {modal === "info" && (
                <>
                  <h2>How to play</h2>
                  <p>
                    
                         Click every toy shaped like the teardrop in the task card ({TOTAL} in total). Open the glass ball
                           showing today's date, then write your goal. The ornament button gives a hint.
                    
                  </p>
                  <button className="cta" onClick={() => setModal(null)}>Got it</button>
                </>
              )}
              {modal === "win" && (
                <>
                  <h2>Day 1 complete</h2>
                  <p>You finished every task and earned {points} points.</p>
                  {goal && <p className="goal">Your goal for 2027: {goal}</p>}
                  <button className="cta" onClick={reset}>Play again</button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
      <Footer/>
      {showLoginMsg && !user && (
        <div className="login-popup" role="alert">
          <p>Please log in to play</p>
          <button type="button" onClick={onLoginClick}>Log in →</button>
          <button
            type="button"
            className="login-popup-close"
            aria-label="Close"
            onClick={() => setShowLoginMsg(false)}
          >
            ✕
          </button>
        </div>
      )}
    </main>
  );
}