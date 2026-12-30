import { UrinalCard } from "./UrinalCard";
import { siteConfig } from "@/app/data/site";

/** The Urinal call-out in a frame that matches the site, with a link to the maker's other games under it. */
export function UrinalCallout({ className = "" }: { className?: string }) {
  return (
    <section className={`w-full ${className}`}>
      <UrinalCard className="rounded-2xl ring-1 ring-white/10 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.9)]" />
      <p className="mt-3 text-center text-sm md:text-right">
        <a
          href={siteConfig.gamesUrl}
          target="_blank"
          rel="noopener"
          className="font-semibold text-white/60 underline-offset-4 transition-colors hover:text-gold hover:underline"
        >
          More small daily games →
        </a>
      </p>
    </section>
  );
}
