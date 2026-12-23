export type WarPageReason =
  'first' | 'previous' | 'next' | 'last' | 'goto' | 'size' | 'reset';
export type WarPageSource = 'ui' | 'api' | 'data';
export type WarPageBase = 0 | 1;

/** First and last item index of the visible page, in the pager's `pageBase`. */
export interface WarPageRange {
  first: number;
  last: number;
  count: number;
}

/** Snapshot returned by the imperative methods and `state`. */
export interface WarPagerState {
  page: number;
  pageSize: number;
  /** Undefined when the total is unknown (cursor mode). */
  pageCount: number | undefined;
  total: number | undefined;
  pageBase: WarPageBase;
  hasPrevious: boolean;
  hasNext: boolean;
  /** Undefined when the total is unknown. */
  range: WarPageRange | undefined;
  cursor: string | undefined;
  loading: boolean;
}

export interface WarPageChange {
  page: number;
  pageSize: number;
  previousPage: number;
  previousPageSize: number;
  cursor: string | undefined;
  reason: WarPageReason;
  source: WarPageSource;
  /** Identifies this request for `complete()` and `fail()` in server mode. */
  requestId: number;
}

export interface WarPageResult {
  total?: number;
  hasNext?: boolean;
  hasPrevious?: boolean;
  cursor?: string;
}
