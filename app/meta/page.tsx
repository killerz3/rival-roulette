import Link from "next/link";
import { metaSnapshot, fmtDay, MARVELRIVALS_GG, type MetaHero } from "@/lib/meta-data";
import { roleMeta } from "@/lib/roles";
import { MetaTable } from "@/components/meta/MetaTable";
import { TierList } from "@/components/meta/TierList";
import { pageMetadata, jsonLd, absoluteUrl } from "@/lib/seo";
import { CalendarDays } from "lucide-react";

const snap = metaSnapshot();
const season = snap.tier.season;
const tierDate = fmtDay(snap.tier.asOf ?? snap.sources.rivalsmeta?.asOf ?? null);

export const metadata = pageMetadata({
  title: `Marvel Rivals Tier List${season ? ` (${season})` : ""} & Meta — Win, Pick & Ban Rates | Rival Roulette`,
  description: `The current Marvel Rivals meta${tierDate ? ` (updated ${tierDate})` : ""}: an S–C tier list for every hero and role, plus win rate, pick rate and ban rate by mode, rank and platform. Then spin from the top picks.`,
  path: "/meta",
});

function Credit({ label, href, date, extra }: { label: string; href: string | null; date: string | null; extra?: string }) {
  const link = href ? (
    <a href={href} target="_blank" rel="noopener" className="font-semibold text-white/80 underline decoration-white/30 underline-offset-2 hover:text-gold">
      {label}
    </a>
  ) : (
    <span className="font-semibold text-white/80">{label}</span>
  );
  return (
    <>
      {link}
      {date ? <span className="text-white/45"> ({date}{extra ? `, ${extra}` : ""})</span> : null}
    </>
  );
}

export default function MetaPage() {
  const { heroes, dims, slices, defaultSlice, tier, sources } = snap;
  const d = `${defaultSlice.mode}.${defaultSlice.rank}.${defaultSlice.platform}`;
  const withStats = heroes.filter(h => h.rates[d]?.win != null);
  const best = (k: "win" | "pick" | "ban") => [...withStats].filter(h => h.rates[d]?.[k] != null).sort((a, b) => (b.rates[d][k] ?? 0) - (a.rates[d][k] ?? 0))[0] as MetaHero | undefined;
  const highlights = [
    { label: "Highest win rate", hero: best("win"), v: best("win")?.rates[d]?.win },
    { label: "Most picked", hero: best("pick"), v: best("pick")?.rates[d]?.pick },
    { label: "Most banned", hero: best("ban"), v: best("ban")?.rates[d]?.ban },
  ].filter(h => h.hero);
  const sliceLabel = [dims.mode, dims.rank, dims.platform].map((opts, i) => opts.find(o => o.id === [defaultSlice.mode, defaultSlice.rank, defaultSlice.platform][i])?.label).filter(Boolean).join(" · ");

  const ratesDate = fmtDay(sources.netease?.asOf ?? null);
  const banDate = fmtDay(sources.rivalsmeta?.asOf ?? null);
  const main = tier.lists.find(l => l.id === "all") ?? tier.lists[0];

  const ld = main
    ? {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: `Marvel Rivals tier list${season ? ` (${season})` : ""}`,
        numberOfItems: main.rows.length,
        itemListOrder: "https://schema.org/ItemListOrderDescending",
        itemListElement: main.rows.map((r, i) => ({ "@type": "ListItem", position: i + 1, name: `${r.name} (${r.tier} tier)`, url: absoluteUrl(`/character/${r.slug}`) })),
      }
    : null;

  return (
    <div className="text-white">
      {ld && <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />}
      <div className="max-w-6xl mx-auto px-4 pt-10 sm:pt-14 pb-20 sm:px-6 lg:px-8">
        <header className="mb-8 text-center">
          <p className="eyebrow">Meta · tier list · win, pick &amp; ban rates</p>
          <h1 className="headline mt-2 text-[2.6rem] sm:text-7xl">
            Marvel Rivals <span className="text-gradient pr-2">Tier List</span>
            {season && <span className="mt-1 block text-3xl text-white/80 sm:text-4xl">({season})</span>}
          </h1>
          {(tierDate || ratesDate) && (
            <p className="mx-auto mt-4 inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-2xl border border-gold/30 bg-gold/10 px-4 py-1.5 text-sm text-gold sm:rounded-full">
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
              {tierDate && <span>Tiers &amp; bans: <strong>{tierDate}</strong></span>}
              {ratesDate && <span>Win &amp; pick: <strong>{ratesDate}</strong></span>}
            </p>
          )}
          <p className="text-base sm:text-lg text-white/65 mt-4 max-w-2xl mx-auto">
            Who&apos;s strongest right now: an S to C tier list for every hero and role, then win rate, pick rate and ban rate by mode, rank and
            platform. Pick a tier or a column and let the roulette choose from it.
          </p>
        </header>

        {main && (
          <section aria-labelledby="tiers" className="mb-14">
            <h2 id="tiers" className="headline text-4xl sm:text-5xl">
              {season ? `${season} ` : ""}<span className="text-gold">tiers</span>
            </h2>
            {tier.explainer && <p className="mt-2 mb-5 max-w-3xl text-sm leading-relaxed text-white/60">{tier.explainer}</p>}
            <TierList lists={tier.lists} ladder={tier.ladder} season={season} />
          </section>
        )}

        <section aria-labelledby="rates">
          <h2 id="rates" className="headline text-4xl sm:text-5xl">
            Win, pick &amp; <span className="text-gold">ban rates</span>
          </h2>
          <p className="mt-2 mb-5 max-w-3xl text-sm leading-relaxed text-white/60">
            Every hero, for the mode, platform and rank you choose. Ban rates are counted per mode and rank across all platforms; a dash
            means too few matches to count.
          </p>
        {highlights.length > 0 && (
            <div className="mb-6">
              <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wider text-white/40">{sliceLabel}</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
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
            </div>
          )}
          <MetaTable heroes={heroes} dims={dims} slices={slices} defaultSlice={defaultSlice} ladder={tier.ladder} />
        </section>

        <p className="mt-6 text-center text-xs leading-relaxed text-white/50">
          Pick and win rates:{" "}
          <Credit label="NetEase, via marvelrivals.gg" href={MARVELRIVALS_GG} date={ratesDate} extra={sources.netease?.period ?? undefined} /> · Ban rates and
          tiers: <Credit label="rivalsmeta.com" href={sources.rivalsmeta?.url ?? "https://rivalsmeta.com/tier-list"} date={banDate} />
          {(sources.netease?.stale || sources.rivalsmeta?.stale) && <span className="block text-gold">Some of these numbers are older than usual; the source has not published an update yet.</span>}
        </p>
      </div>
    </div>
  );
}
