export type WarGridValueCacheExpiry = 'rowChange' | 'anyChange' | 'manual';

/** Cache for value getters: at most one computation per row and column until expiry. */
export function createGridValueCache(
  expireOn: WarGridValueCacheExpiry = 'rowChange',
) {
  const cache = new Map<string, unknown>();
  let computed = 0;
  const key = (rowId: string, colId: string) => `${rowId}\u0000${colId}`;
  return {
    get(rowId: string, colId: string, getter: () => unknown): unknown {
      const k = key(rowId, colId);
      if (cache.has(k)) return cache.get(k);
      computed++;
      const v = getter();
      cache.set(k, v);
      return v;
    },
    onRowChange(rowId: string) {
      if (expireOn === 'manual') return;
      if (expireOn === 'anyChange') return cache.clear();
      for (const k of [...cache.keys()])
        if (k.startsWith(`${rowId}\u0000`)) cache.delete(k);
    },
    onAnyChange() {
      if (expireOn === 'anyChange') cache.clear();
    },
    clearValueCache(rowIds?: readonly string[]) {
      if (!rowIds) return cache.clear();
      for (const k of [...cache.keys()])
        if (rowIds.some((r) => k.startsWith(`${r}\u0000`))) cache.delete(k);
    },
    get computed() {
      return computed;
    },
  };
}
