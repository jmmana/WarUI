/** Grid-wide column filter logic: AND (default) or OR across columns. */
export function createGridFilterLogic(
  initial: 'and' | 'or' = 'and',
  onFilterLogicChange?: (l: 'and' | 'or') => void,
) {
  let logic = initial;
  return {
    get logic() {
      return logic;
    },
    setFilterLogic(next: 'and' | 'or') {
      if (next === logic) return;
      logic = next;
      onFilterLogicChange?.(next);
    },
    apply<T>(rows: readonly T[], tests: readonly ((row: T) => boolean)[]): T[] {
      if (!tests.length) return [...rows];
      return rows.filter((r) =>
        logic === 'and' ? tests.every((t) => t(r)) : tests.some((t) => t(r)),
      );
    },
  };
}
