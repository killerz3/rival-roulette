"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { HeroWithMeta } from "@/lib/process-data";
import { roleMeta, sortRoles } from "@/lib/roles";
import { MetaDelta } from "./MetaDelta";
import { Dices, TrendingUp, TrendingDown, Minus, ChevronDown, ChevronUp } from "lucide-react";

type SortKey = "rank" | "winrate" | "pickrate" | "banrate" | "name";
const LABEL: Record<SortKey, string> = { rank: "rank", winrate: "win rate", pickrate: "pick rate", banrate: "ban rate", name: "name" };

function value(h: HeroWithMeta, key: SortKey): number | string | null {
  if (key === "name") return h.name;
  return h.meta ? h.meta[key] : null;
}

function sortHeroes(list: HeroWithMeta[], key: SortKey, dir: "asc" | "desc") {
  return [...list].sort((a, b) => {
    const va = value(a, key), vb = value(b, key);
    // Heroes without stats always go last
    if (va === null && vb === null) return a.name.localeCompare(b.name);
    if (va === null) return 1;
    if (vb === null) return -1;
    const c = typeof va === "string" ? va.localeCompare(vb as string) : (va as number) - (vb as number);
    return dir === "asc" ? c : -c;
  });
}

function spinHref(heroes: HeroWithMeta[], label: string) {
  const q = new URLSearchParams({ heroes: heroes.map(h => h.slug).join(","), from: label });
  return `/?${q.toString()}`;
}

function Trend({ trend }: { trend: string }) {
  if (/up/i.test(trend)) return <span className="inline-flex items-center gap-1 text-strategist"><TrendingUp className="h-4 w-4" aria-hidden="true" /><span className="hidden lg:inline">Rising</span><span className="sr-only lg:hidden">Rising</span></span>;
  if (/down/i.test(trend)) return <span className="inline-flex items-center gap-1 text-crimson-400"><TrendingDown className="h-4 w-4" aria-hidden="true" /><span className="hidden lg:inline">Falling</span><span className="sr-only lg:hidden">Falling</span></span>;
  return <span className="inline-flex items-center gap-1 text-white/35"><Minus className="h-4 w-4" aria-hidden="true" /><span className="hidden lg:inline">New</span><span className="sr-only lg:hidden">No trend yet</span></span>;
}

export function MetaTable({ heroes, latest }: { heroes: HeroWithMeta[]; latest: number | null }) {
  const [role, setRole] = useState<string>("ALL");
  const [sort, setSort] = useState<SortKey>("winrate");
  const [dir, setDir] = useState<"asc" | "desc">("desc");

  const roles = useMemo(() => sortRoles([...new Set(heroes.map(h => h.role))]), [heroes]);
  const filtered = useMemo(() => heroes.filter(h => role === "ALL" || h.role === role), [heroes, role]);
  const rows = useMemo(() => sortHeroes(filtered, sort, dir), [filtered, sort, dir]);

  // Top 8 of each role by win rate, for the per-row "spin" hook
  const topByRole = useMemo(() => {
    const out: Record<string, HeroWithMeta[]> = {};
    for (const r of roles) out[r] = sortHeroes(heroes.filter(h => h.role === r && h.meta?.winrate != null), "winrate", "desc").slice(0, 8);
    return out;
  }, [heroes, roles]);

  // The spin hook always takes the best of a stat column (win rate unless a rate column is sorted)
  const hookKey: SortKey = sort === "pickrate" || sort === "banrate" ? sort : "winrate";
  const top10 = sortHeroes(filtered, hookKey, "desc").filter(h => h.meta && value(h, hookKey) !== null).slice(0, 10);
  const roleLabel = role === "ALL" ? "heroes" : `${roleMeta(role).label}s`;
  const topLabel = `Top ${top10.length} ${roleLabel} by ${LABEL[hookKey]}`;

  const setSortKey = (k: SortKey) => {
    if (k === sort) setDir(d => (d === "desc" ? "asc" : "desc"));
    else {
      setSort(k);
      setDir(k === "name" || k === "rank" ? "asc" : "desc");
    }
  };

  const Header = ({ k, children, className = "" }: { k: SortKey; children: React.ReactNode; className?: string }) => {
    const active = sort === k;
    return (
      <div role="columnheader" aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : "none"} className={className}>
        <button
          type="button"
          onClick={() => setSortKey(k)}
          className={`inline-flex items-center gap-0.5 rounded px-1 py-1 text-[11px] font-bold uppercase tracking-wider transition-colors ${active ? "text-gold" : "text-white/45 hover:text-white"}`}
        >
          {children}
          {active ? (dir === "desc" ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />) : <span className="w-3.5" />}
        </button>
      </div>
    );
  };

  const cols = "grid grid-cols-[minmax(0,1fr)_3.5rem_3.2rem_3.2rem_2rem] sm:grid-cols-[2rem_minmax(0,1fr)_5.5rem_5.5rem_5.5rem_5.5rem_auto] items-center gap-x-2 sm:gap-x-3";

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by role">
          {["ALL", ...roles].map(r => {
            const active = role === r;
            const hex = r === "ALL" ? "#ffc53d" : roleMeta(r).hex;
            return (
              <button
                key={r}
                type="button"
                aria-pressed={active}
                onClick={() => setRole(r)}
                className={`rounded-full border px-4 py-1.5 font-display text-[15px] font-bold uppercase italic tracking-wide transition-all ${active ? "text-ink-950" : "border-white/10 bg-ink-800/80 text-white/75 hover:text-white"}`}
                style={active ? { background: hex, borderColor: hex } : undefined}
              >
                {r === "ALL" ? "All" : roleMeta(r).label}
              </button>
            );
          })}
        </div>
        {top10.length > 0 && (
          <Link href={spinHref(top10, topLabel)} className="btn-gold self-start sm:self-auto">
            <Dices className="h-4 w-4" aria-hidden="true" />
            Spin from the top {top10.length} meta picks
          </Link>
        )}
      </div>

      <div role="table" aria-label="Marvel Rivals hero stats" className="panel overflow-hidden">
        <div role="rowgroup">
          <div role="row" className={`${cols} border-b border-white/[0.08] bg-ink-900/60 px-2 py-1.5 sm:px-4`}>
            <Header k="rank" className="-ml-1 hidden sm:block">#</Header>
            <Header k="name">Hero</Header>
            <Header k="winrate" className="text-right justify-self-end"><span className="sm:hidden">Win</span><span className="hidden sm:inline">Win rate</span></Header>
            <Header k="pickrate" className="justify-self-end"><span className="sm:hidden">Pick</span><span className="hidden sm:inline">Pick rate</span></Header>
            <Header k="banrate" className="justify-self-end"><span className="sm:hidden">Ban</span><span className="hidden sm:inline">Ban rate</span></Header>
            <div role="columnheader" className="hidden sm:block text-[11px] font-bold uppercase tracking-wider text-white/45">Trend</div>
            <div role="columnheader" className="text-right"><span className="sr-only">Spin</span></div>
          </div>
        </div>
        <div role="rowgroup">
          {rows.map((h, i) => {
            const r = roleMeta(h.role);
            const m = h.meta;
            const stale = m && latest && m.date < latest;
            const top = topByRole[h.role] || [];
            return (
              <div key={h.id} role="row" className={`${cols} border-b border-white/[0.04] px-2 py-2 transition-colors last:border-0 hover:bg-white/[0.03] sm:px-4`}>
                <div role="cell" className="hidden font-display text-lg font-bold italic tabular-nums text-white/40 sm:block">
                  {m ? (sort === "rank" ? (m.rank ?? i + 1) : i + 1) : "–"}
                </div>
                <div role="cell" className="min-w-0">
                  <Link href={`/character/${h.slug}`} className="group flex min-w-0 items-center gap-2 sm:gap-3">
                    <img src={h.thumb} alt="" loading="lazy" width={40} height={40} className="h-8 w-8 flex-shrink-0 rounded-lg object-cover ring-2 sm:h-10 sm:w-10" style={{ ["--tw-ring-color" as string]: r.hex }} />
                    <span className="min-w-0">
                      <span className="block line-clamp-2 text-[13px] font-semibold leading-tight text-white group-hover:text-gold sm:truncate sm:text-base">{h.name}</span>
                      <span className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider sm:text-[11px] ${r.text}`}>
                        {r.label}
                        {m && <span className="sm:hidden"><Trend trend={m.trend} /></span>}
                      </span>
                    </span>
                  </Link>
                </div>
                {m ? (
                  <>
                    <div role="cell" className="text-right">
                      <p className={`font-display text-lg font-bold tabular-nums leading-none sm:text-xl ${m.winrate !== null && m.winrate >= 52 ? "text-strategist" : m.winrate !== null && m.winrate < 48 ? "text-crimson-400" : "text-white"}`}>
                        {m.winrate !== null ? m.winrate.toFixed(1) : "—"}<span className="text-xs text-white/40">%</span>
                      </p>
                      <MetaDelta value={m.winrateDelta} className="text-[10px] sm:text-xs" />
                    </div>
                    <div role="cell" className="text-right">
                      <p className="font-display text-lg font-bold tabular-nums leading-none sm:text-xl">{m.pickrate !== null ? m.pickrate.toFixed(1) : "—"}<span className="text-xs text-white/40">%</span></p>
                      <MetaDelta value={m.pickrateDelta} className="text-[10px] sm:text-xs" />
                    </div>
                    <div role="cell" className="text-right">
                      <p className="font-display text-lg font-bold tabular-nums leading-none sm:text-xl">{m.banrate !== null ? m.banrate.toFixed(1) : "—"}<span className="text-xs text-white/40">%</span></p>
                      <MetaDelta value={m.banrateDelta} className="text-[10px] sm:text-xs" />
                    </div>
                    <div role="cell" className="hidden text-sm sm:block">
                      <Trend trend={m.trend} />
                      {stale && <p className="text-[10px] text-white/35">as of {new Date(m.date * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}</p>}
                    </div>
                  </>
                ) : (
                  <div role="cell" className="col-span-3 text-right text-xs text-white/40 sm:col-span-4 sm:text-left sm:pl-4">
                    No stats yet
                  </div>
                )}
                <div role="cell" className="text-right">
                  {top.length > 0 && (
                    <Link
                      href={spinHref(top, `Top ${top.length} ${r.label}s by win rate`)}
                      className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-white/10 bg-ink-800 p-1.5 text-xs font-semibold text-white/75 transition-colors hover:border-gold/60 hover:text-gold sm:px-2.5"
                      title={`Spin the roulette with the top ${top.length} ${r.label}s by win rate`}
                    >
                      <Dices className="h-4 w-4" aria-hidden="true" />
                      <span className="sr-only sm:not-sr-only">Spin top {r.label}s</span>
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
