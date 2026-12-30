import { processHeroData, heroAdditionsList, plainText, type Ability } from "@/lib/process-data";
import { heroMeta, fmtDay, MARVELRIVALS_GG } from "@/lib/meta-data";
import { roleMeta } from "@/lib/roles";
import { pageMetadata, jsonLd, absoluteUrl } from "@/lib/seo";
import { NewBadge } from "@/components/NewBadge";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Dices, BarChart3, ArrowLeft } from "lucide-react";

type Params = Promise<{ slug: string }>;

// Every hero page is generated at build time; unknown slugs are a real 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  return processHeroData().map((character) => ({ slug: character.slug }));
}

function getCharacter(slug: string) {
  return processHeroData().find(char => char.slug === slug);
}

function shortDescription(name: string, role: string, team: string[], description: string) {
  const intro = `${name} is a Marvel Rivals ${roleMeta(role).label}${team.length ? ` (${team.join(", ")})` : ""}.`;
  const first = plainText(description).split(/(?<=[.!?])\s/)[0] || "";
  const tail = " Abilities, difficulty and current win rate.";
  let text = `${intro} ${first}`.trim();
  if (text.length + tail.length > 170) text = text.slice(0, 165 - tail.length).replace(/\s+\S*$/, "") + "…";
  return text + tail;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const character = getCharacter(slug);
  if (!character) return { title: "Character Not Found" };
  const role = roleMeta(character.role).label;
  return pageMetadata({
    title: `${character.name} — Marvel Rivals ${role}: Abilities & Stats | Rival Roulette`,
    description: shortDescription(character.name, character.role, character.team, character.description),
    path: `/character/${character.slug}`,
    images: [character.image],
  });
}

const fmtPct = (v: number | null) => (v === null ? "—" : `${v.toFixed(2)}%`);

function Stat({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="rounded-xl border border-white/[0.08] bg-ink-900/70 p-3">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-white/45">{label}</span>
      <p className="font-display text-3xl font-bold italic leading-none mt-1">{fmtPct(value)}</p>
    </div>
  );
}

const TIER_BG: Record<string, string> = { S: "bg-crimson text-white", A: "bg-gold text-ink-950", B: "bg-vanguard text-ink-950", C: "bg-ink-500 text-white" };

export default async function CharacterPage({ params }: { params: Params }) {
  const { slug } = await params;
  const characters = processHeroData();
  const character = characters.find(char => char.slug === slug);
  if (!character) notFound();

  const r = roleMeta(character.role);
  const meta = heroMeta(slug);
  const added = heroAdditionsList().find(a => a.slug === slug)?.added;
  const sameRole = characters.filter(c => c.role === character.role && c.slug !== slug);
  const description = plainText(character.description);

  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Rival Roulette", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Characters", item: absoluteUrl("/characters") },
      { "@type": "ListItem", position: 3, name: character.name, item: absoluteUrl(`/character/${slug}`) },
    ],
  };

  return (
    <div className="text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <div className="max-w-6xl mx-auto px-4 pt-8 pb-20 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link href="/characters" className="btn">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to Gallery
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <div
            className="relative w-full h-[420px] sm:h-[520px] rounded-2xl overflow-hidden border border-white/[0.08] shadow-xl"
            style={{ background: `radial-gradient(circle at 50% 30%, ${r.hex}55, transparent 65%), linear-gradient(to bottom, #121629, #090b16)` }}
          >
            <Image
              src={character.image}
              alt={`${character.name}, Marvel Rivals ${r.label}`}
              fill
              className="object-cover object-top"
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
            />
            <div className="absolute inset-x-0 bottom-0 h-1.5" style={{ background: r.hex }} />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-wide ${r.soft}`}>{r.label}</span>
              <NewBadge added={added} />
            </div>
            <h1 className="headline mt-3 text-6xl sm:text-7xl">
              {character.name}
            </h1>
            {character.real_name !== character.name && (
              <p className="text-xl text-white/55 mt-1">
                {character.real_name}
              </p>
            )}

            <div className="grid grid-cols-2 gap-3 my-6">
              <div className="rounded-xl border border-white/[0.08] bg-ink-800/70 p-3">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-white/45">Role</span>
                <p className={`font-semibold ${r.text}`}>{r.label}</p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-ink-800/70 p-3">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-white/45">Attack Type</span>
                <p className="font-semibold">{character.attack_type}</p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-ink-800/70 p-3">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-white/45">Difficulty</span>
                <p className="font-semibold flex items-center gap-2">
                  {character.difficulty} / 5
                  <span className="flex gap-0.5" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map(i => (
                      <span key={i} className={`h-2 w-3 rounded-sm ${i <= Number(character.difficulty) ? "bg-gold" : "bg-white/10"}`} />
                    ))}
                  </span>
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-ink-800/70 p-3">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-white/45">Team</span>
                <p className="font-semibold">
                  {character.team.length > 0 ? character.team.join(", ") : "None"}
                </p>
              </div>
            </div>

            <div className="mb-6">
              <h2 className="font-display text-2xl font-bold uppercase italic tracking-wide mb-2">Description</h2>
              <p className="text-white/70 leading-relaxed">{description}</p>
            </div>

            <div className="panel p-4">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-display text-xl font-bold uppercase italic tracking-wide">Current meta</h2>
                <Link href="/meta" className="text-xs font-semibold text-gold hover:underline">Full tier list →</Link>
              </div>
              {meta.tier && (
                <div className="mt-3 flex items-center gap-3">
                  <span className={`grid h-12 w-12 place-items-center rounded-xl font-display text-3xl font-extrabold italic ${TIER_BG[meta.tier] ?? "bg-ink-600 text-white"}`}>{meta.tier}</span>
                  <p className="text-sm text-white/70">
                    <strong className="text-white">{meta.tier} tier</strong>{meta.season ? ` in ${meta.season}` : ""}
                    {meta.band ? <> ({meta.band})</> : null}
                    {meta.prev && meta.prev !== meta.tier ? <span className="block text-xs text-white/50">was {meta.prev} tier</span> : null}
                  </p>
                </div>
              )}
              {meta.rate && (meta.rate.win !== null || meta.rate.pick !== null) ? (
                <>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <Stat label="Win rate" value={meta.rate.win} />
                    <Stat label="Pick rate" value={meta.rate.pick} />
                    <Stat label="Ban rate" value={meta.rate.ban} />
                  </div>
                  <p className="mt-2 text-xs text-white/40">
                    {meta.sliceLabel}. Win &amp; pick:{" "}
                    <a href={MARVELRIVALS_GG} target="_blank" rel="noopener" className="underline-offset-2 hover:text-white/70 hover:underline">NetEase via marvelrivals.gg</a>
                    {meta.sources.netease?.asOf ? ` (${fmtDay(meta.sources.netease.asOf)})` : ""} · Bans &amp; tiers:{" "}
                    <a href={meta.sources.rivalsmeta?.url ?? "https://rivalsmeta.com/tier-list"} target="_blank" rel="noopener" className="underline-offset-2 hover:text-white/70 hover:underline">rivalsmeta.com</a>
                    {meta.sources.rivalsmeta?.asOf ? ` (${fmtDay(meta.sources.rivalsmeta.asOf)})` : ""}
                  </p>
                </>
              ) : (
                !meta.tier && <p className="mt-2 text-sm text-white/55">No ranked stats yet for {character.name}. New heroes usually get numbers after their first full week.</p>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href={`/?role=${character.role.toLowerCase()}`} className="btn-gold">
                  <Dices className="h-4 w-4" aria-hidden="true" /> Spin a random {r.label}
                </Link>
                <Link href="/meta" className="btn">
                  <BarChart3 className="h-4 w-4" aria-hidden="true" /> Tier list &amp; meta
                </Link>
              </div>
            </div>
          </div>
        </div>

        <section className="mb-12" aria-labelledby="abilities">
          <h2 id="abilities" className="headline text-4xl mb-6">{character.name} <span className={r.text}>abilities</span></h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {character.abilities.map((ability) => (
              <AbilityCard key={ability.id} ability={ability} color={r.hex} />
            ))}
          </div>
        </section>

        <section aria-labelledby="more">
          <h2 id="more" className="font-display text-2xl font-bold uppercase italic tracking-wide mb-4">More {r.label}s</h2>
          <ul className="flex flex-wrap gap-2">
            {sameRole.map(c => (
              <li key={c.slug}>
                <Link href={`/character/${c.slug}`} className="flex items-center gap-2 rounded-full border border-white/10 bg-ink-800/70 py-1 pl-1 pr-3 text-sm font-medium text-white/80 hover:border-white/25 hover:text-white">
                  <img src={c.thumb} alt="" loading="lazy" width={28} height={28} className="h-7 w-7 rounded-full object-cover" />
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function AbilityCard({ ability, color }: { ability: Ability; color: string }) {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-ink-800/60 p-4 shadow-lg">
      <div className="flex items-center mb-3">
        {ability.icon && (
          <div className="relative w-12 h-12 mr-4 flex-shrink-0 rounded-xl bg-ink-950 ring-1 ring-white/10">
            <Image
              src={ability.icon}
              alt=""
              fill
              className="object-contain p-1.5"
              sizes="48px"
            />
          </div>
        )}
        <div>
          <h3 className="font-bold text-lg leading-tight">{ability.name}</h3>
          <span className="text-xs font-bold uppercase tracking-wider" style={{ color }}>{ability.type}</span>
        </div>
      </div>

      <p className="text-white/70 leading-relaxed">{plainText(ability.description)}</p>

      {ability.additional_fields && Object.keys(ability.additional_fields).length > 0 && (
        <div className="border-t border-white/[0.08] pt-3 mt-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1 text-sm">
            {Object.entries(ability.additional_fields).map(([key, value]) => (
              <div key={key}>
                <span className="text-white/45">{key}: </span>
                <span className="text-white/80">{value}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
