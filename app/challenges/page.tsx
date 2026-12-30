import Link from "next/link";
import { ChallengesApp } from "@/components/challenges/ChallengesApp";
import { challenges } from "@/app/data/challenges";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Marvel Rivals Challenges — Random Match Challenge Generator | Rival Roulette",
  description: `Get a random Marvel Rivals challenge for your next match: ${challenges.length} damage, healing, elimination and ability challenges from easy to impossible.`,
  path: "/challenges",
});

export default function Challenges() {
  return (
    <div className="text-white">
      <div className="max-w-6xl mx-auto px-4 pt-10 sm:pt-14 pb-20 sm:px-6 lg:px-8">
        <header className="mb-10 text-center">
          <p className="eyebrow">{challenges.length} challenges · easy to impossible</p>
          <h1 className="headline mt-2 text-6xl sm:text-7xl">
            Marvel Rivals <span className="text-gradient pr-2">Challenges</span>
          </h1>
          <p className="text-lg text-white/65 mt-3">
            Get a random challenge to complete in your next match!
          </p>
        </header>

        <div className="mb-6 text-center">
          <Link href="/" className="btn mb-6">
            ← Back to Character Roulette
          </Link>
        </div>

        <ChallengesApp />
      </div>
    </div>
  );
}
