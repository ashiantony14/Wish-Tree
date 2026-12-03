// Placeholder SVG ornaments. Swap for <img src="/ornaments/xyz.png" /> when you have real art.

export function Bauble({ color = "#b3121f", size = 64 }) {
  const id = `g${color.replace("#", "")}`;
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 64 70">
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#fff" stopOpacity=".85" />
          <stop offset=".18" stopColor={color} />
          <stop offset="1" stopColor="#1a0306" />
        </radialGradient>
      </defs>
      <rect x="26" y="2" width="12" height="9" rx="2" fill="#d9b765" />
      <circle cx="32" cy="40" r="28" fill={`url(#${id})`} />
    </svg>
  );
}

export function Teardrop({ size = 80 }) {
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 64 80">
      <defs>
        <linearGradient id="td" x1="0" x2="1">
          <stop offset="0" stopColor="#7a0c14" />
          <stop offset=".4" stopColor="#e0303c" />
          <stop offset="1" stopColor="#5b070d" />
        </linearGradient>
      </defs>
      <rect x="27" y="0" width="10" height="8" fill="#d9b765" />
      <path d="M32 8 C58 28 62 52 32 76 C2 52 6 28 32 8Z" fill="url(#td)" />
      <path d="M20 30 C22 24 26 20 30 18" stroke="#fff" strokeOpacity=".6" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Striped({ size = 90 }) {
  return (
    <svg width={size} height={size * 1.4} viewBox="0 0 64 90">
      <defs>
        <clipPath id="st">
          <path d="M32 18 C62 30 62 56 32 84 C2 56 2 30 32 18Z" />
        </clipPath>
      </defs>
      <rect x="28" y="0" width="8" height="18" fill="#d9b765" />
      <g clipPath="url(#st)">
        <rect width="64" height="90" fill="#f5e9d6" />
        {[6, 22, 38, 54].map((x) => (
          <rect key={x} x={x - 4} y="0" width="9" height="90" fill="#c0202c" />
        ))}
      </g>
      <path d="M32 18 C62 30 62 56 32 84 C2 56 2 30 32 18Z" fill="none" stroke="#d9b765" strokeWidth="2" />
    </svg>
  );
}

export function DayBall({ day = 22, size = 84, onClick }) {
  return (
    <button className="dayball" style={{ width: size, height: size }} onClick={onClick} aria-label={`Open day ${day} ball`}>
      <span>{day}</span>
    </button>
  );
}

export function Emoji({ children, size = 64 }) {
  return <span style={{ fontSize: size, lineHeight: 1, filter: "drop-shadow(0 6px 6px rgba(0,0,0,.5))" }}>{children}</span>;
}