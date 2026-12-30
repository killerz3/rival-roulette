/** Up/down change in percentage points vs the previous snapshot. */
export function MetaDelta({ value, invert = false, className = "" }: { value: number | null; invert?: boolean; className?: string }) {
  if (value === null) return <span className={`text-white/30 ${className}`}>no prev.</span>;
  if (Math.abs(value) < 0.005) return <span className={`text-white/40 ${className}`}>±0.00</span>;
  const up = value > 0;
  const good = invert ? !up : up;
  return (
    <span className={`inline-flex items-center gap-0.5 font-semibold tabular-nums ${good ? "text-strategist" : "text-crimson-400"} ${className}`}>
      <span aria-hidden="true">{up ? "▲" : "▼"}</span>
      <span className="sr-only">{up ? "up" : "down"}</span>
      {Math.abs(value).toFixed(2)}
    </span>
  );
}
