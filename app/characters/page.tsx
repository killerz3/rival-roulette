import Link from "next/link";
import { processHeroData, heroAdditionsList } from "@/lib/process-data";
import { roleMeta, ROLE_ORDER } from "@/lib/roles";
import { pageMetadata, jsonLd, absoluteUrl } from "@/lib/seo";
import { NewBadge } from "@/components/NewBadge";

const count = processHeroData().length;

export const metadata = pageMetadata({
  title: `All ${count} Marvel Rivals Heroes — Roles, Abilities & Stats | Rival Roulette`,
  description: `Browse every Marvel Rivals hero: all ${count} Vanguards, Duelists and Strategists with their abilities, difficulty, team-ups and current win, pick and ban rates.`,
  path: "/characters",
});

export default function CharactersGallery() {
  const characters = processHeroData();
  const added = new Map(heroAdditionsList().map(a => [a.slug, a.added]));
  const counts = ROLE_ORDER.map(r => `${characters.filter(c => c.role === r).length} ${roleMeta(r).label}s`).join(" · ");

  const ld = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Marvel Rivals heroes",
    numberOfItems: characters.length,
    itemListElement: characters.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      url: absoluteUrl(`/character/${c.slug}`),
    })),
  };

  return (
    <div className="text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <div className="max-w-6xl mx-auto px-4 pt-10 sm:pt-14 pb-20 sm:px-6 lg:px-8">
        <header className="mb-10 text-center">
          <p className="eyebrow">{counts}</p>
          <h1 className="headline mt-2 text-6xl sm:text-7xl">
            Character <span className="text-gradient pr-2">Gallery</span>
          </h1>
          <p className="text-lg text-white/65 mt-3">
            Explore all {characters.length} Marvel Rivals characters
          </p>
          <div className="mt-5">
            <Link href="/" className="btn">
              ← Back to Roulette
            </Link>
          </div>
        </header>

        <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-5">
          {characters.map((character, i) => {
            const r = roleMeta(character.role);
            return (
              <li key={character.id} className="h-full">
                <Link
                  href={`/character/${character.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-ink-800/70 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-white/20"
                  style={{ ["--role" as string]: r.hex }}
                >
                  <div
                    className="relative w-full pt-[100%] overflow-hidden"
                    style={{ background: `radial-gradient(circle at 50% 35%, ${r.hex}40, transparent 70%), #0d1020` }}
                  >
                    <img
                      src={character.head}
                      alt={character.name}
                      width={344}
                      height={344}
                      loading={i < 10 ? "eager" : "lazy"}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink-900 to-transparent" />
                    <NewBadge added={added.get(character.slug)} className="absolute left-2 top-2" />
                  </div>
                  <div className="relative -mt-8 px-3 pb-3">
                    <h2 className="headline text-2xl text-white transition-colors group-hover:text-gold">
                      {character.name}
                    </h2>
                    <p className={`mt-0.5 text-[11px] font-bold uppercase tracking-wider ${r.text}`}>
                      {r.label}
                    </p>
                  </div>
                  <span className="mt-auto block h-1 w-full" style={{ background: r.hex }} />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
