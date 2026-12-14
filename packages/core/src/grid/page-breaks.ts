export type PageBreaks<T> =
  readonly number[] | ((row: T, previous: T) => boolean);

/** Splits rows into variable-size pages from a list of sizes or a break predicate. Empty pages are skipped. */
export function paginateWithBreaks<T>(
  rows: readonly T[],
  pageBreaks: PageBreaks<T>,
): T[][] {
  const pages: T[][] = [];
  if (typeof pageBreaks === 'function') {
    let current: T[] = [];
    rows.forEach((row, i) => {
      if (i > 0 && pageBreaks(row, rows[i - 1]!)) {
        pages.push(current);
        current = [];
      }
      current.push(row);
    });
    if (current.length) pages.push(current);
    return pages;
  }
  let at = 0;
  for (const size of pageBreaks) {
    if (size > 0 && at < rows.length) pages.push(rows.slice(at, at + size));
    at += Math.max(0, size);
  }
  if (at < rows.length) pages.push(rows.slice(at));
  return pages;
}

export function pageLabels<T>(
  pages: readonly (readonly T[])[],
  pageLabel: (pageIndex: number, firstRow: T) => string,
): string[] {
  return pages.map((p, i) => pageLabel(i, p[0]!));
}
