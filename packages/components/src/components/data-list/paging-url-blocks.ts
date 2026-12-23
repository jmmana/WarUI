// ---------------------------------------------------------------- url state

export interface WarDataListPagingUrlState {
  page?: number;
  pageSize?: number;
  cursor?: string;
}


export function serializePagingState(
  state: WarDataListPagingUrlState,
  names: { page?: string; pageSize?: string; cursor?: string } = {},
): string {
  const params = new URLSearchParams();
  if (state.page !== undefined && state.page > 1)
    params.set(names.page ?? 'page', String(state.page));
  if (state.pageSize !== undefined)
    params.set(names.pageSize ?? 'pageSize', String(state.pageSize));
  if (state.cursor) params.set(names.cursor ?? 'cursor', state.cursor);
  return params.toString();
}


export function parsePagingState(
  query: string,
  names: { page?: string; pageSize?: string; cursor?: string } = {},
  limits: { maxPageSize?: number; pageSizes?: number[] } = {},
): WarDataListPagingUrlState {
  const params = new URLSearchParams(
    query.startsWith('?') ? query.slice(1) : query,
  );
  const state: WarDataListPagingUrlState = {};
  const page = Number(params.get(names.page ?? 'page'));
  if (Number.isInteger(page) && page >= 1) state.page = page;
  const size = Number(params.get(names.pageSize ?? 'pageSize'));
  if (Number.isInteger(size) && size >= 1) {
    const allowed =
      (!limits.maxPageSize || size <= limits.maxPageSize) &&
      (!limits.pageSizes || limits.pageSizes.includes(size));
    if (allowed) state.pageSize = size;
  }
  const cursor = params.get(names.cursor ?? 'cursor');
  if (cursor) state.cursor = cursor;
  return state;
}


// -------------------------------------------------------------------- blocks

/** Block indexes that must be loaded for a row range. */
export function blocksForRange(
  start: number,
  end: number,
  blockSize: number,
): number[] {
  if (!(blockSize > 0) || end <= start) return [];
  const out: number[] = [];
  for (
    let b = Math.floor(start / blockSize);
    b <= Math.floor((end - 1) / blockSize);
    b++
  )
    out.push(b);
  return out;
}


/** Least-recently-used blocks to evict so at most `max` stay in memory. */
export function evictBlocks(
  loaded: readonly number[],
  keep: readonly number[],
  max: number,
): number[] {
  const keepSet = new Set(keep);
  const excess = loaded.length - Math.max(max, keep.length);
  if (excess <= 0) return [];
  return loaded.filter((b) => !keepSet.has(b)).slice(0, excess);
}


/** Pull-to-refresh distance with rubber-band resistance and a hard maximum. */
export function pullDistance(raw: number, resistance = 0.5, max = 120): number {
  if (raw <= 0) return 0;
  return Math.min(max, raw * resistance);
}
