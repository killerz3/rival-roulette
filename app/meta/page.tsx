import Link from "next/link";
import { heroMetaList, latestMetaDate } from "@/lib/process-data";
import { roleMeta } from "@/lib/roles";
import { MetaTable } from "@/components/meta/MetaTable";
import { pageMetadata } from "@/lib/seo";

const fmtDate = (d: number) => new Date(d * 1000).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

const latest = latestMetaDate();

export const metadata = pageMetadata({
  title: "Marvel Rivals Meta — Hero Win, Pick & Ban Rates | Rival Roulette",
  description: `Current Marvel Rivals hero stats${latest ? ` (${fmtDate(latest)})` : ""}: win rate, pick rate, ban rate and trend for every Vanguard, Duelist and Strategist. Sort, filter by role, then spin from the top meta picks.`,
  path: "/meta",
});

export default function MetaPage() {
  const heroes = heroMetaList();
  const withStats = heroes.filter(h => h.meta && h.meta.winrate !== null);
  const best = [...withStats].sort((a, b) => (b.meta!.winrate ?? 0) - (a.meta!.winrate ?? 0))[0];
  const mostBanned = [...withStats].sort((a, b) => (b.meta!.banrate ?? 0) - (a.meta!.banrate ?? 0))[0];
  const mostPicked = [...withStats].sort((a, b) => (b.meta!.pickrate ?? 0) - (a.meta!.pickrate ?? 0))[0];

  const highlights = [
    { label: "Highest win rate", hero: best, v: best?.meta?.winrate },
    { label: "Most picked", hero: mostPicked, v: mostPicked?.meta?.pickrate },
    { label: "Most banned", hero: mostBanned, v: mostBanned?.meta?.banrate },
  ].filter(h => h.hero);

  return (
    <div className="text-white">
      <div className="max-w-6xl mx-auto px-4 pt-10 sm:pt-14 pb-20 sm:px-6 lg:px-8">
        <header className="mb-8 text-center">
          <p className="eyebrow">{latest ? `Snapshot · ${fmtDate(latest)}` : "Hero stats"}</p>
          <h1 className="headline mt-2 text-6xl sm:text-7xl">
            Marvel Rivals <span className="text-gradient pr-2">Meta</span>
          </h1>
          <p className="text-lg text-white/65 mt-3 max-w-2xl mx-auto">
            Win rate, pick rate and ban rate for every hero, with the change since the previous snapshot. Sort any column, filter by role, then
            let the roulette pick from the strongest heroes.
          </p>
        </header>

        {highlights.length > 0 && (
          <div className="mb-8 grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
            {highlights.map(({ label, hero, v }) => {
              const r = roleMeta(hero!.role);
              return (
                <Link key={label} href={`/character/${hero!.slug}`} className="card flex items-center gap-3 p-2.5 transition-colors hover:border-white/20 sm:p-3">
                  <img src={hero!.thumb} alt="" width={56} height={56} className="h-11 w-11 rounded-xl object-cover ring-2 sm:h-14 sm:w-14" style={{ ["--tw-ring-color" as string]: r.hex }} />
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-white/45">{label}</p>
                    <p className="truncate font-display text-xl font-bold italic uppercase leading-tight sm:text-2xl">{hero!.name}</p>
                    <p className="text-sm text-gold font-semibold tabular-nums">{v?.toFixed(2)}%</p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        <MetaTable heroes={heroes} latest={latest} />

        <p className="mt-4 text-center text-xs text-white/45">
          {latest ? `Data from the ${fmtDate(latest)} snapshot. ` : ""}Change is in percentage points vs the previous period. Heroes without numbers are too new to have ranked data.{" "}
          <a href="https://marvelrivals.gg" target="_blank" rel="noopener" className="font-semibold text-white/70 underline underline-offset-2 hover:text-gold">
            Stats: marvelrivals.gg
          </a>
        </p>
      </div>
    </div>
  );
}
