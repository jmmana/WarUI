/** Ranks between neighbours, numbers or strings, for `orderMode` `rank`. */

export type KanbanRank = number | string;

const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz';
const LONGEST = 32;

/** Returns a string that sorts strictly between two others (base 36). */
function getStringBetween(low: string, high: string | undefined): string {
  let prefix = '';
  let isBounded = high !== undefined;
  for (let at = 0; at <= LONGEST; at += 1) {
    const from = at < low.length ? DIGITS.indexOf(low[at]!) : 0;
    const to =
      isBounded && at < high!.length
        ? DIGITS.indexOf(high![at]!)
        : DIGITS.length;
    if (to - from > 1) return prefix + DIGITS[(from + to) >> 1];
    prefix += DIGITS[from];
    if (from < to) isBounded = false;
  }
  return prefix;
}

/** Returns the default rank between two neighbours; either may be missing. */
export function getRankBetween(
  low: KanbanRank | undefined,
  high: KanbanRank | undefined,
): KanbanRank {
  if (typeof low === 'string' || typeof high === 'string')
    return getStringBetween(
      String(low ?? ''),
      high === undefined ? undefined : String(high),
    );
  if (low === undefined) return high === undefined ? 1 : high - 1;
  return high === undefined ? low + 1 : (low + high) / 2;
}

/** Orders two ranks. */
export function getRankOrder(first: unknown, second: unknown): number {
  if (typeof first === 'number' && typeof second === 'number')
    return first - second;
  const [a, b] = [String(first), String(second)];
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Tells whether a rank sorts strictly between its neighbours. */
export function isRankBetween(
  rank: KanbanRank,
  low: KanbanRank | undefined,
  high: KanbanRank | undefined,
): boolean {
  return (
    (low === undefined || getRankOrder(low, rank) < 0) &&
    (high === undefined || getRankOrder(rank, high) < 0) &&
    String(rank).length <= LONGEST
  );
}
