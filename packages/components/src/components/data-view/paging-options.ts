import type { TemplateResult } from 'lit';
import { stateOf } from './paging-state.js';

export type WarDataViewPagerVariant = 'numbered' | 'simple' | 'jumpTo';


export interface WarDataViewPagingOptions {
  mode?: 'pager' | 'loadMore' | 'infinite';
  variant?: WarDataViewPagerVariant;
  /** 1-based active page. */
  page?: number;
  pageSize?: number;
  maxVisiblePages?: number;
  showFirstLast?: boolean;
  /** Server paging: fetches one page; a newer request aborts the previous. */
  load?: (
    params: WarDataViewPageLoadParams,
    signal: AbortSignal,
  ) => Promise<WarDataViewPageLoadResult>;
  totalCount?: number;
  /** The application owns page and pageSize: changes are only requested. */
  controlled?: boolean;
  state?: WarDataViewPagingState;
  onPagingStateChange?: (state: WarDataViewPagingState) => void;
  urlSync?: {
    enabled?: boolean;
    paramNames?: { page?: string; size?: string; cursor?: string };
    historyMode?: 'push' | 'replace';
  };
  templates?: {
    placeholder?: WarDataViewStateTemplate;
    error?: WarDataViewStateTemplate;
    end?: WarDataViewStateTemplate;
    empty?: WarDataViewStateTemplate;
  };
  autoRetry?: {
    attempts: number;
    /** Delays in ms per attempt, or a base for exponential backoff. */
    backoff?: number[] | { base: number; factor?: number };
  };
  onLoadError?: (detail: { error: unknown; attempt: number }) => void;
  prefetch?: {
    pages?: number;
    velocityAware?: boolean;
    maxConcurrent?: number;
  };
  onPrefetch?: (detail: { pages: number[]; direction: 1 | -1 }) => void;
  /** Locates an unloaded item: its position or the cursor to load around it. */
  resolveKey?: (
    key: string | number,
    signal: AbortSignal,
  ) => Promise<{ index: number } | { cursor: string } | null>;
  /** Loads the items around an index returned by resolveKey. */
  loadWindow?: (
    params: { index: number; limit: number },
    signal: AbortSignal,
  ) => Promise<Record<string, unknown>[]>;
  /** infinite mode: opaque-cursor loader. */
  loadCursor?: (
    params: WarDataViewCursorParams,
    signal: AbortSignal,
  ) => Promise<WarDataViewCursorResult>;
  /** infinite mode: which directions load; 'both' needs startAt. */
  direction?: 'forward' | 'backward' | 'both';
  startAt?: string | null;
  followOutput?: boolean;
  onReachStart?: () => void;
  threshold?: number;
  thresholdUnit?: 'px' | 'items' | 'viewport';
  limit?: number;
  onReachEnd?: () => void;
  /** Called after each appended batch, with the same detail as `war-load-more`. */
  onLoadMore?: (detail: { loaded: number; shown: number; total?: number }) => void;
  /** Called when a scroll to a key fails, with the same detail as `war-scroll-to-item-failed`. */
  onScrollToItemFailed?: (detail: { key: string | number; reason: 'not-found' | 'error' }) => void;
  /** loadMore and infinite: items fetched per request. */
  batchSize?: number;
  loadMoreLabel?: string;
  maxAutoBatches?: number;
  cachePages?: number;
  pageSizeOptions?: (number | 'all')[];
  showPageSizeSelector?: boolean;
  pageSizeChangeStrategy?: 'keepFirstItem' | 'resetToFirst';
  pageSizeLabel?: string;
  /** Switches to another variant when the host is narrower than `below` px. */
  responsiveVariant?: { below: number; variant: WarDataViewPagerVariant };
  jumpToCommit?: 'enter' | 'blur';
  labelFormatter?: (info: WarDataViewPageLabelInfo) => string;
  position?: 'top' | 'bottom' | 'both';
}


export interface WarDataViewPageInfo {
  page: number;
  pageCount: number;
  pageSize: number;
  /** 1-based index of the first item on the page, 0 when empty. */
  from: number;
  to: number;
  total: number;
}


export interface WarDataViewCursorParams {
  cursor: string | null;
  direction: 'forward' | 'backward';
  /** The same direction as seen in the list: `'after'` or `'before'` what is loaded. */
  towards?: 'after' | 'before';
  limit: number;
}


export interface WarDataViewCursorResult {
  items: Record<string, unknown>[];
  nextCursor: string | null;
  prevCursor?: string | null;
}


export interface WarDataViewPagingState {
  page: number;
  pageSize: number;
  cursor?: string | null;
}


export interface WarDataViewStateContext {
  state: 'idle' | 'loading' | 'error' | 'end' | 'empty';
  error?: unknown;
  retry: () => void;
  count: number;
}


export type WarDataViewStateTemplate = (
  context: WarDataViewStateContext,
) => TemplateResult | string;


export interface WarDataViewPageLoadParams {
  /** Items already loaded, for append modes. */
  offset?: number;
  page: number;
  pageSize: number;
  sort: unknown;
  filter: string;
}


export interface WarDataViewPageLoadResult {
  items: Record<string, unknown>[];
  total?: number;
}


export interface WarDataViewPageLabelInfo {
  page: number;
  pageCount: number;
  from: number;
  to: number;
  total: number;
}


export interface WarDataViewPagerChange {
  previousPage: number;
  page: number;
  pageSize: number;
  pageIndex: number;
  reason: 'user' | 'api' | 'clamp';
}


export type WarDataViewPageWindowItem =
  { type: 'page'; page: number } | { type: 'ellipsis' };


export interface PagingHost extends HTMLElement {
  paging?: WarDataViewPagingOptions;
  sortDescriptors?: unknown;
  searchText?: string;
  data?: Record<string, unknown>[];
  onPageChange?: (detail: never) => void;
  emit(name: string, detail: unknown): void;
  requestUpdate(): void;
}


export interface WarDataViewPageSizeChange {
  oldSize: number | 'all';
  newSize: number | 'all';
  page: number;
}


export interface State {
  remote?: RemoteState;
  width?: number;
  observer?: ResizeObserver;
  jumpError?: string;
  size?: number | 'all';
  page: number;
  total: number;
  announcement: string;
}


export interface RemoteState {
  seq: number;
  controller?: AbortController;
  cache: Map<string, WarDataViewPageLoadResult>;
  signature: string;
  loading: boolean;
  error?: unknown;
  known?: number;
}


export const remoteOf = (host: PagingHost): RemoteState => {
  const state = stateOf(host);
  return (state.remote ??= {
    seq: 0,
    cache: new Map(),
    signature: '',
    loading: false,
  });
};


export const announce = (host: PagingHost, text: string): void => {
  stateOf(host).announcement = text;
};
