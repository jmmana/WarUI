/**
 * Pure paging, windowing and scroll-state helpers for WarDataList (area A06).
 * Nothing here touches the DOM, so every rule is unit-testable.
 */

export type WarDataListPagingMode = 'none' | 'pages' | 'loadMore' | 'infinite';

export type WarDataListScrollAlign = 'start' | 'center' | 'end' | 'auto';

export interface WarDataListScrollOptions {
  align?: WarDataListScrollAlign;
  behavior?: ScrollBehavior;
  offset?: number;
  highlight?: boolean;
}


export function pageCount(total: number, pageSize: number): number {
  if (!(pageSize > 0) || !(total > 0)) return 1;
  return Math.max(1, Math.ceil(total / pageSize));
}


/** Clamps a 1-based page number into the valid range. */
export function clampPage(
  page: number,
  total: number,
  pageSize: number,
): number {
  const count = pageCount(total, pageSize);
  if (!Number.isFinite(page)) return 1;
  return Math.min(count, Math.max(1, Math.trunc(page)));
}


export function pageSlice<T>(
  items: readonly T[],
  page: number,
  pageSize: number,
): T[] {
  if (!(pageSize > 0)) return [...items];
  const current = clampPage(page, items.length, pageSize);
  return items.slice((current - 1) * pageSize, current * pageSize);
}


export interface WarDataListPagerButton {
  type: 'page' | 'ellipsis';
  page?: number;
  current?: boolean;
}


/** Page buttons with ellipses, always showing first, last and a window around the current page. */
export function pagerButtons(
  current: number,
  count: number,
  maxButtons = 7,
): WarDataListPagerButton[] {
  const max = Math.max(5, Math.trunc(maxButtons));
  const page = (n: number): WarDataListPagerButton => ({
    type: 'page',
    page: n,
    current: n === current,
  });
  if (count <= max) return Array.from({ length: count }, (_, i) => page(i + 1));
  const window = max - 4;
  const lowest = 3;
  const highest = count - 1 - window;
  const start = Math.min(
    highest,
    Math.max(lowest, current - Math.floor(window / 2)),
  );
  const end = start + window - 1;
  const out: WarDataListPagerButton[] = [page(1)];
  out.push(start > 3 ? { type: 'ellipsis' } : page(2));
  for (let n = start; n <= end; n++) out.push(page(n));
  out.push(end < count - 2 ? { type: 'ellipsis' } : page(count - 1));
  out.push(page(count));
  return out;
}


export interface WarDataListRangeSummary {
  from: number;
  to: number;
  total: number;
}


export function rangeSummary(
  page: number,
  pageSize: number,
  total: number,
): WarDataListRangeSummary {
  if (!(total > 0)) return { from: 0, to: 0, total: 0 };
  const from = (page - 1) * pageSize + 1;
  return { from, to: Math.min(total, page * pageSize), total };
}


export function formatRangeSummary(
  summary: WarDataListRangeSummary,
  pattern = '{from}-{to} of {total}',
  locale?: string,
): string {
  const format = new Intl.NumberFormat(locale);
  return pattern
    .replace('{from}', format.format(summary.from))
    .replace('{to}', format.format(summary.to))
    .replace('{total}', format.format(summary.total));
}


/** Page size that keeps the first visible item on screen when the size changes. */
export function pageForFirstItem(
  firstIndex: number,
  newPageSize: number,
): number {
  return newPageSize > 0
    ? Math.floor(Math.max(0, firstIndex) / newPageSize) + 1
    : 1;
}


// ------------------------------------------------------------------ cursors

export interface WarDataListCursorHistory {
  cursors: unknown[];
  index: number;
}


export function cursorStart(): WarDataListCursorHistory {
  return { cursors: [undefined], index: 0 };
}


export function cursorForward(
  history: WarDataListCursorHistory,
  next: unknown,
): WarDataListCursorHistory {
  if (next === undefined || next === null) return history;
  const cursors = history.cursors.slice(0, history.index + 1);
  cursors.push(next);
  return { cursors, index: cursors.length - 1 };
}


export function cursorBackward(
  history: WarDataListCursorHistory,
): WarDataListCursorHistory {
  return { cursors: history.cursors, index: Math.max(0, history.index - 1) };
}


export function currentCursor(history: WarDataListCursorHistory): unknown {
  return history.cursors[history.index];
}
