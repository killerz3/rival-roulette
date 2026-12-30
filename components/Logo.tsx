// Shared by the client nav and the server footer, so it must not be a client module.

export const NAV_ITEMS: { href: string; label: string; short?: string }[] = [
  { href: "/", label: "Roulette" },
  { href: "/challenges", label: "Challenges" },
  { href: "/characters", label: "Characters", short: "Heroes" },
  { href: "/party", label: "Party" },
  { href: "/meta", label: "Meta" },
  { href: "/play", label: "Play" },
];

export function Logo({ className = "h-8 w-8" }: { className?: string }) {
  // An original mark: a split roulette disc with a pointer notch.
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="rr-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffd978" />
          <stop offset="1" stopColor="#f0a91a" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="21" r="16" fill="#121629" stroke="url(#rr-g)" strokeWidth="3" />
      <path d="M20 21 L20 5 A16 16 0 0 1 33.9 13 Z" fill="#ff3d55" />
      <path d="M20 21 L33.9 29 A16 16 0 0 1 6.1 29 Z" fill="#4ea8ff" opacity="0.9" />
      <path d="M20 21 L6.1 13 A16 16 0 0 1 20 5 Z" fill="#3ddc97" opacity="0.9" />
      <circle cx="20" cy="21" r="5" fill="url(#rr-g)" stroke="#05060c" strokeWidth="2" />
      <path d="M15 1 h10 l-5 7 z" fill="url(#rr-g)" stroke="#05060c" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}
