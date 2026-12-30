import { processHeroData, toWheelCharacter } from "@/lib/process-data";
import { PartyApp } from "@/components/party/PartyApp";
import { UrinalCallout } from "@/components/UrinalCallout";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";

export const metadata = pageMetadata({
  title: "Marvel Rivals Team Randomizer — Random Heroes for Your Party | Rival Roulette",
  description:
    "Randomize Marvel Rivals heroes for your whole squad. Pick 2 to 6 players, lock roles per player, and spin once to give everyone a different hero.",
  path: "/party",
});

export default function PartyPage() {
  const characters = processHeroData().map(toWheelCharacter);
  return (
    <div className="text-white pb-10 md:pb-16">
      <div className="max-w-7xl mx-auto px-4 pt-10 sm:pt-14 pb-8 sm:px-6 lg:px-8">
        <header className="mb-10 text-center">
          <p className="eyebrow">Squad up · 2–6 players</p>
          <h1 className="headline mt-2 text-6xl sm:text-7xl">
            Party <span className="text-gradient pr-2">Randomizer</span>
          </h1>
          <p className="text-lg text-white/65 mt-3">
            Spin multiple wheels together and get unique characters for each player!
          </p>
          <div className="mt-5">
            <Link href="/" className="btn">
              ← Back to Home
            </Link>
          </div>
        </header>

        <PartyApp characters={characters} />

        <UrinalCallout className="mt-8" />
      </div>
    </div>
  );
}
