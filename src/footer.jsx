import { useState } from "react";
import "./footer.css";

function StarIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m12 2 1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9L12 2Z" fill="currentColor" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="17.5" cy="6.7" r="1" fill="currentColor" />
    </svg>
  );
}

function PinterestIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M9.4 20.4c.8-2.5 1-3.1 1.5-5.2-.8-1.4.1-4.2 1.7-4.2 1.2 0 1.6.9 1.6 1.9 0 1.2-.7 3-1.1 4.7-.3 1.4.7 2.5 2.1 2.5 2.5 0 4.2-3.2 4.2-7 0-2.9-2.4-5.7-6.7-5.7-4.8 0-7.7 3.6-7.7 7.5 0 1.4.4 3 1.3 3.8.4.3.4.2.7-.9l.3-1.1c.1-.4 0-.6-.2-.9-.4-.5-.7-1.6-.7-2.6 0-2.2 1.7-4.9 5.6-4.9 3 0 5.2 2.1 5.2 5.1 0 3.4-1.7 6-4.1 6-.8 0-1.5-.7-1.3-1.6"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M14.2 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.3H8.4V13h2.7v8h3.1Z"
        fill="currentColor"
      />
    </svg>
  );
}

const SHOP_LINKS = ["Holiday collection", "Gift cards", "Our story", "Journal"];
const HELP_LINKS = ["Shipping & returns", "Gift guide", "Contact us", "FAQ"];
const SOCIALS = [
  { label: "Instagram", Icon: InstagramIcon },
  { label: "Pinterest", Icon: PinterestIcon },
  { label: "Facebook", Icon: FacebookIcon },
];

export default function SiteFooter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
  }

  return (
    <footer className="sf">
      {/* falling snow */}
      <div className="sf-snow" aria-hidden="true">
        {Array.from({ length: 18 }).map((_, i) => (
          <span
            key={i}
            className="sf-flake"
            style={{
              "--left": `${(i * 37) % 100}%`,
              "--delay": `${(i % 6) * -1.2}s`,
              "--duration": `${8 + (i % 5) * 1.3}s`,
              "--size": `${2 + (i % 3)}px`,
            }}
          />
        ))}
      </div>

      <div className="sf-topline" />

      <div className="sf-inner">
        <div className="sf-grid">
          {/* brand */}
          <div className="sf-brand">
            <a href="#" className="sf-logo" aria-label="Evergreen home">
              <span className="sf-logo-mark">
                <svg viewBox="0 0 40 40" width="28" height="28" fill="none" aria-hidden="true">
                  <path d="M20 5 11 18h5L9 28h22l-7-10h5L20 5Z" fill="currentColor" />
                  <path d="M20 25v10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              </span>
              <span>
                <span className="sf-logo-name">EVERGREEN</span>
                <span className="sf-logo-tag">Merry &amp; bright</span>
              </span>
            </a>

            <p className="sf-desc">
              Thoughtful gifts and festive treasures, wrapped with care for your most magical season.
            </p>

            <div className="sf-socials">
              {SOCIALS.map(({ label, Icon }) => (
                <a key={label} href="#" aria-label={label} className="sf-social">
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          {/* links */}
          <nav aria-label="Discover">
            <h2 className="sf-heading">Discover</h2>
            <ul className="sf-list">
              {SHOP_LINKS.map((link) => (
                <li key={link}>
                  <a href="#">{link}</a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Care">
            <h2 className="sf-heading">Care</h2>
            <ul className="sf-list">
              {HELP_LINKS.map((link) => (
                <li key={link}>
                  <a href="#">{link}</a>
                </li>
              ))}
            </ul>
          </nav>

          {/* newsletter */}
          <div className="sf-news">
            <div className="sf-news-head">
              <span className="sf-news-star">
                <StarIcon />
              </span>
              <div>
                <h2 className="sf-news-title">A little Christmas magic</h2>
                <p className="sf-news-text">
                  Join our list for gift ideas, winter stories, and a special welcome treat.
                </p>
              </div>
            </div>

            {subscribed ? (
              <div className="sf-thanks">You&apos;re on the nice list. Welcome!</div>
            ) : (
              <form onSubmit={handleSubmit} className="sf-form">
                <label htmlFor="footer-email" className="sf-sr">
                  Email address
                </label>
                <input
                  id="footer-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                />
                <button type="submit">Join us</button>
              </form>
            )}
          </div>
        </div>

        <div className="sf-bottom">
          <p>© 2026 Evergreen &amp; Co. Made with warmth.</p>
          <div className="sf-legal">
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
            <a href="#">Accessibility</a>
          </div>
        </div>
      </div>

      {/* zig-zag tree line */}
      <div className="sf-wave" aria-hidden="true">
        <svg viewBox="0 0 1200 48" preserveAspectRatio="none" fill="currentColor">
          <path d="M0 48V35l42-20 20 13 34-21 28 17 52-22 42 25 38-18 38 22 48-26 53 24 44-16 36 15 62-27 56 25 41-19 50 25 48-21 52 19 51-29 52 26 40-17 43 18 53-24 43 22 58-28 65 31v13H0Z" />
        </svg>
      </div>
    </footer>
  );
}
