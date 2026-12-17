import { bigPageItems, bigRange, type BigNumeric, type BigRange } from './pagination-bigint.js';
import type { WarPaginationSource } from './pagination-types.js';
import type { PaginationHost } from './pagination-host.js';
import type { WarPagination } from './war-pagination.js';

/** Executes toIndex for WarPagination. */
export function toIndex(host: PaginationHost, page: number): number {
  return page - 1 + host.indexBase;
}

/** Executes fromIndex for WarPagination. */
export function fromIndex(host: PaginationHost, index: number): number {
  return index - host.indexBase + 1;
}

/** Executes goToIndex for WarPagination. */
export function goToIndex(host: PaginationHost, index: number, source: WarPaginationSource = 'api'): boolean {
  return host.goTo(host.fromIndex(index), source);
}

/** Executes resetCursorHistory for WarPagination. */
export function resetCursorHistory(host: PaginationHost): void {
  host.cursors.clear();
  host.emit('cursor-change', { history: [], reason: 'reset' });
}

/** Executes trimCursors for WarPagination. */
export function trimCursors(host: PaginationHost): void {
  const max = host.maxCursorHistory;
  if (max === undefined || max < 0) return;
  const pages = [...host.cursors.keys()].sort((a, b) => a - b);
  for (const page of pages.slice(0, Math.max(0, pages.length - max)))
    host.cursors.delete(page);
}

/** Executes getBigRange for WarPagination. */
export function getBigRange(host: PaginationHost): BigRange {
  return bigRange(
    host.bigPage ?? 1n,
    host.bigPageSize ?? host.rowsPerPage,
    host.bigTotal ?? 0n,
  );
}

/** Executes getBigPageItems for WarPagination. */
export function getBigPageItems(host: PaginationHost): (bigint | null)[] {
  const { page, pageCount } = host.getBigRange();
  return bigPageItems(page, pageCount, BigInt(host.siblingCount));
}

/** Executes goToBig for WarPagination. */
export function goToBig(host: PaginationHost, page: BigNumeric): boolean {
  const before = host.getBigRange();
  const after = bigRange(page, before.pageSize, before.totalItems);
  if (after.page === before.page) return false;
  host.bigPage = after.page;
  host.emit('big-page-change', {
    page: after.page,
    previousPage: before.page,
    pageCount: after.pageCount,
  });
  return true;
}
