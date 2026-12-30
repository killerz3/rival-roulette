"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import type { QuizAbility, QuizHero } from "@/lib/process-data";
import { roleMeta } from "@/lib/roles";
import { Flame, Trophy, Share2, RotateCcw, Dices, Check, X } from "lucide-react";

const ROUNDS = 10;
const STORE = "rr.kitcheck.v1";

type Round = { ability: QuizAbility; answer: QuizHero; choices: QuizHero[] };
type Stats = { best: number; bestStreak: number; plays: number };

function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

function makeRounds(heroes: QuizHero[], abilities: QuizAbility[]): Round[] {
  const byId = new Map(heroes.map(h => [h.id, h]));
  const usedHeroes = new Set<string>();
  const rounds: Round[] = [];
  for (const ability of shuffle(abilities)) {
    if (rounds.length >= ROUNDS) break;
    const answer = byId.get(ability.heroId);
    if (!answer || usedHeroes.has(answer.id)) continue;
    usedHeroes.add(answer.id);
    // Two decoys from the same role (harder), one from anywhere
    const sameRole = shuffle(heroes.filter(h => h.role === answer.role && h.id !== answer.id)).slice(0, 2);
    const rest = shuffle(heroes.filter(h => h.id !== answer.id && !sameRole.some(s => s.id === h.id)));
    const decoys = [...sameRole, ...rest].slice(0, 3);
    rounds.push({ ability, answer, choices: shuffle([answer, ...decoys]) });
  }
  return rounds;
}

function readStats(): Stats {
  try {
    const s = JSON.parse(localStorage.getItem(STORE) || "{}");
    return { best: Number(s.best) || 0, bestStreak: Number(s.bestStreak) || 0, plays: Number(s.plays) || 0 };
  } catch {
    return { best: 0, bestStreak: 0, plays: 0 };
  }
}

function verdict(score: number) {
  if (score === 10) return "Flawless. You know every kit in the game.";
  if (score >= 8) return "Grandmaster read. Hardly anything gets past you.";
  if (score >= 6) return "Solid. You'd call most of these out mid-fight.";
  if (score >= 4) return "Not bad. A few more hours in the hero gallery?";
  return "Rough round. Spin a random hero and learn a new kit!";
}

export function KitCheck({ heroes, abilities }: { heroes: QuizHero[]; abilities: QuizAbility[] }) {
  const [rounds, setRounds] = useState<Round[] | null>(null);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [streak, setStreak] = useState(0);
  const [runBestStreak, setRunBestStreak] = useState(0);
  const [stats, setStats] = useState<Stats>({ best: 0, bestStreak: 0, plays: 0 });
  const [newBest, setNewBest] = useState(false);
  const [copied, setCopied] = useState(false);
  const advance = useRef<number | undefined>(undefined);

  const start = useCallback(() => {
    window.clearTimeout(advance.current);
    setRounds(makeRounds(heroes, abilities));
    setIndex(0);
    setPicked(null);
    setResults([]);
    setStreak(0);
    setRunBestStreak(0);
    setNewBest(false);
    setCopied(false);
  }, [heroes, abilities]);

  useEffect(() => {
    setStats(readStats());
    start();
    return () => window.clearTimeout(advance.current);
  }, [start]);

  const done = rounds !== null && index >= rounds.length;
  const round = rounds && !done ? rounds[index] : null;
  const score = results.filter(Boolean).length;

  // Warm the next icon so it appears instantly
  useEffect(() => {
    const next = rounds?.[index + 1];
    if (next) {
      const im = new Image();
      im.src = next.ability.icon;
    }
  }, [rounds, index]);

  const finish = useCallback((finalResults: boolean[], bestStreakThisRun: number) => {
    const finalScore = finalResults.filter(Boolean).length;
    const prev = readStats();
    const next: Stats = {
      best: Math.max(prev.best, finalScore),
      bestStreak: Math.max(prev.bestStreak, bestStreakThisRun),
      plays: prev.plays + 1,
    };
    setNewBest(finalScore > prev.best);
    try {
      localStorage.setItem(STORE, JSON.stringify(next));
    } catch {
      /* private mode */
    }
    setStats(next);
  }, []);

  const goNext = useCallback(() => {
    window.clearTimeout(advance.current);
    setPicked(null);
    setIndex(i => i + 1);
  }, []);

  const choose = (hero: QuizHero) => {
    if (!round || picked) return;
    const ok = hero.id === round.answer.id;
    setPicked(hero.id);
    const nextResults = [...results, ok];
    setResults(nextResults);
    const s = ok ? streak + 1 : 0;
    setStreak(s);
    const rb = Math.max(runBestStreak, s);
    setRunBestStreak(rb);
    try {
      navigator.vibrate?.(ok ? 15 : [30, 50, 30]);
    } catch {
      /* not supported */
    }
    if (nextResults.length === rounds!.length) finish(nextResults, rb);
    advance.current = window.setTimeout(goNext, ok ? 1100 : 1900);
  };

  // Keyboard: 1-4 to answer, Enter/Space to continue
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!round) return;
      const n = Number(e.key);
      if (!picked && n >= 1 && n <= round.choices.length) choose(round.choices[n - 1]);
      else if (picked && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const shareText = useMemo(
    () => `Kit Check on Rival Roulette: ${score}/${ROUNDS} 🎯\n${results.map(r => (r ? "🟩" : "🟥")).join("")}\nWhose Marvel Rivals ability is it? https://rival-roulette.kz3.dev/play`,
    [results, score]
  );

  const share = async () => {
    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ text: shareText });
        return;
      }
    } catch {
      /* cancelled: fall through to copy */
    }
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked */
    }
  };

  // ---------- render ----------

  const Hud = (
    <div className="mb-4 flex items-center justify-between gap-3 text-sm">
      <div className="flex items-center gap-1.5" aria-label={`Round ${Math.min(index + 1, ROUNDS)} of ${ROUNDS}`}>
        {Array.from({ length: ROUNDS }).map((_, i) => (
          <span
            key={i}
            className={`h-2 w-2 rounded-full transition-all sm:h-2.5 sm:w-2.5 ${
              i < results.length ? (results[i] ? "bg-strategist" : "bg-crimson") : i === index ? "scale-125 bg-gold" : "bg-white/15"
            }`}
          />
        ))}
      </div>
      <div className="flex items-center gap-3 font-semibold tabular-nums">
        <span className={`inline-flex items-center gap-1 ${streak >= 2 ? "text-gold" : "text-white/50"}`} title="Streak">
          <Flame className="h-4 w-4" aria-hidden="true" /> {streak}
        </span>
        <span className="text-white">
          {score}
          <span className="text-white/40">/{ROUNDS}</span>
        </span>
      </div>
    </div>
  );

  if (!rounds) {
    return <div className="panel mx-auto h-[520px] max-w-2xl animate-pulse" aria-hidden="true" />;
  }

  if (done) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="panel relative mx-auto max-w-2xl overflow-hidden p-6 text-center sm:p-10">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-crimson via-gold to-strategist" />
        <p className="eyebrow">Kit Check complete</p>
        <p className="headline mt-3 text-8xl">
          {score}
          <span className="text-4xl text-white/40">/{ROUNDS}</span>
        </p>
        {newBest && <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-gold px-3 py-1 text-sm font-bold text-ink-950"><Trophy className="h-4 w-4" /> New best!</p>}
        <p className="mt-3 text-lg text-white/75">{verdict(score)}</p>
        <p className="mt-4 whitespace-nowrap text-xl sm:text-2xl" aria-label={`${score} right, ${ROUNDS - score} wrong`}>
          {results.map(r => (r ? "🟩" : "🟥")).join("")}
        </p>
        <div className="mx-auto mt-6 grid max-w-sm grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-ink-900/70 p-3"><p className="text-[11px] uppercase tracking-wider text-white/45">Best</p><p className="font-display text-3xl font-bold italic">{stats.best}</p></div>
          <div className="rounded-xl bg-ink-900/70 p-3"><p className="text-[11px] uppercase tracking-wider text-white/45">Top streak</p><p className="font-display text-3xl font-bold italic">{stats.bestStreak}</p></div>
          <div className="rounded-xl bg-ink-900/70 p-3"><p className="text-[11px] uppercase tracking-wider text-white/45">Played</p><p className="font-display text-3xl font-bold italic">{stats.plays}</p></div>
        </div>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <button type="button" onClick={share} className="btn-gold px-6 py-3 text-base">
            <Share2 className="h-5 w-5" aria-hidden="true" /> {copied ? "Copied!" : "Share result"}
          </button>
          <button type="button" onClick={start} className="btn px-6 py-3 text-base">
            <RotateCcw className="h-5 w-5" aria-hidden="true" /> Play again
          </button>
        </div>
        <Link href="/" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-white/60 hover:text-gold">
          <Dices className="h-4 w-4" aria-hidden="true" /> Spin a random hero to practise
        </Link>
      </motion.div>
    );
  }

  const r = round!;
  const answerRole = roleMeta(r.answer.role);
  const correct = picked === r.answer.id;

  return (
    <div className="mx-auto max-w-2xl">
      {Hud}
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.22 }}
          className="panel relative overflow-hidden p-5 sm:p-7"
        >
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              <motion.div
                className="absolute inset-0 rounded-full blur-2xl"
                animate={{ background: picked ? (correct ? "rgba(61,220,151,0.45)" : "rgba(255,61,85,0.45)") : "rgba(255,197,61,0.25)" }}
              />
              <div className="relative grid h-28 w-28 rotate-45 place-items-center rounded-3xl border-2 border-gold/60 bg-gradient-to-br from-ink-700 to-ink-950 shadow-[inset_0_2px_0_rgba(255,255,255,0.08)] sm:h-32 sm:w-32">
                <img src={r.ability.icon} alt="Ability icon" width={96} height={96} className="h-20 w-20 -rotate-45 object-contain drop-shadow-[0_0_10px_rgba(255,255,255,0.25)] sm:h-24 sm:w-24" />
              </div>
            </div>
            <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.2em] text-white/45">{r.ability.type || "Ability"}</p>
            <h2 className="headline mt-1 text-4xl sm:text-5xl">{r.ability.name}</h2>
            <p className="mt-2 text-sm text-white/55">Whose ability is this?</p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-3">
            {r.choices.map((h, i) => {
              const isAnswer = h.id === r.answer.id;
              const isPicked = h.id === picked;
              const state = !picked ? "idle" : isAnswer ? "right" : isPicked ? "wrong" : "dim";
              return (
                <motion.button
                  key={h.id}
                  type="button"
                  onClick={() => choose(h)}
                  disabled={!!picked}
                  animate={state === "wrong" ? { x: [0, -6, 6, -4, 4, 0] } : state === "right" ? { scale: [1, 1.04, 1] } : {}}
                  transition={{ duration: 0.35 }}
                  className={`group relative flex min-h-[64px] items-center gap-2.5 rounded-xl border-2 p-2 text-left transition-colors sm:gap-3 sm:p-2.5 ${
                    state === "idle"
                      ? "border-white/10 bg-ink-900/70 hover:border-gold/70 hover:bg-ink-700 active:scale-[0.98]"
                      : state === "right"
                      ? "border-strategist bg-strategist/15"
                      : state === "wrong"
                      ? "border-crimson bg-crimson/15"
                      : "border-white/5 bg-ink-900/40 opacity-50"
                  }`}
                >
                  <img src={h.thumb} alt="" width={48} height={48} className="h-11 w-11 flex-shrink-0 rounded-lg object-cover sm:h-12 sm:w-12" />
                  <span className="min-w-0 flex-1 text-sm font-semibold leading-tight sm:text-base">{h.name}</span>
                  <span className="absolute right-2 top-1.5 hidden text-[10px] font-bold text-white/25 sm:block">{i + 1}</span>
                  {state === "right" && <Check className="h-5 w-5 flex-shrink-0 text-strategist" aria-label="Correct" />}
                  {state === "wrong" && <X className="h-5 w-5 flex-shrink-0 text-crimson" aria-label="Wrong" />}
                </motion.button>
              );
            })}
          </div>

          <div className="mt-4 flex min-h-[44px] items-center justify-between gap-3" aria-live="polite">
            {picked ? (
              <>
                <p className={`text-sm font-semibold ${correct ? "text-strategist" : "text-crimson-400"}`}>
                  {correct ? (streak >= 3 ? `🔥 ${streak} in a row!` : "Correct!") : <>It&apos;s <span className={answerRole.text}>{r.answer.name}</span>.</>}
                </p>
                <button type="button" onClick={goNext} className="btn py-2">
                  {index + 1 >= rounds.length ? "See score" : "Next"} →
                </button>
              </>
            ) : (
              <p className="text-xs text-white/35">Best: {stats.best}/{ROUNDS} · Best streak: {stats.bestStreak}</p>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
