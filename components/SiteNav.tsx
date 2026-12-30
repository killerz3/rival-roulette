"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS, Logo } from "./Logo";

export function SiteNav() {
  const pathname = usePathname() || "/";
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/") || (href === "/characters" && pathname.startsWith("/character/"));

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-ink-950/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center gap-1 sm:gap-3 px-3 py-2 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2 pr-1" aria-label="Rival Roulette home">
          <Logo className="h-8 w-8" />
          <span className="hidden font-display text-xl font-extrabold uppercase italic tracking-tight sm:inline">
            Rival<span className="text-gold">Roulette</span>
          </span>
        </Link>
        <nav aria-label="Main" className="-mr-3 min-w-0 flex-1 overflow-x-auto sm:mr-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <ul className="flex w-max items-center gap-1 pr-3 sm:ml-auto sm:pr-0">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href} className={item.href === "/" ? "max-[480px]:hidden" : undefined}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative block rounded-lg px-2 py-2 text-[13px] font-semibold max-[400px]:px-1.5 sm:px-3 sm:text-sm transition-colors ${
                      active ? "text-white" : "text-white/60 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    {item.short ? (
                      <>
                        <span className="sm:hidden">{item.short}</span>
                        <span className="hidden sm:inline">{item.label}</span>
                      </>
                    ) : (
                      item.label
                    )}
                    {(item.href === "/meta" || item.href === "/play") && !active && (
                      <>
                        <span className="absolute right-0.5 top-1.5 h-1.5 w-1.5 rounded-full bg-crimson sm:hidden" aria-hidden="true" />
                        <span className="ml-1 hidden rounded bg-crimson px-1 py-px align-[2px] text-[9px] font-bold uppercase tracking-wide text-white sm:inline">New</span>
                      </>
                    )}
                    {active && <span className="absolute inset-x-2 sm:inset-x-3 -bottom-[9px] h-[3px] rounded-full bg-gold shadow-[0_0_12px_rgba(255,197,61,0.8)]" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
