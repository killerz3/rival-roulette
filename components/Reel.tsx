import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Character } from '@/lib/process-data';
import { roleMeta } from '@/lib/roles';

type ReelProps = {
  characters: Character[];
  selectedId?: string | null;
  spinning: boolean;
  /** Increments on every tick of the spin; each tick slides the strip one card to the left. */
  tick: number;
  /** How long the current tick lasts, in ms (the spin slows down as it goes). */
  tickMs: number;
  size?: 'lg' | 'md';
};

/** Horizontal slot-machine reel. Purely visual: what it lands on is decided by the caller. */
export function Reel({ characters, selectedId, spinning, tick, tickMs, size = 'lg' }: ReelProps) {
  const card = size === 'lg' ? 'h-[84px] w-[84px] sm:h-24 sm:w-24' : 'h-20 w-20';
  const step = size === 'lg' ? 96 : 92; // card + gap, roughly
  const fast = spinning && tickMs < 120;
  const landed = !spinning && selectedId;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-white/10 bg-ink-900 shadow-[inset_0_2px_20px_rgba(0,0,0,0.8),0_20px_50px_-25px_rgba(0,0,0,1)] ${size === 'lg' ? 'h-32 sm:h-36' : 'h-28'}`}
    >
      {/* Rails */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-2 bg-gradient-to-b from-white/[0.07] to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-2 bg-gradient-to-t from-black/50 to-transparent" />

      {/* Centre spotlight */}
      <div
        className={`pointer-events-none absolute inset-y-0 left-1/2 z-0 w-40 -translate-x-1/2 transition-opacity duration-500 ${landed ? 'opacity-100' : 'opacity-50'}`}
        style={{ background: 'radial-gradient(closest-side, rgba(255,197,61,0.28), transparent)' }}
      />

      <motion.div
        key={tick}
        className="relative z-10 flex h-full items-center justify-center gap-3"
        initial={spinning ? { x: step } : false}
        animate={{ x: 0 }}
        transition={{ duration: spinning ? tickMs / 1000 : 0.3, ease: spinning ? 'linear' : 'easeOut' }}
        style={{ filter: fast ? 'blur(1.5px)' : 'none' }}
      >
        <AnimatePresence initial={false}>
          {characters.map((character, index) => {
            const isSelected = !spinning && selectedId === character.id;
            const r = roleMeta(character.role);
            return (
              <motion.div
                key={`${tick}-${index}`}
                className={`relative ${card} flex-shrink-0 overflow-hidden rounded-xl border-2 bg-ink-800 ${
                  isSelected ? 'z-10 border-gold' : 'border-white/10'
                }`}
                style={isSelected ? { boxShadow: `0 0 0 3px rgba(5,6,12,0.9), 0 0 28px 4px ${r.hex}88, 0 0 60px 10px rgba(255,197,61,0.35)` } : undefined}
                initial={spinning ? false : { opacity: 0, scale: 0.85 }}
                animate={{ opacity: spinning || !selectedId || isSelected ? 1 : 0.45, scale: isSelected ? 1.14 : 1 }}
                exit={{ opacity: 0 }}
                transition={isSelected ? { type: 'spring', stiffness: 420, damping: 14 } : { duration: 0.25 }}
              >
                <img
                  src={character.thumb}
                  alt={character.name}
                  className="h-full w-full object-cover"
                  draggable={false}
                />
                <span className="absolute inset-x-0 bottom-0 h-1" style={{ background: r.hex }} />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {/* Landing burst */}
      <AnimatePresence>
        {landed && (
          <motion.div
            key={`burst-${selectedId}-${tick}`}
            className="pointer-events-none absolute left-1/2 top-1/2 z-20 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-2xl border-2 border-gold"
            initial={{ opacity: 0.9, scale: 1 }}
            animate={{ opacity: 0, scale: 1.9 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          />
        )}
      </AnimatePresence>

      {/* Fading edges */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-10 bg-gradient-to-r from-ink-900 to-transparent sm:w-20" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-10 bg-gradient-to-l from-ink-900 to-transparent sm:w-20" />

      {/* Pointer */}
      <div className="pointer-events-none absolute inset-y-0 left-1/2 z-30 -translate-x-1/2">
        <div className={`mx-auto h-full w-[2px] bg-gold/80 shadow-[0_0_10px_rgba(255,197,61,0.9)] transition-opacity duration-300 ${landed ? 'opacity-0' : spinning ? '' : 'animate-pointer-pulse'}`} />
      </div>
      <svg className="pointer-events-none absolute left-1/2 top-0 z-30 h-3 w-5 -translate-x-1/2" viewBox="0 0 20 12" aria-hidden="true">
        <path d="M0 0 H20 L10 12 Z" fill="#ffc53d" />
      </svg>
      <svg className="pointer-events-none absolute bottom-0 left-1/2 z-30 h-3 w-5 -translate-x-1/2" viewBox="0 0 20 12" aria-hidden="true">
        <path d="M0 12 H20 L10 0 Z" fill="#ffc53d" />
      </svg>
    </div>
  );
}

/** Delays for a spin of about `total` ms that starts fast and slows to a stop. */
export function spinSchedule(total: number): number[] {
  const delays: number[] = [];
  let t = 0;
  while (t < total) {
    const p = t / total;
    const d = Math.round(55 + 300 * Math.pow(p, 2.4));
    delays.push(d);
    t += d;
  }
  return delays;
}

/** Display set with `selected` in the middle slot (odd count, so it sits under the pointer). */
export function centredSet(pool: Character[], selected: Character, exclude: Set<string> = new Set()): Character[] {
  const others = pool.filter(c => c.id !== selected.id && !exclude.has(c.id)).sort(() => 0.5 - Math.random());
  const total = Math.min(9, others.length + 1);
  const total2 = total % 2 === 0 ? total - 1 : total; // keep it odd so the middle is exact
  const middle = Math.floor(total2 / 2);
  const set: Character[] = [];
  let k = 0;
  for (let i = 0; i < total2; i++) {
    if (i === middle) set.push(selected);
    else if (others.length) set.push(others[k++ % others.length]);
  }
  return set;
}

export function randomSet(pool: Character[]): Character[] {
  const shuffled = [...pool].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, Math.min(9, shuffled.length));
}

export function buzz(ms: number | number[]) {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(ms);
  } catch {
    /* not supported */
  }
}
