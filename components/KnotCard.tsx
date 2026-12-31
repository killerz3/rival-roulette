import Image from "next/image";

/**
 * Call-out for Knot or Not (https://games.kz3.dev/knot), a daily game by the same maker.
 * It shows one of the game's own ropes. The answer you tap opens the game with that answer given, and the sheep pull.
 */

const GAME = "https://games.kz3.dev/knot";
const INK = "#2E0A22";
const YELLOW = "#FFC21F";
const CREAM = "#FFF3D6";

// One per showing, in this order. `x` is the game's own link to the rope in the picture, so the two have to match.
const ROPES = [
  { x: "ACGBE", src: "/images/knot/2-6.webp" },
  { x: "AEGBG", src: "/images/knot/4-6.webp" },
  { x: "ABGBD", src: "/images/knot/1-6.webp" },
  { x: "ADFBm", src: "/images/knot/3-5.webp" },
];

const focus = "focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-white";

export function KnotCard({ day, className = "" }: { day: number; className?: string }) {
  const { x, src } = ROPES[Math.floor(day / 2) % ROPES.length];
  const link = (knot: boolean) => `${GAME}?x=${x}&a=${knot ? 1 : 0}`;

  return (
    <aside
      aria-label="Knot or Not, a daily game"
      className={`w-full overflow-hidden rounded-xl text-left md:flex ${className}`}
      style={{ background: INK }}
    >
      {/* The extra room on the left is for the coffee button, which floats over this corner on laptops. */}
      <div className="flex flex-col justify-center p-6 md:w-[42%] md:p-8 lg:pl-[5.5rem] lg:pr-6 2xl:pl-10">
        <p className="text-sm font-semibold" style={{ color: YELLOW }}>Another daily game from the maker of this site</p>
        <h2 className="mt-2 text-3xl font-extrabold leading-tight text-white lg:text-4xl">In queue? <br />Knot or not.</h2>
        <p className="mt-3 text-lg leading-snug text-white/90">Two sheep are about to pull this rope. Does it knot, or does it come free?</p>
        <div className="mt-6 hidden md:block">
          <Play />
        </div>
      </div>

      <div className="flex flex-col md:w-[58%]">
        <Image
          src={src}
          alt="A tangled yellow rope on a pink meadow, tied to a sheep at each end"
          width={1080}
          height={720}
          sizes="(min-width: 768px) 58vw, 100vw"
          className="block w-full flex-1 object-cover"
        />
        <div className="grid grid-cols-2 text-center text-3xl font-black tracking-wide lg:text-4xl">
          <a href={link(true)} target="_blank" rel="noopener" aria-label="Knot. Opens the game" className={`py-4 transition-opacity hover:opacity-85 ${focus}`} style={{ background: YELLOW, color: INK }}>
            KNOT
          </a>
          <a href={link(false)} target="_blank" rel="noopener" aria-label="Not a knot. Opens the game" className={`py-4 transition-opacity hover:opacity-85 ${focus}`} style={{ background: CREAM, color: INK }}>
            NOT
          </a>
        </div>
      </div>

      <div className="p-6 pt-5 md:hidden">
        <Play />
      </div>
    </aside>
  );
}

function Play() {
  return (
    <>
      <a
        href={GAME}
        target="_blank"
        rel="noopener"
        className="block rounded-lg px-6 py-3 text-center text-lg font-bold transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-white md:inline-block"
        style={{ background: YELLOW, color: INK }}
      >
        Play Knot or Not
      </a>
      <p className="mt-3 text-center text-sm text-white/80 md:text-left">Free, seven ropes a day. No sign‑up.</p>
    </>
  );
}
