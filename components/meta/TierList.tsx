"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { TierList as TList, TierRow } from "@/lib/meta-data";
import { roleMeta, sortRoles } from "@/lib/roles";
import { Dices } from "lucide-react";

const TIER_STYLE: Record<string, { bg: string; text: string; glow: string }> = {
  S: { bg: "linear-gradient(135deg,#ff5c70,#ff3d55)", text: "#fff", glow: "rgba(255,61,85,0.45)" },
  A: { bg: "linear-gradient(135deg,#ffd978,#f0a91a)", text: "#05060c", glow: "rgba(255,197,61,0.4)" },
  B: { bg: "linear-gradient(135deg,#6fd7ff,#4ea8ff)", text: "#05060c", glow: "rgba(78,168,255,0.35)" },
  C: { bg: "linear-gradient(135deg,#5b6488,#3a4266)", text: "#fff", glow: "rgba(90,100,140,0.3)" },
};
const tierStyle = (t: string) => TIER_STYLE[t] ?? TIER_STYLE.C;

function Move({ tier, prev, ladder }: { tier: string; prev: string | null; ladder: string[] }) {
  if (!prev) return <span className="rounded bg-crimson px-1 text-[9px] font-extrabold uppercase text-white" title="Newly graded">new</span>;
  const a = ladder.indexOf(tier), b = ladder.indexOf(prev);
  if (a < 0 || b < 0 || a === b) return null;
  const up = a < b;
  return (
    <span className={`text-[10px] font-bold ${up ? "text-strategist" : "text-crimson-400"}`} title={`${up ? "Up" : "Down"} from ${prev}`}>
      {up ? "▲" : "▼"}{prev}
    </span>
  );
}

function spinHref(rows: TierRow[], label: string) {
  const q = new URLSearchParams({ heroes: rows.map(r => r.slug).join(","), from: label });
  return `/?${q.toString()}`;
}

export function TierList({ lists, ladder, season }: { lists: TList[]; ladder: string[]; season: string | null }) {
  const main = lists.find(l => l.id === "all") ?? lists.find(l => !l.role) ?? lists[0];
  const roles = useMemo(() => sortRoles([...new Set(lists.map(l => l.role).filter((r): r is string => !!r))]), [lists]);
  const [tab, setTab] = useState<string>("ALL");
  const bandsForRole = (r: string) => lists.filter(l => l.role === r);
  const [bandKey, setBandKey] = useState<string | null>(null);

  const current: TList | undefined =
    tab === "ALL" ? main : bandsForRole(tab).find(l => l.bandKey === bandKey) ?? bandsForRole(tab)[0];
  if (!current) return null;
  const roleBands = tab === "ALL" ? [] : bandsForRole(tab);
  const tiers = [...ladder, ...[...new Set(current.rows.map(r => r.tier))].filter(t => !ladder.includes(t))];
  const scope = tab === "ALL" ? "heroes" : `${roleMeta(tab).label}s`;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2" role="group" aria-label="Tier list">
        {["ALL", ...roles].map(r => {
          const active = tab === r;
          const hex = r === "ALL" ? "#ffc53d" : roleMeta(r).hex;
          return (
            <button
              key={r}
              type="button"
              aria-pressed={active}
              onClick={() => setTab(r)}
              className={`rounded-full border px-3 py-1.5 font-display text-[15px] sm:px-4 font-bold uppercase italic tracking-wide transition-all ${active ? "text-ink-950" : "border-white/10 bg-ink-800/80 text-white/75 hover:text-white"}`}
              style={active ? { background: hex, borderColor: hex } : undefined}
            >
              {r === "ALL" ? "All heroes" : roleMeta(r).label}
            </button>
          );
        })}
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-2 text-sm text-white/60">
        {roleBands.length > 1 ? (
          <div className="flex rounded-full border border-white/10 bg-ink-800/80 p-0.5" role="group" aria-label="Rank band">
            {roleBands.map(l => {
              const active = l.id === current.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setBandKey(l.bandKey)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${active ? "bg-white text-ink-950" : "text-white/70 hover:text-white"}`}
                >
                  {l.bandShort ?? l.id}
                </button>
              );
            })}
          </div>
        ) : null}
        <span>
          Graded on <strong className="text-white/85">{current.band ?? "competitive"}</strong> competitive matches{season ? `, ${season}` : ""}.
        </span>
      </div>

      <div className="panel overflow-hidden">
        {tiers.map(t => {
          const rows = current.rows.filter(r => r.tier === t);
          const st = tierStyle(t);
          return (
            <div key={t} className="flex border-b border-white/[0.06] last:border-0">
              <div
                className="flex w-14 flex-shrink-0 flex-col items-center justify-center gap-1 sm:w-20"
                style={{ background: st.bg, color: st.text, boxShadow: `inset -8px 0 20px -12px ${st.glow}` }}
              >
                <span className="font-display text-4xl font-extrabold italic leading-none sm:text-5xl">{t}</span>
                {rows.length > 0 && (
                  <Link
                    href={spinHref(rows, `${t} tier ${scope}${season ? ` (${season})` : ""}`)}
                    className="rounded-md bg-black/20 p-1 transition-colors hover:bg-black/35"
                    title={`Spin the roulette with the ${t}-tier ${scope}`}
                    aria-label={`Spin from ${t}-tier ${scope}`}
                  >
                    <Dices className="h-4 w-4" />
                  </Link>
                )}
              </div>
              <ul className="flex min-h-[88px] flex-1 flex-wrap content-start gap-2 p-2 sm:gap-3 sm:p-3">
                {rows.length === 0 && <li className="self-center px-2 text-sm text-white/35">No heroes in this tier right now.</li>}
                {rows.map(r => {
                  const rm = r.role ? roleMeta(r.role) : null;
                  return (
                    <li key={r.id}>
                      <Link
                        href={`/character/${r.slug}`}
                        className="group flex w-[60px] flex-col items-center text-center sm:w-[76px]"
                        title={`${r.name}: score ${r.score ?? "—"}, win ${r.win ?? "—"}%, pick ${r.pick ?? "—"}%, ban ${r.ban ?? "—"}%`}
                      >
                        <span className="relative block">
                          {r.thumb ? (
                            <img src={r.thumb} alt={r.name} loading="lazy" width={64} height={64} className="h-[52px] w-[52px] rounded-xl object-cover ring-2 transition-transform group-hover:scale-105 sm:h-16 sm:w-16" style={{ ["--tw-ring-color" as string]: rm?.hex ?? "#3a4266" }} />
                          ) : (
                            <span className="grid h-[52px] w-[52px] place-items-center rounded-xl bg-ink-700 text-xs sm:h-16 sm:w-16">{r.name.slice(0, 2)}</span>
                          )}
                          <span className="absolute -right-1 -top-1.5 rounded bg-ink-950/90 px-0.5 leading-none">
                            <Move tier={r.tier} prev={r.prev} ladder={tiers} />
                          </span>
                        </span>
                        <span className="mt-1 line-clamp-2 text-[10px] font-semibold leading-tight text-white/80 group-hover:text-gold sm:text-[11px]">{r.name}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
