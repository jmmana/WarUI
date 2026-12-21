import { TransferCache } from './transfer-load.js';

import { type TransferLoadRequest } from './transfer-data-types.js';

import { getSideFilter } from './transfer-view.js';

import { emitTransferEvent } from './transfer-events.js';

import { applyPage, applyFinish } from './transfer-load-actions.js';
import type { WarTransferListHost } from './transfer-host.js';


/** Why a load starts. */
type LoadKind = 'initial' | 'page' | 'filter' | 'more' | 'retry';

/** The items of a data source answer, whether it is a list or a page object. */
function getAnswerItems(answer: unknown): readonly unknown[] {
  return Array.isArray(answer)
    ? (answer as readonly unknown[])
    : (answer as { items: readonly unknown[] }).items;
}

/** Builds the request parameters of one load. */
function buildLoadParams(host: WarTransferListHost, kind: LoadKind, limit: number, page: number): TransferLoadRequest {
  return kind === 'retry' && host.lastParams
    ? host.lastParams
    : {
        signal: new AbortController().signal,
        offset: kind === 'more' ? host.items.length : (page - 1) * limit,
        limit,
        page,
        filter: getSideFilter(host, 'source').trim(),
        requestId: 0,
      };
}

/** Aborts the request in flight, then marks the host as loading with the new request. */
function beginLoad(host: WarTransferListHost, kind: LoadKind, params: TransferLoadRequest): { ctl: AbortController; id: number; req: TransferLoadRequest } {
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
  return { ctl, id, req };
}

/** Caches the previous and next pages in the background. */
function prefetchAdjacentPages(host: WarTransferListHost, ds: NonNullable<WarTransferListHost['dataSource']>, req: TransferLoadRequest, limit: number): void {
  for (const n of [req.page - 1, req.page + 1])
    if (n >= 1 && !host.pages?.has(n))
      void ds({
        ...req,
        page: n,
        offset: (n - 1) * limit,
        requestId: ++host.requestId,
      }).then(
        (x) => host.pages?.set(n, getAnswerItems(x)),
        () => undefined,
      );
}

/** Stores a loaded page in the page cache and shows it. */
function applyLoadedPage(host: WarTransferListHost, ds: NonNullable<WarTransferListHost['dataSource']>, req: TransferLoadRequest, items: readonly unknown[], limit: number): void {
  host.pages ??= new TransferCache(
    host.maxCachedPages,
    host.evictionPolicy,
    (k, v) => host.onEvict?.({ page: k, items: v }),
  );
  host.pages.set(req.page, items);
  applyPage(host, req.page, items);
  if (host.prefetchAdjacentPages) prefetchAdjacentPages(host, ds, req, limit);
}

/** Reports a failed load and retries it when the policy asks for it. */
function handleLoadFailure(host: WarTransferListHost, error: unknown, req: TransferLoadRequest, id: number, kind: LoadKind, attempt: number): void {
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

/** Loads items. */
export async function loadItems(host: WarTransferListHost, kind: LoadKind, attempt = 1): Promise<void> {
  const ds = host.dataSource;
  if (!ds) return;
  const limit = host.loadMode === 'paged' ? host.pageSize : host.batchSize;
  const page = host.loadMode === 'paged' ? host.page : 1;
  const params = buildLoadParams(host, kind, limit, page);
  if (
    host.loadMode === 'paged' &&
    kind !== 'filter' &&
    host.pages?.has(page) &&
    kind !== 'retry'
  ) {
    applyPage(host, page, host.pages.get(page) ?? []);
    return;
  }
  const { ctl, id, req } = beginLoad(host, kind, params);
  try {
    const r = await ds(req);
    if (ctl.signal.aborted || id !== host.requestId) return;
    const items = getAnswerItems(r);
    const meta = Array.isArray(r)
      ? {}
      : (r as { total?: number; hasMore?: boolean });
    host.total = meta.total ?? host.total;
    if (host.loadMode === 'paged') applyLoadedPage(host, ds, req, items, limit);
    else {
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
    handleLoadFailure(host, error, req, id, kind, attempt);
  }
}
