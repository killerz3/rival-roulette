"use client";

import { useEffect, useState } from "react";
import { UrinalCard } from "./UrinalCard";
import { KnotCard } from "./KnotCard";
import { siteConfig } from "@/app/data/site";

/** From 4 January 2027, Knot or Not has every second day. Days are counted from 1 January 1970, as in the cards. */
const KNOT_FROM = 20822;
const FRAME = "rounded-2xl ring-1 ring-white/10 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.9)]";

/** A call-out for one of the maker's daily games, in a frame that matches the site, with a link to the others under it. */
export function UrinalCallout({ className = "" }: { className?: string }) {
  // Urinal until the browser knows what day it is, so that the server and the browser agree.
  const [day, setDay] = useState(0);
  useEffect(() => {
    const now = new Date();
    setDay(Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000));
  }, []);
  const knot = day >= KNOT_FROM && (day - KNOT_FROM) % 2 === 0;

  return (
    <section className={`w-full ${className}`}>
      {knot ? <KnotCard day={day} className={FRAME} /> : <UrinalCard className={FRAME} />}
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
