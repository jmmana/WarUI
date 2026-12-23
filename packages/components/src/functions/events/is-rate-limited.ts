/**
 * Rate limit shared by activation guards (war-button `double-click-guard` and
 * `throttle-ms`). Weight: a few bytes.
 */

/** True while fewer than `interval` ms have passed since `last` (a `Date.now()` time). */
export function isRateLimited(last: number | undefined, interval: number): boolean {
  return interval > 0 && last !== undefined && Date.now() - last < interval;
}
