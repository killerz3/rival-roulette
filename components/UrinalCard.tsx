"use client";

import { useEffect, useState } from "react";

/**
 * Call-out for Urinal (https://urinal.kz3.dev), the daily game by the same maker.
 * It asks one of the game's own questions. The number you tap opens the game with that pick already made.
 */

const GAME = "https://urinal.kz3.dev";

type Look = { wall: string; floor: string; grout: string; porcelain: string; ink: string; men: [string, string] };
type Question = {
  /** The question's number in the game. The row and the wording have to match it. */
  q: number;
  /** Left to right: "." is free, "r" is a man */
  row: string;
  say: string;
  tags?: Record<number, string>;
  look: Look;
};

const OFFICE: Look = { wall: "#1F4D43", floor: "#A8C4B5", grout: "#86A395", porcelain: "#F2F5F1", ink: "#0F1F1B", men: ["#263A5E", "#4A3247"] };
const WEDDING: Look = { wall: "#2F6F73", floor: "#E6BFC0", grout: "#C99C9F", porcelain: "#FBF7F8", ink: "#1C1A24", men: ["#2B2D42", "#5C2742"] };
const REST_STOP: Look = { wall: "#0F4C81", floor: "#C98873", grout: "#A5644F", porcelain: "#EFF3F5", ink: "#0A1B2B", men: ["#10283F", "#46201F"] };

// One a day, in this order.
const QUESTIONS: Question[] = [
  { q: 1, row: "r...r", say: "Your boss is at one end. A stranger is at the other.", tags: { 0: "Your boss" }, look: OFFICE },
  { q: 23, row: "...r.", say: "He circled the lot for twenty minutes. You did not.", tags: { 3: "You took his parking spot" }, look: REST_STOP },
  { q: 6, row: ".r..r.", say: "That is your ex’s new husband.", tags: { 4: "Your ex’s new husband" }, look: OFFICE },
  { q: 9, row: ".r.r..", say: "It is a wedding. They have both had some wine.", tags: { 1: "The groom", 3: "The bride’s father" }, look: WEDDING },
  { q: 13, row: "..r.r", say: "Your boss. And his boss.", tags: { 2: "Your boss’s boss", 4: "Your boss" }, look: OFFICE },
];

function Urinal({ look }: { look: Look }) {
  return (
    <g stroke={look.ink} strokeWidth="2.5">
      <circle cx="43" cy="5" r="4.5" fill="#9AA39F" />
      <path d="M24 8 h38 v24 a19 19 0 0 1 -38 0 z" fill={look.porcelain} />
      <path d="M31 15 h24 v16 a12 12 0 0 1 -24 0 z" fill="#C9D1CD" strokeWidth="0" />
      <circle cx="43" cy="35" r="2.6" fill="none" strokeWidth="1.6" />
    </g>
  );
}

/** From above, facing the wall. `turn` is where the head points. */
function Man({ look, tint, turn }: { look: Look; tint: string; turn: number }) {
  return (
    <g>
      <ellipse cx="46" cy="92" rx="36" ry="17" fill={look.ink} opacity="0.18" />
      <path d="M10 90 q3 -17 20 -18 h26 q17 1 20 18 q-2 13 -16 13 h-34 q-14 0 -16 -13 z" fill={tint} stroke={look.porcelain} strokeWidth="2.5" />
      <g style={{ transform: `rotate(${turn}deg)`, transformOrigin: "43px 88px", transition: "transform 260ms cubic-bezier(.3,1.4,.5,1)" }}>
        <path d="M39 75 L43 67 L47 75 z" fill={tint} stroke={look.porcelain} strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="43" cy="88" r="14" fill={tint} stroke={look.porcelain} strokeWidth="2.5" />
        <path d="M34 92 a10 10 0 0 0 18 0" fill="none" stroke={look.porcelain} strokeWidth="2" opacity="0.7" />
      </g>
    </g>
  );
}

function Free({ look, n, hot }: { look: Look; n: number; hot: boolean }) {
  return (
    <g>
      {hot && <rect x="3" y="0" width="80" height="138" fill={look.ink} opacity="0.16" />}
      <g fill={look.ink} opacity={hot ? 0.9 : 0.6}>
        <ellipse cx="34" cy="58" rx="4.6" ry="7.5" transform="rotate(-6 34 58)" />
        <ellipse cx="52" cy="58" rx="4.6" ry="7.5" transform="rotate(6 52 58)" />
        <circle cx="34.5" cy="70.5" r="3.6" />
        <circle cx="51.5" cy="70.5" r="3.6" />
      </g>
      <circle cx="43" cy="101" r="19" fill={hot ? "#FFC400" : look.porcelain} stroke={look.ink} strokeWidth="2.5" />
      <text x="43" y="109" textAnchor="middle" fontSize="23" fontWeight="800" fill={look.ink}>{n}</text>
    </g>
  );
}

export function UrinalCard({ className = "" }: { className?: string }) {
  // The first question until the browser knows what day it is, so that the server and the browser agree.
  const [at, setAt] = useState(0);
  const [hot, setHot] = useState<number | null>(null);
  const [glance, setGlance] = useState<{ man: number; turn: number } | null>(null);

  useEffect(() => {
    const now = new Date();
    setAt(Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000) % QUESTIONS.length);
  }, []);

  const { q, row, say, tags = {}, look } = QUESTIONS[at];
  const spots = row.split("");

  // Now and then one of them looks around. That is the whole game.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const men = row.split("").flatMap((c, i) => (c === "r" ? [i] : []));
    let back = 0;
    const timer = window.setInterval(() => {
      const man = men[Math.floor(Math.random() * men.length)];
      const side = man === 0 ? 1 : man === row.length - 1 ? -1 : Math.random() < 0.5 ? -1 : 1;
      setGlance({ man, turn: side * 62 });
      back = window.setTimeout(() => setGlance(null), 1100);
    }, 3200);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(back);
    };
  }, [row]);

  const turn = (i: number) => (hot !== null ? (hot > i ? 62 : -62) : glance?.man === i ? glance.turn : 0);

  return (
    <aside
      aria-label="Urinal, a daily game"
      className={`w-full overflow-hidden rounded-xl text-left md:flex ${className}`}
      style={{ background: look.wall }}
    >
      {/* The extra room on the left is for the coffee button, which floats over this corner on laptops. */}
      <div className="flex flex-col justify-center p-6 md:w-[42%] md:p-8 lg:pl-[5.5rem] lg:pr-6 2xl:pl-10">
        <p className="text-sm font-semibold text-[#FFC400]">New game from the maker of this site</p>
        <h2 className="mt-2 text-3xl font-extrabold leading-tight text-white lg:text-4xl">In queue? <br />Pick a urinal.</h2>
        <p className="mt-3 text-lg leading-snug text-white/90">{say} Which one do you take?</p>
        <div className="mt-6 hidden md:block">
          <Play look={look} />
        </div>
      </div>

      <div className="md:flex md:w-[58%] md:flex-col md:justify-center md:py-8 md:pr-8">
        <div
          className="relative grid border-t-[10px] pb-12"
          style={{
            gridTemplateColumns: `repeat(${spots.length}, minmax(0, 1fr))`,
            borderColor: look.ink,
            backgroundColor: look.floor,
            backgroundImage: `linear-gradient(${look.grout} 1.5px, transparent 1.5px), linear-gradient(90deg, ${look.grout} 1.5px, transparent 1.5px)`,
            backgroundSize: "26px 26px",
          }}
        >
          {spots.map((c, i) => {
            if (c === ".")
              return (
                <a
                  key={`${q}-${i}`}
                  href={`${GAME}/pick?q=${q}&a=${i + 1}`}
                  target="_blank"
                  rel="noopener"
                  aria-label={`Take urinal number ${i + 1}. Opens the game`}
                  className="-mb-12 block pb-12 focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-[#FFC400]"
                  onPointerEnter={(e) => e.pointerType === "mouse" && setHot(i)}
                  onPointerLeave={() => setHot(null)}
                  onFocus={() => setHot(i)}
                  onBlur={() => setHot(null)}
                >
                  <svg viewBox="0 0 86 138" className="block w-full" aria-hidden="true">
                    <Urinal look={look} />
                    <Free look={look} n={i + 1} hot={hot === i} />
                  </svg>
                </a>
              );
            const edge = i === 0 ? "left-1" : i === spots.length - 1 ? "right-1" : "left-1/2 -translate-x-1/2";
            return (
              <div key={`${q}-${i}`} className="relative">
                <svg viewBox="0 0 86 138" className="block w-full" aria-hidden="true">
                  <Urinal look={look} />
                  <Man look={look} tint={look.men[row.slice(0, i).split("r").length % 2]} turn={turn(i)} />
                </svg>
                {tags[i] && (
                  <span
                    className={`pointer-events-none absolute top-[89%] z-10 w-max max-w-[8.5rem] border-2 px-2 py-0.5 text-center text-xs font-bold leading-tight sm:text-sm ${edge}`}
                    style={{ background: look.porcelain, borderColor: look.ink, color: look.ink }}
                  >
                    {tags[i]}
                  </span>
                )}
              </div>
            );
          })}
        </div>
        <p className="px-6 pt-3 text-center text-sm font-medium text-white/90 md:px-0">Tap a number. There is a correct answer.</p>
      </div>

      <div className="p-6 pt-4 md:hidden">
        <Play look={look} />
      </div>
    </aside>
  );
}

function Play({ look }: { look: Look }) {
  return (
    <>
      <a
        href={GAME}
        target="_blank"
        rel="noopener"
        className="block rounded-lg bg-[#FFC400] px-6 py-3 text-center text-lg font-bold transition-colors hover:bg-[#FFD54A] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-white md:inline-block"
        style={{ color: look.ink }}
      >
        Play Urinal
      </a>
      <p className="mt-3 text-center text-sm text-white/80 md:text-left">Free, one round a day, about a minute. No sign‑up.</p>
    </>
  );
}
