// Date helpers. All "calendar" dates are ISO strings yyyy-mm-dd in local time.

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseISODate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(iso: string, n: number): string {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + n);
  return toISODate(d);
}

export function diffDays(fromIso: string, toIso: string): number {
  const ms = parseISODate(toIso).getTime() - parseISODate(fromIso).getTime();
  return Math.round(ms / 86400000);
}

/** Real today shifted by the demo's day offset. */
export function demoToday(dayOffset: number): string {
  return addDays(toISODate(new Date()), dayOffset);
}

/** A timestamp "now" shifted by the demo offset. */
export function demoNow(dayOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  return d.toISOString();
}

export function fmtDate(iso: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }): string {
  const d = iso.length === 10 ? parseISODate(iso) : new Date(iso);
  return d.toLocaleDateString("en-GB", opts);
}

export function fmtWeekday(iso: string): string {
  return parseISODate(iso).toLocaleDateString("en-GB", { weekday: "short" });
}

export function timeAgo(iso: string, nowIso: string): string {
  const s = Math.max(0, (new Date(nowIso).getTime() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
}
