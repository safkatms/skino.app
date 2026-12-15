const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** "20260131_20260206" → "Jan 31 – Feb 6, 2026" */
export function formatWeekRange(weekKey: string): string {
  const [s, e] = weekKey.split("_");
  if (!s || !e) return weekKey;
  const sd = new Date(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8));
  const ed = new Date(+e.slice(0, 4), +e.slice(4, 6) - 1, +e.slice(6, 8));
  const sm = MONTHS_SHORT[sd.getMonth()];
  const em = MONTHS_SHORT[ed.getMonth()];
  const sy = sd.getFullYear();
  const ey = ed.getFullYear();
  if (sy === ey && sm === em) return `${sm} ${sd.getDate()} – ${ed.getDate()}, ${sy}`;
  if (sy === ey) return `${sm} ${sd.getDate()} – ${em} ${ed.getDate()}, ${sy}`;
  return `${sm} ${sd.getDate()}, ${sy} – ${em} ${ed.getDate()}, ${ey}`;
}

/** Local Date → "YYYY-MM-DD" */
export function toYmd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** "YYYY-MM-DD" → local Date (midnight) */
export function fromYmd(ymd: string): Date {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** "2026-02-03" → "Feb 3, 2026" */
export function formatYmd(ymd: string): string {
  const d = fromYmd(ymd);
  return `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

/** "20260131_20260206" → "Jan 31 – Feb 6" (no year). */
export function formatWeekShort(weekKey: string): string {
  const [s, e] = weekKey.split("_");
  if (!s || !e) return weekKey;
  const sd = new Date(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8));
  const ed = new Date(+e.slice(0, 4), +e.slice(4, 6) - 1, +e.slice(6, 8));
  const sm = MONTHS_SHORT[sd.getMonth()];
  const em = MONTHS_SHORT[ed.getMonth()];
  if (sm === em) return `${sm} ${sd.getDate()} – ${ed.getDate()}`;
  return `${sm} ${sd.getDate()} – ${em} ${ed.getDate()}`;
}

/** "20260131_20260206" → "Jan 31" (start date only, for chart axis labels). */
export function formatWeekStart(weekKey: string): string {
  const [s] = weekKey.split("_");
  if (!s) return weekKey;
  const sd = new Date(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8));
  return `${MONTHS_SHORT[sd.getMonth()]} ${sd.getDate()}`;
}
