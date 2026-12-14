export interface RollingSelectionOptions {
  readonly maxSelectedRows: number;
  readonly selectionOverflow?: 'reject' | 'rolling';
  /** Locked keys are neither evicted nor deselected by overflow. */
  readonly isLocked?: (key: string) => boolean;
  readonly onSelectionLimit?: (info: {
    key: string;
    max: number;
    policy: string;
  }) => void;
}

export interface RollingSelection {
  /** Selection order, oldest first. */
  readonly keys: () => readonly string[];
  select(key: string): { ok: boolean; evicted?: string; limit?: boolean };
  deselect(key: string): boolean;
  /** Selects as many keys as the cap allows. */
  selectAll(keys: readonly string[]): readonly string[];
  clear(): void;
}

export function createRollingSelection(
  options: RollingSelectionOptions,
): RollingSelection {
  let keys: string[] = [];
  const max = Math.max(0, options.maxSelectedRows);
  const policy = options.selectionOverflow ?? 'reject';
  const limit = (key: string) => {
    options.onSelectionLimit?.({ key, max, policy });
    return { ok: false, limit: true };
  };
  const select: RollingSelection['select'] = (key) => {
    if (keys.includes(key)) return { ok: true };
    if (keys.length < max) {
      keys.push(key);
      return { ok: true };
    }
    if (policy === 'reject' || max === 0) return limit(key);
    const victim = keys.find((k) => !options.isLocked?.(k));
    if (victim === undefined) return limit(key);
    keys = keys.filter((k) => k !== victim);
    keys.push(key);
    return { ok: true, evicted: victim };
  };
  return {
    keys: () => keys,
    select,
    deselect(key) {
      if (!keys.includes(key) || options.isLocked?.(key)) return false;
      keys = keys.filter((k) => k !== key);
      return true;
    },
    selectAll(all) {
      for (const k of all) if (!select(k).ok && policy === 'reject') break;
      return keys;
    },
    clear() {
      keys = keys.filter((k) => options.isLocked?.(k));
    },
  };
}
