const cellText = (v: unknown): string =>
  typeof v === 'string'
    ? v
    : v === null || v === undefined
      ? ''
      : JSON.stringify(v);

/** Find without filtering: collects matches over all cells and cycles through them. */
export function createGridFinder<T extends Record<string, unknown>>(
  rows: readonly T[],
  columns: readonly string[],
) {
  let matches: { row: number; column: string }[] = [];
  let current = -1;
  return {
    findInGrid(text: string) {
      const q = text.toLowerCase();
      matches = q
        ? rows.flatMap((r, row) =>
            columns
              .filter((c) => cellText(r[c]).toLowerCase().includes(q))
              .map((column) => ({ row, column })),
          )
        : [];
      current = matches.length ? 0 : -1;
      return matches.length;
    },
    nextMatch: () =>
      (current = matches.length ? (current + 1) % matches.length : -1),
    previousMatch: () =>
      (current = matches.length
        ? (current - 1 + matches.length) % matches.length
        : -1),
    get active() {
      return matches[current];
    },
    visibleRowCount: rows.length,
  };
}
