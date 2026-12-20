import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { VirtualScrollerSource } from './virtual-scroller-source.js';
import type { VirtualScrollerSourceOptions } from './virtual-scroller-source.js';
import { getList } from './virtual-scroller-following.js';
import { handleVoice } from './virtual-scroller-announcements.js';

/** Computes totalItems for WarVirtualScroller. */
export function getTotalItems(host: VirtualScrollerHost): number {
  if (host.fetchRange) {
    const known = handleKnownTotal(host);
    if (known !== null) return known;
    const size = Math.max(1, host.blockSize);
    return Math.max(
      host.estimatedTotal ?? 0,
      host.src.extent +
        (host.hasMore ? Math.max(0, host.overshootBlocks) * size : 0),
    );
  }
  if (host.rows) return host.rows.length;
  return Math.max(0, host.itemCount ?? getList(host)?.length ?? 0);
}

/** Computes paged for WarVirtualScroller. */
export function getPaged(host: VirtualScrollerHost): boolean {
  return host.paginationMode === 'paged' && !!host.fetchRange;
}

/** Computes pageBase for WarVirtualScroller. */
export function getPageBase(host: VirtualScrollerHost): number {
  return getPaged(host)
    ? Math.max(0, host.currentPage) * Math.max(1, host.pageSize)
    : 0;
}

/** Executes knownTotal for WarVirtualScroller. */
export function handleKnownTotal(host: VirtualScrollerHost): number | null {
  const all = host.totalCount ?? (getPaged(host) ? null : host.src.total);
  if (!getPaged(host)) return all;
  const rest =
    host.totalCount === null ? null : host.totalCount - getPageBase(host);
  const page = Math.max(1, host.pageSize);
  return rest === null
    ? (host.src.total ?? null)
    : Math.max(0, Math.min(page, rest));
}

/** Computes totalKnown for WarVirtualScroller. */
export function getTotalKnown(host: VirtualScrollerHost): boolean {
  return !host.fetchRange || handleKnownTotal(host) !== null;
}

/** Executes itemAt for WarVirtualScroller. */
export function handleItemAt(host: VirtualScrollerHost, index: number): unknown {
  if (host.fetchRange) return host.src.row(index);
  return host.rows ? host.rows[index]?.item : host.items?.[index];
}

/** Executes sourceOptions for WarVirtualScroller. */
export function handleSourceOptions(host: VirtualScrollerHost): VirtualScrollerSourceOptions {
  const base = getPageBase(host);
  const user = host.fetchRange;
  return {
    fetchRange: (request) =>
      user
        ? user({
            ...request,
            start: request.start + base,
            end: request.end + base,
          })
        : Promise.resolve([]),
    blockSize: host.blockSize,
    maxCachedBlocks: host.maxCachedBlocks,
    policy: host.evictionPolicy,
    maxConcurrent: host.maxConcurrentRequests,
    prefetch: host.prefetchBlocks,
    debounce: host.fetchDebounce,
    debounceMode: host.fetchDebounceMode,
    velocityThreshold: host.scrollVelocityThreshold,
    retryAttempts: host.retryAttempts,
    retryBase: host.retryBase,
    retryMax: host.retryMax,
    paused: host.paused || (host.pauseWhenOffline && host.offline),
    cursor: host.cursorMode,
  };
}

/** Executes getCacheState for WarVirtualScroller. */
export function getCacheState(host: VirtualScrollerHost): ReturnType<VirtualScrollerSource['getCacheState']> {
  return host.src.getCacheState();
}

/** Executes purgeCache for WarVirtualScroller. */
export function handlePurgeCache(host: VirtualScrollerHost): void {
  host.src.purge('manual');
  host.needKey = '';
  host.requestUpdate();
}

/** Executes invalidateBlocks for WarVirtualScroller. */
export function handleInvalidateBlocks(host: VirtualScrollerHost, blocks: number[]): void {
  host.src.invalidate(blocks);
}

/** Executes refreshData for WarVirtualScroller. */
export function syncRefreshData(host: VirtualScrollerHost): void {
  host.src.refresh();
}

/** Executes retryFailed for WarVirtualScroller. */
export function handleRetryFailed(host: VirtualScrollerHost): void {
  host.src.retryFailed();
}

/** Executes cancelRequests for WarVirtualScroller. */
export function handleCancelRequests(host: VirtualScrollerHost): void {
  host.src.cancelAll('manual');
}

/** Computes isLoading for WarVirtualScroller. */
export function isLoading(host: VirtualScrollerHost): boolean {
  return host.loading || host.pulling || host.src.inFlight > 0;
}

/** Computes emptyReason for WarVirtualScroller. */
export function getEmptyReason(host: VirtualScrollerHost): 'no-data' | 'filtered' | null {
  const settled = host.fetchRange
    ? host.src.done
    : host.items !== null || host.itemCount !== null;
  if (!settled || host.isLoading || host.totalItems > 0) return null;
  return host.filtered ? 'filtered' : 'no-data';
}

/** Executes goToPage for WarVirtualScroller. */
export function handleGoToPage(host: VirtualScrollerHost, page: number): void {
  const from = host.currentPage;
  host.currentPage = Math.max(0, Math.floor(page));
  if (from !== host.currentPage)
    host.send('pagechanged', { from, to: host.currentPage });
}

/** Executes loadMoreDone for WarVirtualScroller. */
export function loadMoreDone(host: VirtualScrollerHost): void {
  host.pendingEnd = false;
  host.pendingStart = false;
  host.requestUpdate();
}

/** Executes loadStarted for WarVirtualScroller. */
export function loadStarted(host: VirtualScrollerHost): void {
  if (host.loadActive === 0 && host.liveTimer === undefined)
    host.loadedSince = 0;
  host.loadActive++;
  if (host.announce && !host.disableAnnouncements)
    handleVoice(host, host.t('loadStart'), false, host.announceThrottleMs ?? host.announcementDebounceMs);
  host.requestUpdate();
}

/** Executes loadEnded for WarVirtualScroller. */
export function loadEnded(host: VirtualScrollerHost, count: number): void {
  host.loadActive = Math.max(0, host.loadActive - 1);
  host.loadedSince += count;
  if (host.loadActive === 0 && host.announce && !host.disableAnnouncements)
    handleVoice(host, host.t('loadDone', {
        count: host.loadedSince,
        total: host.totalItems,
      }), false, host.announceThrottleMs ?? host.announcementDebounceMs);
  host.requestUpdate();
}

/** Executes loadFailed for WarVirtualScroller. */
export function loadFailed(host: VirtualScrollerHost): void {
  host.loadActive = Math.max(0, host.loadActive - 1);
  if (host.announce && !host.disableAnnouncements)
    handleVoice(host, host.t('loadError'), true, 0);
  host.requestUpdate();
}

/** Executes collated for WarVirtualScroller. */
export function handleCollated(host: VirtualScrollerHost, c: Intl.Collator, text: string, query: string): boolean {
  if (host.typeaheadMatchMode === 'startsWith')
    return c.compare(text.slice(0, query.length), query) === 0;
  for (let i = 0; i + query.length <= text.length; i++)
    if (c.compare(text.slice(i, i + query.length), query) === 0) return true;
  return false;
}

/** Executes retryAfterError for WarVirtualScroller. */
export function handleRetryAfterError(host: VirtualScrollerHost): void {
  host.errorRetries++;
  host.send('retry', { attempt: host.errorRetries });
}
