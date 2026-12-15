/** "৳12,345" (decimals = 0) or "৳12,345.00" (decimals = 2). */
export function formatCurrency(v: number | null | undefined = 0, opts: { decimals?: number } = {}): string {
  const decimals = opts.decimals ?? 0;
  const n = v ?? 0;
  return `৳${n.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

/** "৳950", "৳12.5k", "৳1.2M" — for chart axes and tight tiles. */
export function formatCompact(v: number | string | null | undefined): string {
  const n = Number(v ?? 0);
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  const trim = (x: number) => x.toFixed(1).replace(/\.0$/, "");
  if (abs >= 1_000_000) return `${sign}৳${trim(abs / 1_000_000)}M`;
  if (abs >= 1_000) return `${sign}৳${trim(abs / 1_000)}k`;
  return `${sign}৳${Math.round(abs)}`;
}

/** Rounded percent change, or null when there is no meaningful baseline. */
export function pctChange(curr: number | null | undefined, prev: number | null | undefined): number | null {
  if (curr == null || prev == null || prev <= 0) return null;
  return Math.round(((curr - prev) / prev) * 100);
}
