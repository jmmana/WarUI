import { TransferCache } from './transfer-load.js';

import { type TransferLoadRequest } from './transfer-data-types.js';

import { getSideFilter } from './transfer-view.js';

import { emitTransferEvent } from './transfer-events.js';

import { applyPage, applyFinish } from './transfer-load-actions.js';
import type { WarTransferListHost } from './transfer-host.js';


/** Loads items. */
export async function loadItems(host: WarTransferListHost, kind: 'initial' | 'page' | 'filter' | 'more' | 'retry', attempt = 1): Promise<void> {
    const ds = host.dataSource;
    if (!ds) return;
    const filter = getSideFilter(host, 'source').trim();
    const limit = host.loadMode === 'paged' ? host.pageSize : host.batchSize;
    const page = host.loadMode === 'paged' ? host.page : 1;
    const params: TransferLoadRequest =
      kind === 'retry' && host.lastParams
        ? host.lastParams
        : {
            signal: new AbortController().signal,
            offset: kind === 'more' ? host.items.length : (page - 1) * limit,
            limit,
            page,
            filter,
            requestId: 0,
          };
    if (
      host.loadMode === 'paged' &&
      kind !== 'filter' &&
      host.pages?.has(page) &&
      kind !== 'retry'
    ) {
      applyPage(host, page, host.pages.get(page) ?? []);
      return;
    }
    if (host.abort && (kind !== 'filter' || host.cancelOnFilterChange)) {
      host.abort.abort();
      emitTransferEvent(host, 'loadabort', 'onLoadAbort', { requestId: host.requestId });
    }
    const ctl = new AbortController();
    host.abort = ctl;
    const id = ++host.requestId;
    const req = { ...params, signal: ctl.signal, requestId: id };
    host.lastParams = req;
    host.isLoadingInternal = true;
    host.loadError = undefined;
    host.isDelayed = false;
    clearTimeout(host.loadTimer);
    host.loadTimer = setTimeout(() => {
      host.isDelayed = true;
      host.requestUpdate();
    }, host.loadingDelay);
    emitTransferEvent(host, 'loadstart', 'onLoadStart', { requestId: id, kind });
    host.requestUpdate();
    try {
      const r = await ds(req);
      if (ctl.signal.aborted || id !== host.requestId) return;
      const items = Array.isArray(r)
        ? (r as readonly unknown[])
        : (r as { items: readonly unknown[] }).items;
      const meta = Array.isArray(r)
        ? {}
        : (r as { total?: number; hasMore?: boolean });
      host.total = meta.total ?? host.total;
      if (host.loadMode === 'paged') {
        host.pages ??= new TransferCache(
          host.maxCachedPages,
          host.evictionPolicy,
          (k, v) => host.onEvict?.({ page: k, items: v }),
        );
        host.pages.set(req.page, items);
        applyPage(host, req.page, items);
        if (host.prefetchAdjacentPages)
          for (const n of [req.page - 1, req.page + 1])
            if (n >= 1 && !host.pages.has(n))
              void ds({
                ...req,
                page: n,
                offset: (n - 1) * limit,
                requestId: ++host.requestId,
              }).then(
                (x) =>
                  host.pages?.set(
                    n,
                    Array.isArray(x)
                      ? (x as readonly unknown[])
                      : (x as { items: readonly unknown[] }).items,
                  ),
                () => undefined,
              );
      } else {
        host.items = kind === 'more' ? [...host.items, ...items] : items;
        host.hasMore =
          meta.hasMore ??
          (host.total !== undefined
            ? host.items.length < host.total
            : items.length >= limit);
      }
      applyFinish(host, id, kind, items.length);
    } catch (error) {
      if (ctl.signal.aborted || id !== host.requestId) return;
      host.loadError = error;
      emitTransferEvent(host, 'loaderror', 'onLoadError', {
        error,
        params: {
          offset: req.offset,
          limit: req.limit,
          page: req.page,
          filter: req.filter,
        },
        attempt,
      });
      applyFinish(host, id, kind, 0, true);
      if (host.retryPolicy === 'auto' && attempt <= host.maxRetries)
        void loadItems(host, 'retry', attempt + 1);
    }
  }
