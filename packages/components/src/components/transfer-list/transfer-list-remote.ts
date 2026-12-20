import type { TransferLoadRequest } from './transfer-list-data-types.js';
import { handleFire } from './transfer-list-events.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { handleNormalizeOptions } from './transfer-list-messages.js';
import { getIds, handleBuckets, handleC } from './transfer-list-model.js';
import { handleFilterOf, handleViewOf } from './transfer-list-filter-state.js';
import { TransferCache } from './transfer-load.js';
import { transferNormalize } from './transfer-model.js';
import type { TransferKey } from './transfer-model.js';

/** Executes queryRemote for WarTransferList. */
export function handleQueryRemote(host: TransferListHost, side: string): void {
  const internals = getTransferListInternals(host);
  if (host.filterMode !== 'server' || !host.dataProvider) return;
  internals.aborts.get(side)?.abort();
  const ctl = new AbortController();
  internals.aborts.set(side, ctl);
  const v = handleViewOf(host, side);
  void host.dataProvider(side, {
    query: handleFilterOf(host, side),
    chips: v.chips,
    sort: v.sort,
    offset: 0,
    limit: host.pageSize,
    signal: ctl.signal,
  }).then(
    (r) => {
      if (ctl.signal.aborted || internals.aborts.get(side) !== ctl) return;
      const known = transferNormalize(r.items, handleNormalizeOptions(host));
      const fresh = known.entries.map((e) => internals.byCanon.get(e.canon) ?? e);
      for (const e of fresh)
        if (!internals.byCanon.has(e.canon)) internals.byCanon.set(e.canon, e);
      internals.remote.set(side, fresh);
      internals.rev++;
      internals.remoteTotal.set(side, r.total ?? fresh.length);
      host.requestUpdate();
    },
    () => undefined,
  );
}

/** Executes checkMissing for WarTransferList. */
export function handleCheckMissing(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  if (host.loading) return;
  const missing: TransferKey[] = [];
  for (const id of getIds(host))
    for (const k of handleBuckets(host)[id] ?? [])
      if (
        !internals.byCanon.has(handleC(host, k)) &&
        !missing.some((m) => handleC(host, m) === handleC(host, k))
      )
        missing.push(k);
  const sig = JSON.stringify(missing.map(String));
  if (sig === internals.lastMissing) return;
  internals.lastMissing = sig;
  if (!missing.length) return;
  handleFire(host, 'missingkeys', 'onMissingKeys', { keys: missing }, [missing]);
  if (host.missingKeyPolicy === 'prune' && host.value === undefined) {
    const gone = new Set(missing.map((m) => handleC(host, m)));
    const b = handleBuckets(host);
    for (const id of getIds(host))
      internals.uncontrolled[id] = (b[id] ?? []).filter(
        (k) => !gone.has(handleC(host, k)),
      );
  }
}

/** Computes totalCount for WarTransferList. */
export function getTotalCount(host: TransferListHost): number | undefined {
  const internals = getTransferListInternals(host);
  return internals.total;
}

/** Executes serverFilter for WarTransferList. */
export function handleServerFilter(host: TransferListHost, q: string): void {
  const internals = getTransferListInternals(host);
  clearTimeout(internals.serverTimer);
  if (q.length > 0 && q.length < host.minFilterLength) return;
  const wait = host.filterDebounceMs ?? 0;
  const go = (): void => void load(host, 'filter');
  if (wait > 0) internals.serverTimer = setTimeout(go, wait);
  else go();
}

/** Executes abortPending for WarTransferList. */
export function handleAbortPending(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  if (internals.abort) {
    internals.abort.abort();
    handleFire(host, 'loadabort', 'onLoadAbort', { requestId: internals.requestId });
    internals.abort = undefined;
    internals.loading = false;
  }
}

type LoadKind = 'initial' | 'page' | 'filter' | 'more' | 'retry';
type LoadResult = readonly unknown[] | { items: readonly unknown[]; total?: number; hasMore?: boolean };

/** Extracts the item list from a data source result. */
function getResultItems(r: LoadResult): readonly unknown[] {
  return Array.isArray(r) ? (r as readonly unknown[]) : (r as { items: readonly unknown[] }).items;
}

/** Builds the request parameters for a load. */
function createLoadParams(host: TransferListHost, kind: LoadKind, page: number, limit: number): TransferLoadRequest {
  const lastParams = getTransferListInternals(host).lastParams;
  return kind === 'retry' && lastParams
    ? lastParams
    : {
        signal: new AbortController().signal,
        offset: kind === 'more' ? host.items.length : (page - 1) * limit,
        limit,
        page,
        filter: handleFilterOf(host, 'source').trim(),
        requestId: 0,
      };
}

/** Aborts the running load and enters the loading state. */
function startLoad(host: TransferListHost, kind: LoadKind, params: TransferLoadRequest): TransferLoadRequest {
  const internals = getTransferListInternals(host);
  if (internals.abort && (kind !== 'filter' || host.cancelOnFilterChange)) {
    internals.abort.abort();
    handleFire(host, 'loadabort', 'onLoadAbort', { requestId: internals.requestId });
  }
  const ctl = new AbortController();
  internals.abort = ctl;
  const id = ++internals.requestId;
  const req = { ...params, signal: ctl.signal, requestId: id };
  internals.lastParams = req;
  internals.loading = true;
  internals.loadError = undefined;
  internals.delayed = false;
  clearTimeout(internals.loadTimer);
  internals.loadTimer = setTimeout(() => {
    internals.delayed = true;
    host.requestUpdate();
  }, host.loadingDelay);
  handleFire(host, 'loadstart', 'onLoadStart', { requestId: id, kind });
  host.requestUpdate();
  return req;
}

/** Prefetches the pages next to the given one. */
function loadAdjacentPages(host: TransferListHost, req: TransferLoadRequest, limit: number): void {
  const internals = getTransferListInternals(host);
  const ds = host.dataSource;
  if (!ds) return;
  for (const n of [req.page - 1, req.page + 1])
    if (n >= 1 && !internals.pages?.has(n))
      void ds({ ...req, page: n, offset: (n - 1) * limit, requestId: ++internals.requestId }).then(
        (x) => internals.pages?.set(n, getResultItems(x)),
        () => undefined,
      );
}

/** Stores a loaded result into the host. */
function applyLoadResult(host: TransferListHost, req: TransferLoadRequest, kind: LoadKind, r: LoadResult, limit: number): readonly unknown[] {
  const internals = getTransferListInternals(host);
  const items = getResultItems(r);
  const meta = Array.isArray(r) ? {} : (r as { total?: number; hasMore?: boolean });
  internals.total = meta.total ?? internals.total;
  if (host.loadMode === 'paged') {
    internals.pages ??= new TransferCache(host.maxCachedPages, host.evictionPolicy, (k, v) =>
      host.onEvict?.({ page: k, items: v }),
    );
    internals.pages.set(req.page, items);
    applyPage(host, req.page, items);
    if (host.prefetchAdjacentPages) loadAdjacentPages(host, req, limit);
  } else {
    host.items = kind === 'more' ? [...host.items, ...items] : items;
    host.hasMore =
      meta.hasMore ?? (internals.total !== undefined ? host.items.length < internals.total : items.length >= limit);
  }
  return items;
}

/** Executes load for WarTransferList. */
export async function load(host: TransferListHost, kind: LoadKind, attempt = 1): Promise<void> {
  const internals = getTransferListInternals(host);
  const ds = host.dataSource;
  if (!ds) return;
  const limit = host.loadMode === 'paged' ? host.pageSize : host.batchSize;
  const page = host.loadMode === 'paged' ? host.page : 1;
  const params = createLoadParams(host, kind, page, limit);
  if (host.loadMode === 'paged' && kind !== 'filter' && internals.pages?.has(page) && kind !== 'retry') {
    applyPage(host, page, internals.pages.get(page) ?? []);
    return;
  }
  const req = startLoad(host, kind, params);
  const ctl = internals.abort as AbortController;
  const id = req.requestId;
  try {
    const r = await ds(req);
    if (ctl.signal.aborted || id !== internals.requestId) return;
    handleFinish(host, id, kind, applyLoadResult(host, req, kind, r, limit).length);
  } catch (error) {
    if (ctl.signal.aborted || id !== internals.requestId) return;
    internals.loadError = error;
    handleFire(host, 'loaderror', 'onLoadError', {
      error,
      params: { offset: req.offset, limit: req.limit, page: req.page, filter: req.filter },
      attempt,
    });
    handleFinish(host, id, kind, 0, true);
    if (host.retryPolicy === 'auto' && attempt <= host.maxRetries) void load(host, 'retry', attempt + 1);
  }
}

/** Executes applyPage for WarTransferList. */
export function applyPage(host: TransferListHost, page: number, items: readonly unknown[]): void {
  const internals = getTransferListInternals(host);
  internals.loadedPage = page;
  host.items = items;
}

/** Executes finish for WarTransferList. */
export function handleFinish(host: TransferListHost, id: number, kind: string, count: number, failed = false): void {
  const internals = getTransferListInternals(host);
  clearTimeout(internals.loadTimer);
  internals.loading = false;
  internals.delayed = false;
  handleFire(host, 'loadend', 'onLoadEnd', { requestId: id, kind, count, failed });
  host.requestUpdate();
}

/** Executes reload for WarTransferList. */
export function handleReload(host: TransferListHost): Promise<void> {
  const internals = getTransferListInternals(host);
  internals.pages?.clear();
  return load(host, 'initial');
}

/** Executes retry for WarTransferList. */
export function handleRetry(host: TransferListHost): Promise<void> {
  return load(host, 'retry');
}

/** Executes loadMore for WarTransferList. */
export async function loadMore(host: TransferListHost): Promise<void> {
  const internals = getTransferListInternals(host);
  if (!host.dataSource || internals.loading || !host.hasMore) return;
  handleFire(host, 'loadmore', 'onLoadMore', { count: host.items.length });
  await load(host, 'more');
}

/** Executes setPage for WarTransferList. */
export function setPage(host: TransferListHost, n: number): void {
  if (n === host.page) return;
  host.page = n;
  handleFire(host, 'pagechange', 'onPageChange', { page: n }, [n]);
}
