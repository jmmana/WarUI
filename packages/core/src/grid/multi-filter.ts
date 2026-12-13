export interface WarGridChildFilter {
  readonly id: string;
  readonly test: (value: unknown) => boolean;
}

/** Several filters on one column combined with AND or OR; disabled children are skipped. */
export function createGridMultiFilter(
  children: readonly WarGridChildFilter[],
  logic: 'and' | 'or' = 'and',
) {
  const disabled = new Set<string>();
  return {
    setEnabled(id: string, enabled: boolean) {
      if (enabled) disabled.delete(id);
      else disabled.add(id);
    },
    test(value: unknown): boolean {
      const active = children.filter((c) => !disabled.has(c.id));
      if (!active.length) return true;
      return logic === 'and'
        ? active.every((c) => c.test(value))
        : active.some((c) => c.test(value));
    },
  };
}
