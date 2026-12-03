/** Timing and group helpers of WarSkeleton; no DOM access, so they are easy to test. */

export const DEFAULT_FADE_MS = 150;
export const MAX_COUNT = 50;
export const MAX_LINES = 20;
export const SHIMMER_PERIOD_MS = 1600;

const EPOCH = Date.now();

/** Non-negative whole milliseconds; anything invalid becomes `fallback`. */
export function sanitizeMs(value: unknown, fallback = 0): number {
  const n =
    typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  return typeof n === 'number' && Number.isFinite(n) && n >= 0
    ? Math.floor(n)
    : fallback;
}

/** Whole number in `1..max`; anything invalid becomes `fallback`. */
export function sanitizeCount(
  value: unknown,
  max: number,
  fallback = 1,
): number {
  const n =
    typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (typeof n !== 'number' || !Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(1, Math.floor(n)));
}

const LENGTH = /^\d*\.?\d+(px|rem|em|%|ch|vw|vh|vmin|vmax)$/;

/** A CSS length: bare numbers mean pixels, unsafe or unknown values are dropped. */
export function sanitizeLength(value: unknown): string | undefined {
  if (typeof value === 'number')
    return Number.isFinite(value) && value >= 0 ? `${value}px` : undefined;
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  if (/^\d*\.?\d+$/.test(text)) return `${text}px`;
  return LENGTH.test(text) ? text : undefined;
}

/** Negative animation delay that puts every grouped skeleton in the same shimmer phase. */
export function sharedPhase(now = Date.now()): string {
  return `-${(now - EPOCH) % SHIMMER_PERIOD_MS}ms`;
}

/** Skeletons that share a `group` name, keyed by that name. */
const groups = new Map<string, Set<object>>();

export function joinGroup<T extends object>(name: string, member: T): void {
  let set = groups.get(name);
  if (!set) groups.set(name, (set = new Set()));
  set.add(member);
}

export function leaveGroup(name: string, member: object): void {
  const set = groups.get(name);
  if (!set) return;
  set.delete(member);
  if (!set.size) groups.delete(name);
}

export function peersOf<T extends object>(name: string, member: T): T[] {
  return [...(groups.get(name) ?? [])].filter((peer) => peer !== member) as T[];
}
