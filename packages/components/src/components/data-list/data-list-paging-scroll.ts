import { ITEM_SELECTOR } from './data-list-constants.js';
import type { DataListHost } from './data-list-host.js';
import type { WarDataListScrollOptions,WarDataListScrollState } from './paging.js';
import { clampPage,pageCount,pageForFirstItem,parseScrollState,rangeSummary } from './paging.js';
import type { WarDataListKey } from './types.js';
import { persistPaging } from './data-list-scroll-grouping-persist.js';

/** Executes getPageInfo for WarDataList. */
export function getPageInfo(host: DataListHost): { page: number; pageSize: number; pageCount: number; total: number; from: number; to: number; } {
  const total = host.unfilteredCount;
  const size = host.pageSize > 0 ? host.pageSize : total || 1;
  const page = clampPage(host.page ?? 1, total, size);
  const range = rangeSummary(page, size, total);
  return {
    page,
    pageSize: size,
    pageCount: pageCount(total, size),
    total,
    from: range.from,
    to: range.to,
  };
}

/** Executes goToPage for WarDataList. */
export function updateGoToPage(host: DataListHost, page: number): void {
  if (host.pagingMode !== 'pages') return;
  const info = host.getPageInfo();
  const next = clampPage(page, info.total, info.pageSize);
  if (next === info.page) return;
  host.page = next;
  host.event('pageChange', {
    page: next,
    previousPage: info.page,
    pageSize: info.pageSize,
  });
  persistPaging(host);
  host.dirty = true;
  host.forceAll = true;
  host.requestUpdate();
  void host.updateComplete.then(() => host.scrollToTop());
}

/** Executes nextPage for WarDataList. */
export function nextPage(host: DataListHost): void {
  host.goToPage(host.getPageInfo().page + 1);
}

/** Executes previousPage for WarDataList. */
export function previousPage(host: DataListHost): void {
  host.goToPage(host.getPageInfo().page - 1);
}

/** Executes setPageSize for WarDataList. */
export function setPageSize(host: DataListHost, size: number): void {
  if (!(size > 0) || size === host.pageSize) return;
  const info = host.getPageInfo();
  const first = (info.page - 1) * info.pageSize;
  const previous = host.pageSize;
  host.pageSize = size;
  host.page = pageForFirstItem(first, size);
  host.event('pageSizeChange', {
    pageSize: size,
    previousPageSize: previous,
    page: host.page,
  });
  persistPaging(host);
  host.dirty = true;
  host.forceAll = true;
  host.requestUpdate();
}

/** Executes scroller for WarDataList. */
export function scroller(host: DataListHost): HTMLElement | null {
  return host.shadowRoot?.querySelector<HTMLElement>('.scroller') ?? null;
}

/** Executes scrollToItem for WarDataList. */
export function scrollToItem(host: DataListHost, target: WarDataListKey | number, options: WarDataListScrollOptions = {},): boolean {
  const byKey = host.rows.findIndex((row) => row.key === target);
  const index =
    byKey >= 0
      ? byKey
      : typeof target === 'number' && target >= 0 && target < host.rows.length
        ? target
        : -1;
  if (index < 0) return false;
  if (host.virtualize && !host.rangeMode)
    host.viewportStart = Math.max(
      0,
      index - Math.floor(host.viewportCount / 2),
    );
  const reach = () => {
    const element = host.shadowRoot?.querySelector<HTMLElement>(
      `[data-index="${index}"]`,
    );
    const scroller = host.scroller();
    if (!element || !scroller) return;
    const top =
      element.getBoundingClientRect().top -
      scroller.getBoundingClientRect().top +
      scroller.scrollTop;
    const size = element.getBoundingClientRect().height;
    const view = scroller.clientHeight;
    const align = options.align ?? 'start';
    let next = top;
    if (align === 'center') next = top - (view - size) / 2;
    else if (align === 'end') next = top + size - view;
    else if (align === 'auto') {
      if (top < scroller.scrollTop) next = top;
      else if (top + size > scroller.scrollTop + view)
        next = top + size - view;
      else next = scroller.scrollTop;
    }
    scroller.scrollTo?.({
      top: Math.max(0, next + (options.offset ?? 0)),
      behavior: options.behavior ?? 'auto',
    });
    if (options.highlight) {
      element.setAttribute('data-highlight', 'true');
      setTimeout(() => element.removeAttribute('data-highlight'), 1200);
    }
    host.event('scrollTargetReached', { key: host.rows[index]!.key, index });
  };
  host.requestUpdate();
  void host.updateComplete.then(reach);
  return true;
}

/** Executes scrollToIndex for WarDataList. */
export function scrollToIndex(host: DataListHost, index: number, options?: WarDataListScrollOptions): boolean {
  return host.scrollToItem(index, options);
}

/** Executes scrollToTop for WarDataList. */
export function scrollToTop(host: DataListHost, behavior: ScrollBehavior = 'auto'): void {
  host.scroller()?.scrollTo?.({ top: 0, behavior });
}

/** Executes scrollToBottom for WarDataList. */
export function scrollToBottom(host: DataListHost, behavior: ScrollBehavior = 'auto'): void {
  const scroller = host.scroller();
  scroller?.scrollTo?.({ top: scroller.scrollHeight, behavior });
}

/** Executes getScrollState for WarDataList. */
export function getScrollState(host: DataListHost): WarDataListScrollState {
  const scroller = host.scroller();
  const top = scroller?.scrollTop ?? 0;
  const first = [
    ...(host.shadowRoot?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? []),
  ].find(
    (element) =>
      element.getBoundingClientRect().bottom >
      (scroller?.getBoundingClientRect().top ?? 0),
  );
  const index = Number(first?.dataset['index'] ?? 0);
  const row = host.rows[index];
  return {
    version: 1,
    anchorKey: row?.key,
    anchorIndex: index,
    anchorOffset:
      first && scroller
        ? scroller.getBoundingClientRect().top -
          first.getBoundingClientRect().top
        : 0,
    scrollTop: top,
    page: host.pagingMode === 'pages' ? host.page : undefined,
  };
}

/** Executes restoreScrollState for WarDataList. */
export function restoreScrollState(host: DataListHost, state: WarDataListScrollState | string): boolean {
  const parsed = typeof state === 'string' ? parseScrollState(state) : state;
  if (!parsed) return false;
  if (parsed.page !== undefined && host.pagingMode === 'pages')
    host.goToPage(parsed.page);
  void host.updateComplete.then(() => {
    const row =
      parsed.anchorKey === undefined
        ? undefined
        : host.byKey.get(parsed.anchorKey);
    if (row)
      host.scrollToItem(row.key, {
        align: 'start',
        offset: parsed.anchorOffset,
      });
    else host.scroller()?.scrollTo?.({ top: parsed.scrollTop });
    host.event('scrollRestored', { state: parsed, exact: !!row });
  });
  return true;
}
