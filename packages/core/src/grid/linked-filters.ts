/** Links a selection in a source view to a filter in a target view. */
export function createGridFilterLink<
  T extends Record<string, unknown>,
>(options: { sourceField: string; targetColumn: string }) {
  let filter: { column: string; values: unknown[] } | undefined;
  return {
    mapSelectionToFilter(selected: readonly T[]) {
      const values = [...new Set(selected.map((r) => r[options.sourceField]))];
      filter = values.length
        ? { column: options.targetColumn, values }
        : undefined;
      return filter;
    },
    clearLinkedFilter() {
      filter = undefined;
    },
    get current() {
      return filter;
    },
  };
}
