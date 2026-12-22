import { paginationRange, type WarPaginationItem } from './pagination-items.js';
import { precisionWarning, toBig } from './pagination-bigint.js';
import { getPageRange } from './pagination-data.js';
import type { WarPaginationState, WarPaginationRangeInfo, WarPaginationBreakpoint } from './pagination-types.js';
import type { PaginationHost } from './pagination-host.js';

/** Handles onViewport callback for WarPagination. */
export function onViewport(host: PaginationHost): void {
  if (host.breakpointTarget === 'viewport' && host.breakpoints)
    host.requestUpdate();
}

/** Computes activeBreakpoint for WarPagination. @exception default-path */
export function activeBreakpoint(host: PaginationHost): WarPaginationBreakpoint | undefined {
  const width =
    host.breakpointTarget === 'viewport' ? window.innerWidth : host.width;
  if (!(width > 0)) return undefined;
  return [...(host.breakpoints ?? [])]
    .sort((a, b) => a.maxWidth - b.maxWidth)
    .find((rule) => width <= rule.maxWidth);
}

/** Computes unknownTotal for WarPagination. @exception default-path */
export function unknownTotal(host: PaginationHost): boolean {
  return (
    host.totalItems === undefined &&
    host.totalPages === undefined &&
    (host.hasMore !== undefined || host.dataSource !== undefined)
  );
}

/** Computes rowsPerPage for WarPagination. @exception default-path */
export function rowsPerPage(host: PaginationHost): number {
  if (host.allSelected && host.totalItems) return host.totalItems;
  const raw = Math.floor(Number(host.pageSize));
  const size = Number.isFinite(raw) && raw >= 1 ? raw : 10;
  const floor = Math.max(1, Math.floor(host.minPageSize) || 1);
  const ceiling = host.maxPageSize ?? Infinity;
  return Math.min(ceiling, Math.max(floor, size));
}

/** Computes configWarningList for WarPagination. */
export function configWarningList(host: PaginationHost): readonly string[] {
  const out: string[] = [];
  for (const [name, value] of [
    ['pageSize', host.pageSize],
    ['totalItems', host.totalItems],
    ['page', host.page],
  ] as const) {
    if (value === undefined) continue;
    if (typeof value === 'number' && Number.isNaN(value))
      out.push(`${name} is not a number; the default is used.`);
  }
  if (host.pageSize < host.minPageSize)
    out.push(
      `pageSize is below minPageSize; it is raised to ${host.rowsPerPage}.`,
    );
  if (host.maxPageSize !== undefined && host.pageSize > host.maxPageSize)
    out.push(
      `pageSize is above maxPageSize; it is capped at ${host.rowsPerPage}.`,
    );
  return out;
}

/** Computes pageIndex for WarPagination. */
export function pageIndex(host: PaginationHost): number {
  return host.toIndex(host.clampPage(host.page));
}

/** Computes cursorHistory for WarPagination. */
export function cursorHistory(host: PaginationHost): readonly string[] {
  return [...host.cursors.entries()]
    .sort(([a], [b]) => a - b)
    .map(([, cursor]) => cursor);
}

/** Computes precisionWarning for WarPagination. */
export function getPrecisionWarning(host: PaginationHost): string | undefined {
  return host.bigTotal === undefined
    ? undefined
    : precisionWarning(toBig(host.bigTotal));
}

/** Executes getState for WarPagination. @exception default-path */
export function getState(host: PaginationHost): WarPaginationState {
  return {
    page: host.clampPage(host.page),
    pageSize: host.rowsPerPage,
    pageCount: host.pageCount,
    totalItems: host.totalItems,
  };
}

/** Executes getRangeInfo for WarPagination. @exception default-path */
export function getRangeInfo(host: PaginationHost): WarPaginationRangeInfo {
  const state = host.getState();
  const total =
    host.totalItems ??
    (host.totalPages === undefined && !host.unknownTotal ? 0 : undefined);
  const range = getPageRange(state.page, state.pageSize, total);
  return { ...state, ...range, isEmpty: host.isEmpty };
}

/** Computes canPrevious for WarPagination. */
export function canPrevious(host: PaginationHost): boolean {
  return !host.disabled && host.clampPage(host.page) > 1;
}

/** Computes canNext for WarPagination. */
export function canNext(host: PaginationHost): boolean {
  return !host.disabled && host.clampPage(host.page) < host.pageCount;
}

/** Computes isEmpty for WarPagination. @exception default-path */
export function isEmpty(host: PaginationHost): boolean {
  return host.totalItems !== undefined && !(host.totalItems > 0);
}

/** Computes pageCount for WarPagination. @exception default-path */
export function pageCount(host: PaginationHost): number {
  if (host.isEmpty) return host.emptyPageCount === 1 ? 1 : 0;
  if (host.unknownTotal) {
    const page = Math.max(1, Math.floor(host.page) || 1);
    return host.hasMore ? page + 1 : page;
  }
  const count =
    host.totalItems !== undefined
      ? Math.ceil(host.totalItems / host.rowsPerPage)
      : Math.floor(host.totalPages ?? 0);
  return count > 0 ? count : 0;
}

/** Computes items for WarPagination. @exception default-path */
export function items(host: PaginationHost): WarPaginationItem[] {
  const count = host.pageCount;
  const page = host.clampPage(host.page);
  const items: WarPaginationItem[] = [];
  const rule = host.activeBreakpoint;
  const variant = rule?.variant ?? host.variant;
  const before: WarPaginationItem[] = [];
  const after: WarPaginationItem[] = [];
  const edges = host.hideDisabledEdges;
  if (host.showFirstButton && !(edges && page <= 1))
    before.push({ type: 'first', page: 1 });
  if (host.showPrevButton && !(edges && page <= 1))
    before.push({ type: 'previous', page: Math.max(1, page - 1) });
  if (variant === 'numeric')
    items.push(
      ...paginationRange(
        page,
        count,
        rule?.siblingCount ?? host.siblingCount,
        rule?.boundaryCount ?? host.boundaryCount,
        host.ellipsisMinGap,
      ),
    );
  else if (variant === 'dots')
    for (let n = 1; n <= Math.min(count, 50); n++)
      items.push({ type: 'page', page: n });
  if (host.showNextButton && !(edges && page >= count))
    after.push({ type: 'next', page: Math.min(count, page + 1) });
  if (host.showLastButton && !host.unknownTotal && !(edges && page >= count))
    after.push({ type: 'last', page: count });
  if (host.controlsPosition === 'start')
    return [...before, ...after, ...items];
  if (host.controlsPosition === 'end') return [...items, ...before, ...after];
  return [...before, ...items, ...after];
}

/** Computes pendingPage for WarPagination. */
export function pendingPage(host: PaginationHost): number | undefined {
  return host.debounced?.page;
}
