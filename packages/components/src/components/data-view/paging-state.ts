import { dataViewFeatures } from './features.js';
import { type TemplateResult, html } from 'lit';
import type { PagingHost, State, WarDataViewPageWindowItem, WarDataViewPageInfo, WarDataViewPagerChange, WarDataViewPagerVariant, WarDataViewPageSizeChange } from './paging-options.js';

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

export const stateOf = (host: PagingHost): State => {
  let state = states.get(host);
  if (!state)
    states.set(
      host,
      (state = { page: host.paging?.page ?? 1, total: 0, announcement: '' }),
    );
  return state;
};


export const rawSizeOf = (host: PagingHost): number | 'all' =>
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


/** Per host, the filtered and sorted `[key, item]` entries the pages are cut from. */
const pagedEntries = new WeakMap<PagingHost, unknown[]>();

/** A key's place over all pages; undefined when the pages are not cut here or lack it. */
export function getPagedIndex(host: PagingHost, key: unknown): number | undefined {
  const index = pagedEntries.get(host)?.findIndex((entry) => (entry as unknown[])[0] === key) ?? -1;
  return index < 0 ? undefined : index;
}

/** Every filtered and sorted entry, over all pages; undefined when pages are not cut here. */
export function getPagedEntries(host: PagingHost): unknown[] | undefined {
  return pagedEntries.get(host);
}

/** Slices the filtered and sorted entries to the active page. */
function getPageSlice<T>(host: PagingHost, entries: T[]): T[] {
  if (!host.paging) return entries;
  const state = stateOf(host);
  if (host.paging.load || (host.paging.mode && host.paging.mode !== 'pager'))
    return entries;
  state.total = entries.length;
  pagedEntries.set(host, entries);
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


export function observeWidth(host: PagingHost): void {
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


export const msg = (
  host: PagingHost,
  key: string,
  fallback: string,
  params?: Record<string, unknown>,
): string => {
  const text = dataViewFeatures.getMessage?.(host as never, key, params);
  return text && text !== key ? text : fallback;
};

/** Number formatted for the view locale. */
export const num = (host: PagingHost, value: number): string =>
  new Intl.NumberFormat(
    (host as unknown as { locale?: string }).locale || undefined,
  ).format(value);

export const icon = (name: string, glyph: string): TemplateResult =>
  html`<span aria-hidden="true" data-war-icon=${name}>${glyph}</span>`;


export function pageLabel(host: PagingHost, info: WarDataViewPageInfo): string {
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

export { getPageSlice as pageSlice };
