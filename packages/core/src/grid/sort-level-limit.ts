export interface SortLevel {
  readonly columnId: string;
  readonly direction: 'asc' | 'desc';
  /** Locked levels are never evicted. */
  readonly locked?: boolean;
}

export interface SortLevelOptions {
  readonly max: number;
  /** reject keeps the current levels. evict-oldest drops the oldest unlocked level. */
  readonly policy?: 'reject' | 'evict-oldest';
}

export interface SortLevelResult {
  readonly levels: SortLevel[];
  readonly added: boolean;
  readonly evicted?: string;
  /** Set when the level could not be added, for the announcement and onSortLimitReached. */
  readonly limitReached?: { max: number; message: string };
}

export function addSortLevel(
  levels: readonly SortLevel[],
  level: SortLevel,
  options: SortLevelOptions,
): SortLevelResult {
  const existing = levels.findIndex((l) => l.columnId === level.columnId);
  if (existing >= 0) {
    const next = [...levels];
    next[existing] = { ...levels[existing], ...level };
    return { levels: next, added: false };
  }
  const max = Math.max(0, options.max);
  if (levels.length < max) return { levels: [...levels, level], added: true };
  const reject = (): SortLevelResult => ({
    levels: [...levels],
    added: false,
    limitReached: {
      max,
      message: `Sorting is limited to ${max} ${max === 1 ? 'level' : 'levels'}.`,
    },
  });
  if ((options.policy ?? 'reject') === 'reject' || max === 0) return reject();
  const victim = levels.findIndex((l) => !l.locked);
  if (victim < 0) return reject();
  const next = levels.filter((_, i) => i !== victim);
  next.push(level);
  return { levels: next, added: true, evicted: levels[victim]!.columnId };
}
