import type { DataListHost } from './data-list-host.js';
import type { RequestRun } from './data-list-types.js';
import type { WarDataListKey,WarDataListMutation,WarDataListMutationResult,WarDataListProvider,WarDataListRequest,WarDataListResponse } from './types.js';
import { handleSetItems } from './data-list-items-source.js';
import { setMode } from './data-list-reconcile-mode.js';

/** Executes request for WarDataList. */
export function handleRequest(host: DataListHost, run: RequestRun): WarDataListRequest {
  const client =
    run.provider && host.activeMode === 'client' && host.mode !== 'server';
  return {
    start: client ? 0 : run.append ? host.rawItems.length : host.start,
    count: client ? clientCount(host) : host.pageSize || host.count,
    sort: client ? undefined : host.sort,
    filter: client ? undefined : host.filter,
    cursor: run.append ? host.nextCursor : host.cursor,
    signal: run.controller.signal,
  };
}

/** Executes clientCount for WarDataList. */
export function clientCount(host: DataListHost): number {
  return host.mode === 'auto' && host.total !== undefined
    ? host.total
    : Number.MAX_SAFE_INTEGER;
}

/** Executes decideMode for WarDataList. */
export function applyAutoMode(host: DataListHost, response: WarDataListResponse, run: RequestRun): boolean {
  if (host.mode !== 'auto' || host.modeSettled) return false;
  host.modeSettled = true;
  const client =
    response.total !== undefined && response.total <= host.autoThreshold;
  setMode(host, client ? 'client' : 'server', 'auto');
  if (client && response.items.length < response.total!) {
    host.total = response.total;
    finish(host, run);
    host.load();
    return true;
  }
  return false;
}

/** Executes finish for WarDataList. */
export function finish(host: DataListHost, run: RequestRun): void {
  for (const cleanup of run.cleanups) cleanup();
  run.cleanups.clear();
  host.runs.delete(run);
}

/** Executes accept for WarDataList. */
export function applyAccept(host: DataListHost, value: unknown): void {
  if (!Array.isArray(value))
    throw new TypeError('WarDataList source must return an array.');
  handleSetItems(host, value);
  host.state('ready');
  if (host.pendingPatches.length) {
    const patches = host.pendingPatches.splice(0);
    host.applyPatch(patches);
  }
}

/** Executes cached for WarDataList. */
export async function loadCachedResponse(host: DataListHost, run: RequestRun, provider: WarDataListProvider, request: WarDataListRequest,): Promise<WarDataListResponse> {
  const store = host.cacheStore!;
  const result = await store.get(provider, request);
  if (result.status !== 'miss')
    host.event('cacheHit', {
      request,
      stale: result.status === 'stale',
      hits: store.hits,
      misses: store.misses,
    });
  if (result.revalidation) {
    host.revalidating = true;
    void result.revalidation.then((fresh) => {
      host.revalidating = false;
      if (
        fresh &&
        host.latestRun === run &&
        !host.runs.has(run) &&
        !run.append &&
        host.cacheStore === store
      ) {
        host.total = fresh.total;
        host.nextCursor = fresh.nextCursor;
        host.hasMore = fresh.hasMore;
        host.applySource(fresh.items);
        host.event('dataLoad', {
          request,
          response: fresh,
          attempt: 1,
          revalidated: true,
        });
      }
      host.requestUpdate();
    });
  }
  return result.response;
}

/** Executes mutate for WarDataList. */
export function applyMutate(host: DataListHost, mutation: WarDataListMutation): Promise<WarDataListMutationResult> {
  const previous = host.mutationQueues.get(mutation.key) ?? Promise.resolve();
  const run = previous.then(() => handleRunMutation(host, mutation));
  host.mutationQueues.set(mutation.key, run);
  void run.finally(() => {
    if (host.mutationQueues.get(mutation.key) === run)
      host.mutationQueues.delete(mutation.key);
  });
  return run;
}

/** Executes indexOfKey for WarDataList. */
export function indexOfKey(host: DataListHost, key: WarDataListKey): number {
  return host.rawItems.findIndex((item, i) => host.getKey(item, i) === key);
}

/** Builds the optimistic item list for a mutation. */
function applyOptimisticMutation(host: DataListHost, mutation: WarDataListMutation, index: number): unknown[] {
  const next = [...host.rawItems];
  if (mutation.type === 'add') {
    const at = Math.max(
      0,
      Math.min(next.length, mutation.index ?? next.length),
    );
    next.splice(at, 0, mutation.item);
  } else if (index >= 0) {
    if (mutation.type === 'remove') next.splice(index, 1);
    else next[index] = mutation.item;
  }
  return next;
}

/** Reverts an optimistic mutation after its commit failed. */
function applyMutationRollback(
  host: DataListHost,
  mutation: WarDataListMutation,
  index: number,
  before: unknown,
  wasSelected: boolean,
  error: unknown,
): WarDataListMutationResult {
  const { type, key } = mutation;
  host.pendingKeys.delete(key);
  const items = [...host.rawItems];
  const at = indexOfKey(host, key);
  if (type === 'add') {
    if (at >= 0) items.splice(at, 1);
  } else if (type === 'update') {
    if (at >= 0) items[at] = before;
  } else {
    items.splice(Math.min(index, items.length), 0, before);
    if (wasSelected) host.selectedKeys = [...host.selectedKeys, key];
  }
  handleSetItems(host, items);
  host.announcement = `Could not save, change reverted`;
  host.announcementAt = Date.now();
  return settleMutation(host, { status: 'rolledBack', type, key, error });
}

/** Executes runMutation for WarDataList. */
export async function handleRunMutation(host: DataListHost, mutation: WarDataListMutation,): Promise<WarDataListMutationResult> {
  const { type, key } = mutation;
  const index = indexOfKey(host, key);
  const before = index >= 0 ? host.rawItems[index] : undefined;
  const wasSelected = host.selectedKeys.includes(key);
  const next = applyOptimisticMutation(host, mutation, index);
  host.pendingKeys.add(key);
  handleSetItems(host, next);
  host.selectedKeys =
    type === 'remove'
      ? host.selectedKeys.filter((k) => k !== key)
      : host.selectedKeys;
  try {
    const result = await mutation.commit();
    host.pendingKeys.delete(key);
    if (
      type !== 'remove' &&
      result !== undefined &&
      result !== null &&
      typeof result === 'object'
    ) {
      const at = indexOfKey(host, key);
      const replaced = [...host.rawItems];
      if (at >= 0) replaced[at] = result;
      handleSetItems(host, replaced);
    } else host.requestUpdate();
    return settleMutation(host, { status: 'committed', type, key });
  } catch (error) {
    return applyMutationRollback(host, mutation, index, before, wasSelected, error);
  }
}

/** Executes settleMutation for WarDataList. */
export function settleMutation(host: DataListHost, result: WarDataListMutationResult,): WarDataListMutationResult {
  host.event('mutationSettled', result);
  return result;
}

/** Executes invalidateCache for WarDataList. */
export function invalidateCache(host: DataListHost, predicate?: (params: unknown, key: string) => boolean,): number {
  return host.cacheStore?.invalidate(predicate) ?? 0;
}
