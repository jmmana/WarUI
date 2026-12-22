/** The time window of an item; only the panel feature checks it. */
/** True while the moment lies inside the optional window. */
export function isMegaInWindow(
  now: number,
  from: string | undefined,
  until: string | undefined,
): boolean {
  const start = from ? Date.parse(from) : -Infinity;
  const end = until ? Date.parse(until) : Infinity;
  return now >= start && now <= end;
}
