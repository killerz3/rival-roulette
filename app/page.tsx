import Link from "next/link";
import { processHeroData, toWheelCharacter } from "@/lib/process-data";
import { ROLE_ORDER, roleMeta } from "@/lib/roles";
import { RouletteApp } from "@/components/home/RouletteApp";
import { UrinalCallout } from "@/components/UrinalCallout";
import { pageMetadata, jsonLd, absoluteUrl } from "@/lib/seo";
import { siteConfig } from "./data/site";
import { Swords, Users, LayoutGrid, BarChart3, Gamepad2 } from "lucide-react";

export const metadata = pageMetadata({
  title: "Marvel Rivals Random Hero Picker — Rival Roulette",
  description:
    "Can't decide who to play? Spin a random Marvel Rivals hero in one tap. Filter by Vanguard, Duelist or Strategist, pick your own hero pool, or randomize a whole party. Free, no sign-up.",
  path: "/",
});

const FAQ = [
  {
    q: "How does the Marvel Rivals random hero picker work?",
    a: "Press Spin The Wheel and Rival Roulette picks one hero at random from your pool. Every hero in the pool has the same chance. Use the role filter to spin only Vanguards, Duelists or Strategists, or switch to the custom filter to choose exactly which heroes can come up.",
  },
  {
    q: "Is every Marvel Rivals hero on the wheel?",
    a: "Yes. The hero list is refreshed every week, so new heroes are added to the roulette, the character gallery and the meta stats shortly after they arrive in the game.",
  },
  {
    q: "Can I randomize heroes for my whole team?",
    a: "Use the Party Randomizer: choose 2 to 6 players, optionally lock each player to a role, and spin once to give everyone a different hero.",
  },
];

export default function Home() {
  const all = processHeroData();
  const characters = all.map(toWheelCharacter);
  const counts = ROLE_ORDER.map(r => ({ role: r, n: all.filter(c => c.role === r).length }));

  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: siteConfig.name,
      alternateName: "Marvel Rivals Roulette",
      url: absoluteUrl("/"),
      description: siteConfig.description,
      applicationCategory: "GameApplication",
      operatingSystem: "Any (web browser)",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      about: { "@type": "VideoGame", name: "Marvel Rivals" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  const links = [
    { href: "/challenges", label: "Try Challenges", icon: Swords },
    { href: "/characters", label: "Character Gallery", icon: LayoutGrid },
    { href: "/party", label: "Party Randomizer", icon: Users },
    { href: "/meta", label: "Hero Meta", icon: BarChart3 },
    { href: "/play", label: "Ability Quiz", icon: Gamepad2 },
  ];

  return (
    <div className="text-white pb-10 md:pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <div className="max-w-6xl mx-auto px-4 pt-10 sm:pt-14 pb-8 sm:px-6 lg:px-8">
        <header className="mb-10 text-center">
          <p className="eyebrow">Random hero picker · {all.length} heroes</p>
          <h1 className="headline mt-2 text-[3.4rem] sm:text-7xl lg:text-8xl">
            <span className="text-white">Marvel Rivals</span>{" "}
            <span className="text-gradient pr-2">Roulette</span>
          </h1>
          <p className="text-lg text-white/65 mt-3 max-w-xl mx-auto">
            Randomly select your next Marvel Rivals character! Spin across every{" "}
            {counts.map((c, i) => (
              <span key={c.role}>
                <span className={`font-semibold ${roleMeta(c.role).text}`}>{roleMeta(c.role).label}</span>
                {i < counts.length - 2 ? ", " : i === counts.length - 2 ? " and " : ""}
              </span>
            ))}
            , or build your own pool.
          </p>
          <nav aria-label="Rival Roulette tools" className="mt-6 flex justify-center flex-wrap gap-2">
            {links.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} className="btn">
                <Icon className="h-4 w-4 text-gold" aria-hidden="true" />
                {label}
              </Link>
            ))}
          </nav>
        </header>

        <RouletteApp characters={characters} />

        <UrinalCallout />

        <section className="mt-16 grid gap-8 md:grid-cols-[1fr_1.3fr]" aria-labelledby="how">
          <div>
            <h2 id="how" className="headline text-3xl sm:text-4xl">How to pick a random <span className="text-gold">Marvel Rivals</span> hero</h2>
            <p className="mt-3 text-white/60 leading-relaxed">
              Stuck in hero select, bored of your main, or looking for a fun challenge with friends? Rival Roulette spins
              a fair, random pick from the full Marvel Rivals roster: {counts.map(c => `${c.n} ${roleMeta(c.role).label}s`).join(", ")}.
              Check the <Link href="/meta" className="text-gold hover:underline">current meta</Link> to spin only the strongest picks,
              or test your knowledge in the <Link href="/play" className="text-gold hover:underline">ability quiz</Link>.
            </p>
          </div>
          <dl className="space-y-3">
            {FAQ.map(f => (
              <div key={f.q} className="card p-4">
                <dt className="font-semibold text-white">{f.q}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-white/60">{f.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
