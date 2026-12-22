export interface WarPaginationItem {
  type:
    | 'first'
    | 'previous'
    | 'page'
    | 'start-ellipsis'
    | 'end-ellipsis'
    | 'next'
    | 'last'
    /** The "Page X of Y" slot of the compact variant. */
    | 'summary';
  /** Target page of a control. */
  page?: number;
  /** First hidden page of an ellipsis. */
  fromPage?: number;
  /** Last hidden page of an ellipsis. */
  toPage?: number;
}

/** @exception default-path */
function whole(value: number, fallback: number, min: number): number {
  return Number.isFinite(value) ? Math.max(min, Math.floor(value)) : fallback;
}

/**
 * The page numbers and ellipses between the step controls. Constant time in
 * `count`: only the visible pages are generated.
 * @exception default-path
 */
export function paginationRange(
  page: number,
  count: number,
  siblingCount = 1,
  boundaryCount = 1,
  ellipsisMinGap = 2,
): WarPaginationItem[] {
  const siblings = whole(siblingCount, 1, 0);
  const boundary = whole(boundaryCount, 1, 0);
  const gap = whole(ellipsisMinGap, 2, 1);
  // The window keeps its width near the edges.
  const width = siblings * 2 + 1;
  const room = count - boundary * 2;
  const low = boundary + 1;
  let start = Math.max(
    low,
    Math.min(page - siblings, count - boundary - width),
  );
  let end = Math.min(
    count - boundary,
    Math.max(page + siblings, boundary + width + 1),
  );
  if (room <= width) [start, end] = [low, count - boundary];
  if (start - low < gap) start = low;
  if (count - boundary - end < gap) end = count - boundary;

  const items: WarPaginationItem[] = [];
  const pages = (from: number, to: number) => {
    for (let n = from; n <= to; n++) items.push({ type: 'page', page: n });
  };
  pages(1, Math.min(boundary, count));
  if (start > low)
    items.push({ type: 'start-ellipsis', fromPage: low, toPage: start - 1 });
  pages(Math.max(start, low), end);
  if (end < count - boundary)
    items.push({
      type: 'end-ellipsis',
      fromPage: end + 1,
      toPage: count - boundary,
    });
  pages(Math.max(count - boundary + 1, boundary + 1), count);
  return items;
}
