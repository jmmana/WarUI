import type { DataViewHost } from './data-view-host.js';
import type {
  WarDataViewQuery,
  WarDataViewItem,
  WarDataViewProvider,
  WarDataViewError,
  WarDataViewKey,
  WarDataViewCallback,
  WarDataViewMutation,
  WarDataViewDataProvider,
} from './types.js';
import { loadFeature } from '../../base/features.js';
import { dev } from './data-view-constants.js';
import { applyStream } from './data-view-stream-control.js';
import { reindex } from './data-view-masonry-strip-index.js';

/** Executes start for WarDataView. */
export function openSrc(
  host: DataViewHost,
  refresh: boolean,
  query: WarDataViewQuery,
): Promise<void> {
  const source = host.source;
  if (!host.isConnected) return Promise.resolve();
  if (source == null || Array.isArray(source)) {
    if (source !== undefined) host.accept(source ?? [], 'load');
    return Promise.resolve();
  }
  if (
    typeof source === 'object' &&
    ('subscribe' in source || Symbol.asyncIterator in source)
  ) {
    applyStream(host, source);
    return Promise.resolve();
  }
  const savedQuery = { ...query };
  if (host.concurrency === 'queue') {
    const generation = host.generation;
    const epoch = host.queueEpoch;
    const next = host.queue.then(() => {
      if (
        generation === host.generation &&
        epoch === host.queueEpoch &&
        host.isConnected
      )
        return host.request(source, refresh, savedQuery);
    });
    host.queue = next;
    return next;
  }
  if (host.concurrency === 'latest-wins') host.cancel();
  return host.request(source, refresh, savedQuery);
}
/** Executes remoteModule for WarDataView. */
export async function remoteModule(
  host: DataViewHost,
): Promise<typeof import('./features/remote.js')> {
  return (await loadFeature<typeof import('./features/remote.js')>(
    host,
    'remote',
  ))!;
}
/** Runs a public remote call; a failed load is reported as a query error. */
export function handleRemoteCall(
  host: DataViewHost,
  run: (module: typeof import('./features/remote.js')) => Promise<void>,
): Promise<void> {
  const loaded = remoteLoaded(host);
  if (loaded) return run(loaded);
  return remoteModule(host).then(
    (module: typeof import('./features/remote.js') | undefined) =>
      module
        ? run(module)
        : host.onQueryError?.(new Error('no remote')),
  );
}
/** Executes remoteLoaded for WarDataView. */
export function remoteLoaded(host: DataViewHost) {
  return host.feature<typeof import('./features/remote.js')>('remote');
}
/** Executes request for WarDataView. */
export function handleRequest(
  host: DataViewHost,
  source: Promise<WarDataViewItem[]> | WarDataViewProvider,
  refresh: boolean,
  query: WarDataViewQuery,
  revalidate = false,
): Promise<void> {
  const loaded = remoteLoaded(host);
  const run = (m: typeof import('./features/remote.js')) => {
    host.loadQueued = false;
    return m.request.call(host, source, refresh, query, revalidate);
  };
  return loaded ? run(loaded) : handleRemoteLoad(host, query, run);
}
/**
 * Runs `run` once the remote code is here. If it cannot load, the view goes to
 * the error state once, and Retry repeats the request.
 */
export function handleRemoteLoad(
  host: DataViewHost,
  query: WarDataViewQuery,
  run: (module: typeof import('./features/remote.js')) => void | Promise<void>,
): Promise<void> {
  host.loadQueued = true;
  return remoteModule(host).then(
    (module: typeof import('./features/remote.js') | undefined) => {
      if (module) return run(module);
      if (!host.loadQueued) return;
      host.loadQueued = false;
      host.lastQuery = query;
      host.setLoadState('loading', 'request');
      fail(host, {
        message: host.getMessage('announce.loadError'),
      } as WarDataViewError);
    },
  );
}
/** Executes fail for WarDataView. */
export function fail(host: DataViewHost, error: WarDataViewError): void {
  const initial = !host.rows.length;
  host.failure = error;
  host.attempt = 0;
  const detail = { error, request: { ...host.lastQuery } };
  host.loadError?.(detail);
  host.emit('load-error', detail);
  if (!host.keepDataOnError && host.errorMode !== 'inline') {
    host.rows = [];
    host.keyed.clear();
  }
  host.setLoadState('error', 'rejected');
  if (initial)
    void host.updateComplete.then(() => {
      if (host.state === 'error' && host.isConnected)
        host.renderRoot
          .querySelector<HTMLButtonElement>('[role="alert"] button')
          ?.focus();
    });
}
/** Executes cancel for WarDataView. */
export function cancel(host: DataViewHost): void {
  host.queueEpoch++;
  const runs = [...host.runs];
  host.runs.clear();
  for (const run of runs) {
    run.controller.abort();
    host.onRequestCancelled?.();
    host.emit('request-cancelled', {});
  }
  if (runs.length) {
    host.attempt = 0;
    host.setLoadState(runs[0]!.previous, 'cancelled');
  }
}
/** Executes detachSource for WarDataView. */
export function detachSource(host: DataViewHost): void {
  host.generation++;
  host.cancel();
  const stop = host.stopStream;
  host.stopStream = undefined;
  stop?.();
  if (host.frame !== undefined) cancelAnimationFrame(host.frame);
  host.frame = undefined;
  host.emissions = [];
  host.paused = false;
}
/** Executes notifyChanged for WarDataView. */
export function notifyChanged(
  host: DataViewHost,
  keys: WarDataViewKey | readonly WarDataViewKey[],
): void {
  for (const key of typeof keys === 'string' || typeof keys === 'number'
    ? [keys]
    : keys) {
    if (host.keyed.has(key)) host.dirty.add(key);
    else if (dev()) console.warn('WarDataView unknown key', key);
  }
  host.requestUpdate();
}
/** Executes setItemField for WarDataView. */
export function setItemField(
  host: DataViewHost,
  key: WarDataViewKey,
  field: string,
  value: unknown,
): void {
  const item = host.keyed.get(key);
  if (!item) {
    host.notifyChanged(key);
    return;
  }
  item[field] = value;
  host.notifyChanged(key);
  reindex(host);
}
/** Executes batchUpdates for WarDataView. */
export function batchUpdates(
  host: DataViewHost,
  fn: WarDataViewCallback,
): void {
  host.batchFrame = true;
  try {
    fn();
  } finally {
    host.requestUpdate();
  }
}
/** Computes pendingMutations for WarDataView. */
export function pendingMutations(host: DataViewHost): WarDataViewKey[] {
  return [...host.pending.keys()];
}
/** Executes settle for WarDataView. */
export function settle(
  host: DataViewHost,
  kind: WarDataViewMutation['kind'],
  keys: WarDataViewKey[],
  outcome: 'pending' | 'commit' | 'rollback',
  error?: WarDataViewError,
  extra?: Partial<WarDataViewMutation>,
): void {
  for (const key of keys) {
    if (outcome === 'pending' && !host.pending.has(key))
      host.baseline.set(key, host.keyed.get(key));
    const count =
      (host.pending.get(key) ?? 0) + (outcome === 'pending' ? 1 : -1);
    if (count > 0) host.pending.set(key, count);
    else host.pending.delete(key);
  }
  const detail: WarDataViewMutation = {
    kind,
    keys,
    ...(error ? { error } : {}),
    ...extra,
  };
  const handler =
    outcome === 'pending'
      ? host.onMutationPending
      : outcome === 'commit'
        ? host.onMutationCommit
        : host.onMutationRollback;
  handler?.(detail);
  host.emit(`mutation-${outcome}`, detail);
  host.requestUpdate();
}
/** Executes writer for WarDataView. */
export function writer<K extends 'insert' | 'update' | 'remove'>(
  host: DataViewHost,
  kind: K,
) {
  return host.dataProvider?.[kind];
}
/** Executes addItems for WarDataView. */
export function createItems(
  host: DataViewHost,
  items: WarDataViewItem | WarDataViewItem[],
): Promise<void> | void {
  const insert = host.writer('insert');
  if (!insert) return host.localAdd(items);
  return applyRemoteAdd(host, items, insert);
}
/** Executes remoteAdd for WarDataView. */
export function applyRemoteAdd(
  host: DataViewHost,
  items: WarDataViewItem | WarDataViewItem[],
  insert: NonNullable<WarDataViewDataProvider['insert']>,
): Promise<void> {
  const run = (m: typeof import('./features/remote.js')) =>
    m.remoteAdd.call(host, items, insert);
  const loaded = remoteLoaded(host);
  return loaded ? run(loaded) : remoteModule(host).then(run);
}
/** Executes updateItems for WarDataView. */
export function updateItems(
  host: DataViewHost,
  items: WarDataViewItem | WarDataViewItem[],
  replace = false,
): Promise<void> | void {
  const update = host.writer('update');
  if (!update) return host.localUpdate(items, replace);
  return applyRemoteUpdate(host, items, replace, update);
}
/** Executes remoteUpdate for WarDataView. */
export function applyRemoteUpdate(
  host: DataViewHost,
  items: WarDataViewItem | WarDataViewItem[],
  replace: boolean,
  update: NonNullable<WarDataViewDataProvider['update']>,
): Promise<void> {
  const run = (m: typeof import('./features/remote.js')) =>
    m.remoteUpdate.call(host, items, replace, update);
  const loaded = remoteLoaded(host);
  return loaded ? run(loaded) : remoteModule(host).then(run);
}
/** Executes removeItems for WarDataView. */
export function closeItems(
  host: DataViewHost,
  input:
    WarDataViewKey | WarDataViewItem | (WarDataViewKey | WarDataViewItem)[],
): Promise<void> | void {
  const remove = host.writer('remove');
  if (!remove) return host.localRemove(input);
  return applyRemoteRemove(host, input, remove);
}
/** Executes remoteRemove for WarDataView. */
export function applyRemoteRemove(
  host: DataViewHost,
  input:
    WarDataViewKey | WarDataViewItem | (WarDataViewKey | WarDataViewItem)[],
  remove: NonNullable<WarDataViewDataProvider['remove']>,
): Promise<void> {
  const run = (m: typeof import('./features/remote.js')) =>
    m.remoteRemove.call(host, input, remove);
  const loaded = remoteLoaded(host);
  return loaded ? run(loaded) : remoteModule(host).then(run);
}
