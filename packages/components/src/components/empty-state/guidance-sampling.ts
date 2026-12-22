import type { WarEmptyStateSampling } from './reliability.js';

/** Selects up to limit entries, using random access only. */
export function getLimitedGuidance<T>(
  entries: readonly T[] | undefined,
  limit: number,
  mode: WarEmptyStateSampling,
): { entries: readonly T[]; omitted: number } {
  if (!entries || !Array.isArray(entries)) return { entries: [], omitted: 0 };
  const count = Math.min(entries.length, limit);
  if (count === entries.length) return { entries, omitted: 0 };
  if (mode !== 'uniform' || count < 2) {
    return {
      entries: entries.slice(0, count),
      omitted: entries.length - count,
    };
  }
  return {
    entries: Array.from(
      { length: count },
      (_, index) =>
        entries[Math.round((index * (entries.length - 1)) / (count - 1))] as T,
    ),
    omitted: entries.length - count,
  };
}
