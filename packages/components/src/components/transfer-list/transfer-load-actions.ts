import { type TransferKey } from './transfer-model.js';
import { getSideFilter } from './transfer-view.js';
import { emitTransferEvent } from './transfer-events.js';
import { loadItems } from './transfer-load-items.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Gets server filter. */
export function getServerFilter(host: WarTransferListHost, q: string): void {
    clearTimeout(host.serverTimer);
    if (q.length > 0 && q.length < host.minFilterLength) return;
    const wait = host.filterDebounceMs ?? 0;
    const go = (): void => void loadItems(host, 'filter');
    if (wait > 0) host.serverTimer = setTimeout(go, wait);
    else go();
  }

/** Aborts the request in flight, if any. */
export function applyAbortPending(host: WarTransferListHost): void {
    if (host.abort) {
      host.abort.abort();
      emitTransferEvent(host, 'loadabort', 'onLoadAbort', { requestId: host.requestId });
      host.abort = undefined;
      host.isLoadingInternal = false;
    }
  }

/** Applies page. */
export function applyPage(host: WarTransferListHost, page: number, items: readonly unknown[]): void {
    host.loadedPage = page;
    host.items = items;
  }

/** Applies finish. */
export function applyFinish(host: WarTransferListHost, id: number, kind: string, count: number, failed = false): void {
    clearTimeout(host.loadTimer);
    host.isLoadingInternal = false;
    host.isDelayed = false;
    emitTransferEvent(host, 'loadend', 'onLoadEnd', { requestId: id, kind, count, failed });
    host.requestUpdate();
  }

/** Reloads the data from the first request. */
export function applyReload(host: WarTransferListHost): Promise<void> {
    host.pages?.clear();
    return loadItems(host, 'initial');
  }

/** Re-requests the failed request only. */
export function applyRetry(host: WarTransferListHost): Promise<void> {
    return loadItems(host, 'retry');
  }

/** Appends the next batch in infinite mode; one request at a time. */
export async function loadMore(host: WarTransferListHost): Promise<void> {
    if (!host.dataSource || host.isLoadingInternal || !host.hasMore) return;
    emitTransferEvent(host, 'loadmore', 'onLoadMore', { count: host.items.length });
    await loadItems(host, 'more');
  }

/** Shows another page in paged mode. */
export function setPage(host: WarTransferListHost, n: number): void {
    if (n === host.page) return;
    host.page = n;
    emitTransferEvent(host, 'pagechange', 'onPageChange', { page: n }, [n]);
  }

/** A payload that describes the selection without listing every key. */
export function getSelectionDescriptor(host: WarTransferListHost): {
    mode: string;
    filter: string;
    excludedKeys: TransferKey[];
  } {
    return {
      mode: host.isAllMatching ? 'all-matching' : 'loaded',
      filter: getSideFilter(host, 'source'),
      excludedKeys: [...host.excluded],
    };
  }
