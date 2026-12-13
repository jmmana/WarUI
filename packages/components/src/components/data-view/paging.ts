import { html, nothing, type TemplateResult } from 'lit';
import { registerDataViewFeatures } from './features.js';

export type WarDataViewPagerVariant = 'numbered' | 'simple' | 'jumpTo';

export interface WarDataViewPagingOptions {
  mode?: 'pager';
  variant?: WarDataViewPagerVariant;
  /** 1-based active page. */
  page?: number;
  pageSize?: number;
  maxVisiblePages?: number;
  showFirstLast?: boolean;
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

export interface WarDataViewPageChange {
  previousPage: number;
  page: number;
  pageSize: number;
  pageIndex: number;
  reason: 'user' | 'api' | 'clamp';
}

export type WarDataViewPageWindowItem =
  { type: 'page'; page: number } | { type: 'ellipsis' };

interface PagingHost extends HTMLElement {
  paging?: WarDataViewPagingOptions;
  onPageChange?: (detail: never) => void;
  emit(name: string, detail: unknown): void;
  requestUpdate(): void;
}

interface State {
  page: number;
  total: number;
  announcement: string;
}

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

const sizeOf = (host: PagingHost): number =>
  Math.max(1, Math.floor(host.paging?.pageSize ?? 25) || 25);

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
  const detail: WarDataViewPageChange = {
    previousPage: state.page,
    page: next,
    pageSize: sizeOf(host),
    pageIndex: next - 1,
    reason,
  };
  state.page = next;
  state.announcement = `Page ${next} of ${countOf(host)}`;
  host.onPageChange?.(detail as never);
  host.emit('page-change', detail);
  host.requestUpdate();
}

export function renderPager(
  host: PagingHost,
  position: 'top' | 'bottom',
): TemplateResult | typeof nothing {
  const options = host.paging;
  if (!options) return nothing;
  const where = options.position ?? 'bottom';
  if (where !== 'both' && where !== position) return nothing;
  const info = getPageInfo(host);
  if (!info.total) return nothing;
  const go = (page: number) => () => goToPagerPage(host, page, 'user');
  const first = info.page <= 1;
  const last = info.page >= info.pageCount;
  const items = pageWindow(info.page, info.pageCount, options.maxVisiblePages);
  return html`<nav aria-label="Pagination" part="pager">
    ${
      options.showFirstLast === false
        ? nothing
        : html`<button
            type="button"
            aria-label="First page"
            ?disabled=${first}
            @click=${go(1)}
          >
            First
          </button>`
    }
    <button
      type="button"
      aria-label="Previous page"
      ?disabled=${first}
      @click=${go(info.page - 1)}
    >
      Previous
    </button>
    ${items.map((item) =>
      item.type === 'ellipsis'
        ? html`<span aria-hidden="true">…</span>`
        : html`<button
            type="button"
            aria-label=${`Page ${item.page}`}
            aria-current=${item.page === info.page ? 'page' : nothing}
            @click=${go(item.page)}
          >
            ${item.page}
          </button>`,
    )}
    <button
      type="button"
      aria-label="Next page"
      ?disabled=${last}
      @click=${go(info.page + 1)}
    >
      Next
    </button>
    ${
      options.showFirstLast === false
        ? nothing
        : html`<button
            type="button"
            aria-label="Last page"
            ?disabled=${last}
            @click=${go(info.pageCount)}
          >
            Last
          </button>`
    }
    <span role="status" aria-live="polite" part="pager-status"
      >${stateOf(host).announcement}</span
    >
  </nav>`;
}

registerDataViewFeatures({
  pageSlice,
  getPageInfo,
  goToPagerPage,
  renderPager,
  pageWindow,
});
