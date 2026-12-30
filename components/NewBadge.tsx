"use client";

import { useEffect, useState } from "react";

const DAY = 86400000;

/** "NEW" tag for a hero added in the last `days` days. Checked in the browser so it expires without a rebuild. */
export function NewBadge({ added, days = 21, className = "" }: { added?: string; days?: number; className?: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!added) return;
    const t = Date.parse(added);
    setShow(!Number.isNaN(t) && Date.now() < t + days * DAY);
  }, [added, days]);
  if (!show) return null;
  return (
    <span className={`rounded-md bg-crimson px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-[0_0_12px_rgba(255,61,85,0.6)] ${className}`}>
      New
    </span>
  );
}
