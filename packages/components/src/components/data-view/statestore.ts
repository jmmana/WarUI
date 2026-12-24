/** The rules of a slow state store: one write at a time, a time limit and no overwrite of newer changes. */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import { dataViewFeatures } from './features.js';
import { STATE_SLICES, type WarDataViewState, type WarDataViewStateSlice } from './state.js';

type Host = any;

/** Whether the persisted state of a view was found and applied; a promise while its store answers. */
export const restoreOutcomes = new WeakMap<object, boolean | Promise<boolean>>();

const running = new WeakMap<object, Promise<boolean>>();
const queued = new WeakMap<object, Promise<boolean>>();

/** Runs `save` after the one in progress; calls made meanwhile share one run, with the latest state. */
export function handleSaveInOrder(host: Host, save: () => Promise<boolean>): Promise<boolean> {
  const current = running.get(host);
  if (!current) {
    const run = save().finally(() => running.delete(host));
    running.set(host, run);
    return run;
  }
  const next =
    queued.get(host) ??
    current.then(() => {
      queued.delete(host);
      return handleSaveInOrder(host, save);
    });
  queued.set(host, next);
  return next;
}

/** `load`, or a rejection when it has not answered after `ms`. */
export function createTimedLoad<T>(load: () => T | Promise<T>, ms: number | undefined): Promise<T> {
  if (!ms) return Promise.resolve(load());
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`load timed out after ${ms} ms`)), ms);
    Promise.resolve(load()).then(resolve, reject).finally(() => clearTimeout(timer));
  });
}

const getSnapshot = (host: Host): Record<string, unknown> =>
  (dataViewFeatures.getState?.(host, { include: [...STATE_SLICES] }) ?? {}) as unknown as Record<string, unknown>;

/** Notes the view; the answer lists the slices the user changed since. */
export function createChangeWatch(host: Host): () => WarDataViewStateSlice[] {
  const before = getSnapshot(host);
  return () => {
    const now = getSnapshot(host);
    return STATE_SLICES.filter(
      (slice) => slice !== 'scroll' && slice !== 'page' && JSON.stringify(now[slice]) !== JSON.stringify(before[slice]),
    );
  };
}

/** The stored state without the slices the user has changed meanwhile. */
export function createUnchangedState(state: WarDataViewState, changed: WarDataViewStateSlice[]): WarDataViewState {
  const kept = { ...state } as unknown as Record<string, unknown>;
  for (const slice of changed) delete kept[slice];
  return kept as unknown as WarDataViewState;
}

/** True while the view is loading rows of its own. */
const isLoadingRows = (host: Host): boolean => !!(host.runs?.size || host.loadQueued);

/**
 * `block`: the view shows its loading skeleton and says it is busy until the
 * store answers. The answer undoes only what this call did.
 */
export function createBusyMark(host: Host): () => void {
  const hadMark = Boolean(host.hasAttribute('aria-busy'));
  const isOurs = host.state !== 'loading' && host.state !== 'refreshing' && !isLoadingRows(host);
  if (!hadMark) host.setAttribute('aria-busy', 'true');
  if (isOurs) host.setLoadState?.('loading', 'request');
  let isDone = false;
  return () => {
    if (isDone) return;
    isDone = true;
    if (!hadMark) host.removeAttribute('aria-busy');
    if (isOurs && host.state === 'loading' && !isLoadingRows(host))
      host.setLoadState?.(host.data?.length ? 'loaded' : 'empty', 'request');
  };
}

const flushing = new WeakSet<object>();

/** Calls `flush` when the view leaves the page, for a save still waiting. */
export function handleFlushOnLeave(host: Host, flush: () => void): void {
  if (flushing.has(host)) return;
  flushing.add(host);
  host.addController?.({ hostDisconnected: flush });
}
