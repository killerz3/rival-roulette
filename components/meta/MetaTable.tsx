"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { MetaHero, Option, Rate } from "@/lib/meta-data";
import { roleMeta, sortRoles } from "@/lib/roles";
import { Dices, ChevronDown, ChevronUp } from "lucide-react";

type SortKey = "tier" | "win" | "pick" | "ban" | "name";
const LABEL: Record<SortKey, string> = { tier: "tier", win: "win rate", pick: "pick rate", ban: "ban rate", name: "name" };

const TIER_BADGE: Record<string, string> = {
  S: "bg-crimson text-white",
  A: "bg-gold text-ink-950",
  B: "bg-vanguard text-ink-950",
  C: "bg-ink-500 text-white",
};

type Props = {
  heroes: MetaHero[];
  dims: { mode: Option[]; rank: Option[]; platform: Option[] };
  slices: string[];
  defaultSlice: { mode: string; rank: string; platform: string };
  ladder: string[];
};

function spinHref(heroes: MetaHero[], label: string) {
  const q = new URLSearchParams({ heroes: heroes.map(h => h.slug).join(","), from: label });
  return `/?${q.toString()}`;
}

const pct = (v: number | null | undefined, d = 1) => (v === null || v === undefined ? null : v.toFixed(d));

export function MetaTable({ heroes, dims, slices, defaultSlice, ladder }: Props) {
  const [role, setRole] = useState<string>("ALL");
  const [mode, setMode] = useState(defaultSlice.mode);
  const [rank, setRank] = useState(defaultSlice.rank);
  const [platform, setPlatform] = useState(defaultSlice.platform);
  const [sort, setSort] = useState<SortKey>("win");
  const [dir, setDir] = useState<"asc" | "desc">("desc");

  const has = (m: string, r: string, p: string) => slices.includes(`${m}.${r}.${p}`);
  const ranks = dims.rank.filter(r => has(mode, r.id, platform));
  const effRank = has(mode, rank, platform) ? rank : ranks[0]?.id ?? "all";
  const slice = `${mode}.${effRank}.${platform}`;
  const rate = (h: MetaHero): Rate | null => h.rates[slice] ?? null;

  const value = (h: MetaHero, key: SortKey): number | string | null => {
    if (key === "name") return h.name;
    if (key === "tier") return h.tier && ladder.includes(h.tier) ? -ladder.indexOf(h.tier) : null; // S highest
    return rate(h)?.[key] ?? null;
  };
  const sortHeroes = (list: MetaHero[], key: SortKey, d: "asc" | "desc") =>
    [...list].sort((a, b) => {
      const va = value(a, key), vb = value(b, key);
      if (va === null && vb === null) return a.name.localeCompare(b.name);
      if (va === null) return 1; // no data always last
      if (vb === null) return -1;
      const c = typeof va === "string" ? va.localeCompare(vb as string) : (va as number) - (vb as number);
      if (c === 0 && key === "tier") return (rate(b)?.win ?? 0) - (rate(a)?.win ?? 0);
      return d === "asc" ? c : -c;
    });

  const roles = useMemo(() => sortRoles([...new Set(heroes.map(h => h.role))]), [heroes]);
  const filtered = heroes.filter(h => role === "ALL" || h.role === role);
  const rows = sortHeroes(filtered, sort, dir);

  const modeLabel = dims.mode.find(o => o.id === mode)?.label ?? mode;
  const rankLabel = dims.rank.find(o => o.id === effRank)?.label ?? effRank;
  const platLabel = dims.platform.find(o => o.id === platform)?.label ?? platform;

  // Spin hooks: best of a stat column under the current mode/rank/platform
  const hookKey: SortKey = sort === "pick" || sort === "ban" ? sort : "win";
  const top10 = sortHeroes(filtered, hookKey, "desc").filter(h => value(h, hookKey) !== null).slice(0, 10);
  const roleLabel = role === "ALL" ? "heroes" : `${roleMeta(role).label}s`;
  const topLabel = `Top ${top10.length} ${roleLabel} by ${LABEL[hookKey]} (${modeLabel}, ${rankLabel})`;
  const topByRole: Record<string, MetaHero[]> = {};
  for (const r of roles) topByRole[r] = sortHeroes(heroes.filter(h => h.role === r), "win", "desc").filter(h => rate(h)?.win != null).slice(0, 8);

  const setSortKey = (k: SortKey) => {
    if (k === sort) setDir(d => (d === "desc" ? "asc" : "desc"));
    else {
      setSort(k);
      setDir(k === "name" ? "asc" : "desc");
    }
  };

  const Header = ({ k, children, className = "" }: { k: SortKey; children: React.ReactNode; className?: string }) => {
    const active = sort === k;
    return (
      <div role="columnheader" aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : "none"} className={className}>
        <button
          type="button"
          onClick={() => setSortKey(k)}
          className={`inline-flex items-center gap-0.5 whitespace-nowrap rounded px-1 py-1 text-[11px] font-bold uppercase tracking-wider transition-colors ${active ? "text-gold" : "text-white/45 hover:text-white"}`}
        >
          {children}
          {active ? dir === "desc" ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" /> : <span className="w-3.5" />}
        </button>
      </div>
    );
  };

  const Segmented = ({ label, options, value: v, onChange }: { label: string; options: Option[]; value: string; onChange: (id: string) => void }) => (
    <div className="flex rounded-full border border-white/10 bg-ink-800/80 p-0.5" role="group" aria-label={label}>
      {options.map(o => (
        <button
          key={o.id}
          type="button"
          aria-pressed={v === o.id}
          onClick={() => onChange(o.id)}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${v === o.id ? "bg-white text-ink-950" : "text-white/70 hover:text-white"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );

  const cols = "grid grid-cols-[minmax(0,1fr)_3.4rem_3.1rem_3.1rem_2rem] sm:grid-cols-[2rem_minmax(0,1fr)_6rem_6rem_6rem_3.5rem_auto] items-center gap-x-2 sm:gap-x-3";
  const modes = dims.mode.filter(m => slices.some(s => s.startsWith(`${m.id}.`)));
  const platforms = dims.platform.filter(p => slices.some(s => s.startsWith(`${mode}.`) && s.endsWith(`.${p.id}`)));

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Segmented label="Mode" options={modes} value={mode} onChange={setMode} />
        <Segmented label="Platform" options={platforms} value={platform} onChange={setPlatform} />
        {ranks.length > 1 && (
          <label className="relative">
            <span className="sr-only">Rank</span>
            <select
              value={effRank}
              onChange={e => setRank(e.target.value)}
              className="appearance-none rounded-full border border-white/10 bg-ink-800/80 py-1.5 pl-3 pr-8 text-xs font-semibold text-white focus:border-gold/60 focus:outline-none sm:text-sm"
            >
              {ranks.map(r => (
                <option key={r.id} value={r.id}>{r.label}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" />
          </label>
        )}
      </div>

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

      {rows.length > 0 && rows.every(h => rate(h)?.ban == null) && (
        <p className="mb-2 text-xs text-white/45">No ban rates for {modeLabel}: there is no ban phase.</p>
      )}
      <div role="table" aria-label={`Marvel Rivals hero stats, ${modeLabel}, ${rankLabel}, ${platLabel}`} className="panel overflow-hidden">
        <div role="rowgroup">
          <div role="row" className={`${cols} border-b border-white/[0.08] bg-ink-900/60 px-2 py-1.5 sm:px-4`}>
            <div role="columnheader" className="hidden text-[11px] font-bold uppercase tracking-wider text-white/45 sm:block">#</div>
            <Header k="name">Hero</Header>
            <Header k="win" className="justify-self-end"><span className="sm:hidden">Win</span><span className="hidden sm:inline">Win rate</span></Header>
            <Header k="pick" className="justify-self-end"><span className="sm:hidden">Pick</span><span className="hidden sm:inline">Pick rate</span></Header>
            <Header k="ban" className="justify-self-end"><span className="sm:hidden">Ban</span><span className="hidden sm:inline">Ban rate</span></Header>
            <Header k="tier" className="hidden sm:block">Tier</Header>
            <div role="columnheader" className="text-right"><span className="sr-only">Spin</span></div>
          </div>
        </div>
        <div role="rowgroup">
          {rows.map((h, i) => {
            const r = roleMeta(h.role);
            const m = rate(h);
            const top = topByRole[h.role] || [];
            const tierBadge = h.tier ? (
              <span className={`inline-grid h-5 w-5 place-items-center rounded font-display text-sm font-extrabold italic ${TIER_BADGE[h.tier] ?? "bg-ink-600 text-white"}`} title={`${h.tier} tier`}>
                {h.tier}
              </span>
            ) : null;
            return (
              <div key={h.id} role="row" className={`${cols} border-b border-white/[0.04] px-2 py-2 transition-colors last:border-0 hover:bg-white/[0.03] sm:px-4`}>
                <div role="cell" className="hidden font-display text-lg font-bold italic tabular-nums text-white/40 sm:block">{m ? i + 1 : "–"}</div>
                <div role="cell" className="min-w-0">
                  <Link href={`/character/${h.slug}`} className="group flex min-w-0 items-center gap-2 sm:gap-3">
                    <img src={h.thumb} alt="" loading="lazy" width={40} height={40} className="h-8 w-8 flex-shrink-0 rounded-lg object-cover ring-2 sm:h-10 sm:w-10" style={{ ["--tw-ring-color" as string]: r.hex }} />
                    <span className="min-w-0">
                      <span className="block line-clamp-2 text-[13px] font-semibold leading-tight text-white group-hover:text-gold sm:truncate sm:text-base">{h.name}</span>
                      <span className={`flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider sm:text-[11px] ${r.text}`}>
                        {r.label}
                        <span className="sm:hidden">{tierBadge}</span>
                      </span>
                    </span>
                  </Link>
                </div>
                {m ? (
                  <>
                    <div role="cell" className="text-right">
                      <p className={`font-display text-lg font-bold tabular-nums leading-none sm:text-xl ${m.win !== null && m.win >= 52 ? "text-strategist" : m.win !== null && m.win < 48 ? "text-crimson-400" : "text-white"}`}>
                        {pct(m.win) ?? "—"}<span className="text-xs text-white/40">%</span>
                      </p>
                    </div>
                    <div role="cell" className="text-right">
                      <p className="font-display text-lg font-bold tabular-nums leading-none sm:text-xl">{pct(m.pick) ?? "—"}<span className="text-xs text-white/40">%</span></p>
                    </div>
                    <div role="cell" className="text-right">
                      {m.ban !== null ? (
                        <p className="font-display text-lg font-bold tabular-nums leading-none sm:text-xl">{pct(m.ban)}<span className="text-xs text-white/40">%</span></p>
                      ) : (
                        <p className="text-xs text-white/35" title="Not enough ban-phase matches at this rank">—</p>
                      )}
                    </div>
                  </>
                ) : (
                  <div role="cell" className="col-span-3 text-right text-xs text-white/40">No stats yet</div>
                )}
                <div role="cell" className="hidden sm:block">{tierBadge ?? <span className="text-xs text-white/30">—</span>}</div>
                <div role="cell" className="text-right">
                  {top.length > 0 && (
                    <Link
                      href={spinHref(top, `Top ${top.length} ${r.label}s by win rate (${modeLabel}, ${rankLabel})`)}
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
