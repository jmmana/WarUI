import { html, nothing, type TemplateResult } from 'lit';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';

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

interface State {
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
export const setTotal = (host: PagingHost, total: number): void => {
  stateOf(host).total = total;
};
/** Applies a controlled state coming from the application. */
export function applyControlledState(host: PagingHost): void {
  const next = host.paging?.state;
  if (!host.paging?.controlled || !next) return;
  const state = stateOf(host);
  const changed = state.page !== next.page || state.size !== next.pageSize;
  state.page = Math.max(1, Math.floor(next.page) || 1);
  state.size = next.pageSize;
  if (changed) host.requestUpdate();
}
export const pagingState = (host: PagingHost): State => stateOf(host);

const states = new WeakMap<object, State>();
const stateOf = (host: PagingHost): State => {
  let state = states.get(host);
  if (!state)
    states.set(
      host,
      (state = { page: host.paging?.page ?? 1, total: 0, announcement: '' }),
    );
  return state;
};

const rawSizeOf = (host: PagingHost): number | 'all' =>
  stateOf(host).size ?? host.paging?.pageSize ?? 25;

const sizeOf = (host: PagingHost): number => {
  const raw = rawSizeOf(host);
  if (raw === 'all') return Math.max(1, stateOf(host).total);
  return Math.max(1, Math.floor(raw) || 25);
};

const countOf = (host: PagingHost): number =>
  Math.max(1, Math.ceil(stateOf(host).total / sizeOf(host)));

/** Normalises any programmatic value to an integer inside 1..pageCount. */
export function clampPage(page: unknown, pageCount: number): number {
  const n = Math.floor(Number(page));
  if (!Number.isFinite(n)) return 1;
  return Math.max(1, Math.min(pageCount, n));
}

/** Window of numbered buttons around the active page, with ellipses. */
export function pageWindow(
  page: number,
  pageCount: number,
  maxVisible = 7,
): WarDataViewPageWindowItem[] {
  const max = Math.max(1, Math.floor(maxVisible));
  const size = Math.min(max, pageCount);
  const start = Math.max(
    1,
    Math.min(page - Math.floor(size / 2), pageCount - size + 1),
  );
  const end = start + size - 1;
  const items: WarDataViewPageWindowItem[] = [];
  if (start > 1) items.push({ type: 'page', page: 1 });
  if (start > 2) items.push({ type: 'ellipsis' });
  for (let p = start; p <= end; p++) items.push({ type: 'page', page: p });
  if (end < pageCount - 1) items.push({ type: 'ellipsis' });
  if (end < pageCount) items.push({ type: 'page', page: pageCount });
  return items;
}

export function getPageInfo(host: PagingHost): WarDataViewPageInfo {
  const state = stateOf(host);
  const pageSize = sizeOf(host);
  const pageCount = countOf(host);
  const page = clampPage(state.page, pageCount);
  const from = state.total ? (page - 1) * pageSize + 1 : 0;
  return {
    page,
    pageCount,
    pageSize,
    from,
    to: Math.min(page * pageSize, state.total),
    total: state.total,
  };
}

/** Slices the filtered and sorted entries to the active page. */
export function pageSlice<T>(host: PagingHost, entries: T[]): T[] {
  if (!host.paging) return entries;
  const state = stateOf(host);
  if (host.paging.load || (host.paging.mode && host.paging.mode !== 'pager'))
    return entries;
  state.total = entries.length;
  state.page = clampPage(state.page, countOf(host));
  const size = sizeOf(host);
  return entries.slice((state.page - 1) * size, state.page * size);
}

/** Changes the active page and reports it exactly once per real change. */
export function goToPagerPage(
  host: PagingHost,
  page: unknown,
  reason: 'user' | 'api' = 'api',
): void {
  const state = stateOf(host);
  const next = clampPage(page, countOf(host));
  if (next === state.page) return;
  const detail: WarDataViewPagerChange = {
    previousPage: state.page,
    page: next,
    pageSize: sizeOf(host),
    pageIndex: next - 1,
    reason,
  };
  if (host.paging?.controlled) {
    const requested = { page: next, pageSize: sizeOf(host) };
    host.paging.onPagingStateChange?.(requested);
    host.emit('paging-state-change', requested);
    return;
  }
  state.page = next;
  state.announcement = `Page ${next} of ${countOf(host)}`;
  dataViewFeatures.writePagingUrl?.(host);
  host.onPageChange?.(detail as never);
  host.emit('page-change', detail);
  host.requestUpdate();
}

/** Variant in effect: the responsive one applies below the container width. */
export function activeVariant(host: PagingHost): WarDataViewPagerVariant {
  const options = host.paging;
  const responsive = options?.responsiveVariant;
  const state = stateOf(host);
  const width = state.width ?? host.getBoundingClientRect().width;
  if (responsive && width > 0 && width < responsive.below)
    return responsive.variant;
  return options?.variant ?? 'numbered';
}

/** Records the container width (also fed by the ResizeObserver). */
export function setPagerContainerWidth(host: PagingHost, width: number): void {
  const state = stateOf(host);
  const before = activeVariant(host);
  state.width = width;
  if (activeVariant(host) !== before) host.requestUpdate();
}

function observeWidth(host: PagingHost): void {
  const state = stateOf(host);
  if (state.observer || typeof ResizeObserver === 'undefined') return;
  state.observer = new ResizeObserver((entries) => {
    const width = entries[0]?.contentRect.width;
    if (width !== undefined) setPagerContainerWidth(host, width);
  });
  state.observer.observe(host);
}

/** Validates the jump input: an integer in 1..pageCount. */
export function commitJump(host: PagingHost, raw: string): boolean {
  const state = stateOf(host);
  const text = raw.trim();
  const count = countOf(host);
  const value = Number(text);
  if (!/^\d+$/.test(text) || value < 1 || value > count) {
    state.jumpError = `Enter a page from 1 to ${count}`;
    host.requestUpdate();
    return false;
  }
  state.jumpError = undefined;
  goToPagerPage(host, value, 'user');
  host.requestUpdate();
  return true;
}

const msg = (
  host: PagingHost,
  key: string,
  fallback: string,
  params?: Record<string, unknown>,
): string => {
  const text = dataViewFeatures.getMessage?.(host as never, key, params);
  return text && text !== key ? text : fallback;
};
/** Number formatted for the view locale. */
const num = (host: PagingHost, value: number): string =>
  new Intl.NumberFormat(
    (host as unknown as { locale?: string }).locale || undefined,
  ).format(value);
const icon = (name: string, glyph: string): TemplateResult =>
  html`<span aria-hidden="true" data-war-icon=${name}>${glyph}</span>`;

function pageLabel(host: PagingHost, info: WarDataViewPageInfo): string {
  const format = host.paging?.labelFormatter;
  if (format)
    return format({
      page: info.page,
      pageCount: info.pageCount,
      from: info.from,
      to: info.to,
      total: info.total,
    });
  return msg(host, 'pager.status', `Page ${info.page} of ${info.pageCount}`, {
    page: num(host, info.page),
    pages: num(host, info.pageCount),
  });
}

/** Changes the page size, keeping the first visible item in view by default. */
export function setPageSize(host: PagingHost, size: number | 'all'): void {
  const state = stateOf(host);
  const oldSize = rawSizeOf(host);
  if (size === oldSize) return;
  const nextSize = size === 'all' ? size : Math.max(1, Math.floor(size) || 1);
  if (nextSize === oldSize) return;
  if (host.paging?.controlled) {
    const requested = {
      page: 1,
      pageSize: nextSize === 'all' ? Math.max(1, state.total) : nextSize,
    };
    host.paging.onPagingStateChange?.(requested);
    host.emit('paging-state-change', requested);
    return;
  }
  const firstIndex = (state.page - 1) * sizeOf(host);
  const reset = host.paging?.pageSizeChangeStrategy === 'resetToFirst';
  state.size = nextSize;
  const count = countOf(host);
  state.page =
    nextSize === 'all' || reset
      ? 1
      : clampPage(Math.floor(firstIndex / sizeOf(host)) + 1, count);
  const options = host.paging?.pageSizeOptions;
  if (options && !options.includes(nextSize))
    console.warn(
      `[war-data-view] page size ${String(nextSize)} is not in pageSizeOptions`,
    );
  const detail: WarDataViewPageSizeChange = {
    oldSize,
    newSize: nextSize,
    page: state.page,
  };
  const info = getPageInfo(host);
  state.announcement = msg(
    host,
    'pager.showing',
    `Showing ${info.from.toLocaleString('en-US')}–${info.to.toLocaleString('en-US')} of ${info.total.toLocaleString('en-US')}`,
    {
      from: num(host, info.from),
      to: num(host, info.to),
      total: num(host, info.total),
    },
  );
  host.emit('page-size-change', detail);
  host.requestUpdate();
}

function sizeSelector(host: PagingHost): TemplateResult | typeof nothing {
  const options = host.paging;
  if (!options || options.showPageSizeSelector === false) return nothing;
  const list = options.pageSizeOptions;
  if (!list?.length) return nothing;
  const current = rawSizeOf(host);
  const shown = list.includes(current) ? list : [...list, current];
  if (!list.includes(current))
    console.warn(
      `[war-data-view] page size ${String(current)} is not in pageSizeOptions`,
    );
  return html`<label
    >${options.pageSizeLabel ?? msg(host, 'pager.rowsPerPage', 'Rows per page')}
    <select
      @change=${(event: Event) => {
        const value = (event.target as HTMLSelectElement).value;
        setPageSize(host, value === 'all' ? 'all' : Number(value));
      }}
    >
      ${shown.map(
        (size) =>
          html`<option value=${String(size)} ?selected=${size === current}>
            ${size === 'all' ? msg(host, 'pager.all', 'All') : num(host, size)}
          </option>`,
      )}
    </select></label
  >`;
}

export function renderPager(
  host: PagingHost,
  position: 'top' | 'bottom',
): TemplateResult | typeof nothing {
  const options = host.paging;
  if (!options) return nothing;
  if (options.mode === 'loadMore')
    return position === 'bottom'
      ? (dataViewFeatures.renderLoadMore?.(host) ?? nothing)
      : nothing;
  const where = options.position ?? 'bottom';
  if (where !== 'both' && where !== position) return nothing;
  const info = getPageInfo(host);
  const failure = remoteOf(host).error
    ? html`<div role="alert" part="pager-error">
        Could not load the page.
        <button type="button" @click=${() => refreshPaging(host)}>Retry</button>
      </div>`
    : nothing;
  if (!info.total) return failure;
  const go = (page: number) => () => goToPagerPage(host, page, 'user');
  const first = info.page <= 1;
  const last = info.page >= info.pageCount;
  const variant = activeVariant(host);
  observeWidth(host);
  if (variant === 'simple')
    return html`<nav aria-label="Pagination" part="pager" data-variant="simple">
      <button
        type="button"
        aria-label=${msg(host, 'pager.previous', 'Previous page')}
        ?disabled=${first}
        @click=${go(info.page - 1)}
      >
        ${icon('arrow-previous', '‹')}${msg(host, 'pager.previousText', 'Previous')}
      </button>
      <span role="status" aria-live="polite" part="pager-status"
        >${pageLabel(host, info)}</span
      >
      <button
        type="button"
        aria-label=${msg(host, 'pager.next', 'Next page')}
        ?disabled=${last}
        @click=${go(info.page + 1)}
      >
        ${msg(host, 'pager.nextText', 'Next')}${icon('arrow-next', '›')}
      </button>
    </nav>`;
  const items = pageWindow(info.page, info.pageCount, options.maxVisiblePages);
  const error = stateOf(host).jumpError;
  const jump =
    variant === 'jumpTo'
      ? html`<label
            >${msg(host, 'pager.goTo', 'Go to page')}
            <input
              type="text"
              inputmode="numeric"
              aria-invalid=${error ? 'true' : 'false'}
              aria-describedby=${error ? 'war-dv-jump-error' : nothing}
              @keydown=${(event: KeyboardEvent) => {
                if (event.key === 'Enter' && options.jumpToCommit !== 'blur')
                  commitJump(host, (event.target as HTMLInputElement).value);
              }}
              @blur=${(event: Event) => {
                if (options.jumpToCommit === 'blur')
                  commitJump(host, (event.target as HTMLInputElement).value);
              }}
            />
          </label>
          ${
            error
              ? html`<span id="war-dv-jump-error" role="alert">${error}</span>`
              : nothing
          }`
      : nothing;
  return html`<nav aria-label="Pagination" part="pager">
    ${
      options.showFirstLast === false
        ? nothing
        : html`<button
            type="button"
            aria-label=${msg(host, 'pager.first', 'First page')}
            ?disabled=${first}
            @click=${go(1)}
          >
            ${icon('arrow-first', '«')}${msg(host, 'pager.firstText', 'First')}
          </button>`
    }
    <button
      type="button"
      aria-label=${msg(host, 'pager.previous', 'Previous page')}
      ?disabled=${first}
      @click=${go(info.page - 1)}
    >
      ${icon('arrow-previous', '‹')}${msg(host, 'pager.previousText', 'Previous')}
    </button>
    ${items.map((item) =>
      item.type === 'ellipsis'
        ? html`<span aria-hidden="true">…</span>`
        : html`<button
            type="button"
            aria-label=${msg(host, 'pager.page', `Page ${item.page}`, { page: num(host, item.page) })}
            aria-current=${item.page === info.page ? 'page' : nothing}
            @click=${go(item.page)}
          >
            ${num(host, item.page)}
          </button>`,
    )}
    <button
      type="button"
      aria-label=${msg(host, 'pager.next', 'Next page')}
      ?disabled=${last}
      @click=${go(info.page + 1)}
    >
      ${msg(host, 'pager.nextText', 'Next')}${icon('arrow-next', '›')}
    </button>
    ${
      options.showFirstLast === false
        ? nothing
        : html`<button
            type="button"
            aria-label=${msg(host, 'pager.last', 'Last page')}
            ?disabled=${last}
            @click=${go(info.pageCount)}
          >
            ${msg(host, 'pager.lastText', 'Last')}${icon('arrow-last', '»')}
          </button>`
    }
    ${jump}${sizeSelector(host)}
    <span role="status" aria-live="polite" part="pager-status"
      >${stateOf(host).announcement}</span
    >
  </nav>`;
}

/** Clears the page cache and reloads the current page. */
export function refreshPaging(host: PagingHost): void {
  const remote = remoteOf(host);
  remote.cache.clear();
  remote.signature = '';
  remote.error = undefined;
  host.requestUpdate();
}

registerDataViewFeatures({
  refreshPaging,
  pageSlice,
  getPageInfo,
  goToPagerPage,
  setPageSize,
  commitJump,
  setPagerContainerWidth,
  activeVariant,
  renderPager,
  pageWindow,
});
