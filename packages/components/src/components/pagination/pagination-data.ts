/** Data, URL and storage helpers of `war-pagination`. */

export interface WarPaginationRequest {
  page: number;
  pageSize: number;
  /** Cursor returned by the previous response for this page, if any. */
  cursor: string | undefined;
  signal: AbortSignal;
}

export interface WarPaginationResponse<T = unknown> {
  items: readonly T[];
  total?: number;
  hasMore?: boolean;
  nextCursor?: string;
}

export type WarPaginationDataSource = (
  request: WarPaginationRequest,
) => Promise<WarPaginationResponse>;

/** The 1-based first and last item of a page; both 0 when there are none. @exception default-path */
export function getPageRange(
  page: number,
  pageSize: number,
  total = Infinity,
): { start: number; end: number } {
  const start = (page - 1) * pageSize + 1;
  if (!(total > 0) || start > total) return { start: 0, end: 0 };
  return { start, end: Math.min(total, page * pageSize) };
}

export function getPageCount(total: number, pageSize: number): number {
  return total > 0 && pageSize >= 1 ? Math.ceil(total / pageSize) : 0;
}

/** Client-side slice of one page, with the page clamped to the valid range. */
export function paginate<T>(
  items: readonly T[],
  page: number,
  pageSize: number,
): { items: T[]; page: number; pageCount: number; total: number } {
  const pageCount = getPageCount(items.length, pageSize);
  const applied = Math.max(1, Math.min(pageCount || 1, Math.floor(page) || 1));
  return {
    items: items.slice((applied - 1) * pageSize, applied * pageSize),
    page: applied,
    pageCount,
    total: items.length,
  };
}

export function parseUrlState(
  search: string,
  pageParam = 'page',
  sizeParam = 'pageSize',
): { page?: number; pageSize?: number } {
  const params = new URLSearchParams(search);
  const state: { page?: number; pageSize?: number } = {};
  const page = Number(params.get(pageParam));
  const size = Number(params.get(sizeParam));
  if (Number.isInteger(page) && page > 0) state.page = page;
  if (Number.isInteger(size) && size > 0) state.pageSize = size;
  return state;
}

/** Writes the state into a query string, leaving out default values. */
export function serializeUrlState(
  search: string,
  state: { page: number; pageSize: number },
  defaults: { page: number; pageSize: number },
  pageParam = 'page',
  sizeParam = 'pageSize',
): string {
  const params = new URLSearchParams(search);
  const set = (name: string, value: number, fallback: number) => {
    if (value === fallback) params.delete(name);
    else params.set(name, String(value));
  };
  set(pageParam, state.page, defaults.page);
  set(sizeParam, state.pageSize, defaults.pageSize);
  const text = params.toString();
  return text ? `?${text}` : '';
}
