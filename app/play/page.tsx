import Link from "next/link";
import { quizPool } from "@/lib/process-data";
import { KitCheck } from "@/components/play/KitCheck";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Marvel Rivals Ability Quiz — Kit Check | Rival Roulette",
  description:
    "Whose ability is this? Guess the Marvel Rivals hero from an ability icon and name. 10 quick rounds, four choices each, best score and streak saved. Free, works great on phones.",
  path: "/play",
});

export default function PlayPage() {
  const { heroes, abilities } = quizPool();
  return (
    <div className="text-white">
      <div className="max-w-6xl mx-auto px-4 pt-8 sm:pt-12 pb-20 sm:px-6 lg:px-8">
        <header className="mb-6 text-center">
          <p className="eyebrow">Mini game · 10 rounds</p>
          <h1 className="headline mt-1 text-6xl sm:text-7xl">
            Kit <span className="text-gradient pr-2">Check</span>
          </h1>
          <p className="text-base text-white/65 mt-2 max-w-lg mx-auto">
            Whose ability is this? Name the Marvel Rivals hero behind each ability from {heroes.length} heroes and{" "}
            {abilities.length} abilities.
          </p>
        </header>

        <KitCheck heroes={heroes} abilities={abilities} />

        <p className="mt-8 text-center text-sm text-white/50">
          Brush up in the <Link href="/characters" className="text-gold hover:underline">character gallery</Link>, or let the{" "}
          <Link href="/" className="text-gold hover:underline">roulette</Link> pick your next hero.
        </p>
      </div>
    </div>
  );
}
