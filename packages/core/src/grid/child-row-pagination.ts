export interface PageRow {
  readonly id: string;
  /** Top-level rows have depth 0. Children and detail rows follow their parent. */
  readonly depth: number;
}

export type PaginationCount = 'topLevel' | 'allRows';

/** Splits visible rows into pages. Top-level mode keeps each parent with its descendants. */
export function paginateRows(
  rows: readonly PageRow[],
  pageSize: number,
  paginationCount: PaginationCount = 'allRows',
): PageRow[][] {
  const size = Math.max(1, pageSize);
  const pages: PageRow[][] = [];
  if (paginationCount === 'allRows') {
    for (let i = 0; i < rows.length; i += size)
      pages.push(rows.slice(i, i + size));
    return pages;
  }
  let current: PageRow[] = [];
  let tops = 0;
  for (const row of rows) {
    if (row.depth === 0) {
      if (tops === size) {
        pages.push(current);
        current = [];
        tops = 0;
      }
      tops++;
    }
    current.push(row);
  }
  if (current.length) pages.push(current);
  return pages;
}

export function paginationTotals(
  rows: readonly PageRow[],
  pageSize: number,
  paginationCount: PaginationCount,
) {
  const counted =
    paginationCount === 'topLevel'
      ? rows.filter((r) => r.depth === 0).length
      : rows.length;
  return {
    total: counted,
    pageCount: Math.max(1, Math.ceil(counted / Math.max(1, pageSize))),
  };
}
