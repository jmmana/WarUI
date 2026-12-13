/** Tiny ISO-date helpers shared by the range tooling modules (UTC arithmetic, no time zones). */

export interface IsoRange {
  start?: string;
  end?: string;
}

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

export function parseIso(value: unknown): number | undefined {
  if (typeof value !== 'string') return undefined;
  const m = ISO.exec(value);
  if (!m) return undefined;
  const t = Date.UTC(+m[1]!, +m[2]! - 1, +m[3]!);
  return toIso(t) === value ? t : undefined;
}

export function toIso(time: number): string {
  return new Date(time).toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  return toIso((parseIso(iso) ?? 0) + days * 86400000);
}

export function addMonths(iso: string, months: number): string {
  const d = new Date(parseIso(iso) ?? 0);
  return toIso(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, 1));
}

export function daysBetween(a: string, b: string): number {
  return Math.round(((parseIso(b) ?? 0) - (parseIso(a) ?? 0)) / 86400000);
}

export function orderRange(a: string, b: string): IsoRange {
  return a <= b ? { start: a, end: b } : { start: b, end: a };
}
