import Link from "next/link";
import { NAV_ITEMS, Logo } from "./Logo";
import { siteConfig } from "@/app/data/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-white/[0.06] bg-ink-950/60 py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-[1.4fr_1fr]">
          <div>
            <div className="flex items-center gap-2">
              <Logo className="h-7 w-7" />
              <h2 className="font-display text-2xl font-extrabold uppercase italic tracking-tight">
                Rival<span className="text-gold">Roulette</span>
              </h2>
            </div>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/55">
              The random hero picker for Marvel Rivals players. Spin across every Vanguard, Duelist and Strategist, build
              your own hero pool, randomize a full party, take on a challenge, or check which heroes are winning the
              current meta. Rival Roulette is a fan-made tool and is not affiliated with Marvel or NetEase Games.
            </p>
          </div>
          <div className="flex flex-col gap-4 md:items-end">
            <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-white/70 md:justify-end">
              {NAV_ITEMS.map((i) => (
                <li key={i.href}>
                  <Link href={i.href} className="hover:text-gold">
                    {i.label}
                  </Link>
                </li>
              ))}
              <li>
                <a href={siteConfig.gamesUrl} target="_blank" rel="noopener" className="hover:text-gold">
                  More games ↗
                </a>
              </li>
            </ul>
            <div className="text-sm text-white/50 md:text-right">
              <p>Created by Shubhveer Singh Chaudhary</p>
              <a href="https://github.com/killerz3" target="_blank" rel="noopener noreferrer" className="text-gold/80 hover:text-gold">
                @killerz3 on GitHub
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
