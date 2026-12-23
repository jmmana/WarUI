
/** Gets count. */
export function getCount(value: unknown, fallback: number, min = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(min, Math.floor(n)) : fallback;
}
