import type { DataListHost } from './data-list-host.js';
import type { RequestRun } from './data-list-types.js';
import type { WarDataListPatch,WarDataListSource } from './types.js';
import { handleSetItems } from './data-list-items-source.js';
import { failure } from './data-list-loading-pages.js';
import { finish } from './data-list-requests-mutations.js';

type StreamHandlers = {
  next: (value: unknown) => void;
  fail: (error: unknown) => void;
  complete: () => void;
};

/** Subscribes to an observable-like source and registers its cleanup. */
function subscribeToSource(
  host: DataListHost,
  run: RequestRun,
  source: Extract<WarDataListSource, { subscribe: unknown }>,
  handlers: StreamHandlers,
  isCompleted: () => boolean,
): void {
  const subscription = source.subscribe({
    next: handlers.next,
    error: handlers.fail,
    complete: handlers.complete,
  });
  const cleanup = () => {
    if (typeof subscription === 'function') subscription();
    else subscription?.unsubscribe();
  };
  if (!host.runs.has(run) || isCompleted()) cleanup();
  else run.cleanups.add(cleanup);
}

/** Reads an async iterable source until it ends or the run stops. */
function readAsyncIterator(
  host: DataListHost,
  run: RequestRun,
  source: Extract<WarDataListSource, { [Symbol.asyncIterator]: unknown }>,
  handlers: StreamHandlers,
  isCompleted: () => boolean,
): void {
  const iterator = source[Symbol.asyncIterator]();
  run.cleanups.add(() => {
    void iterator.return?.().catch(() => undefined);
  });
  void (async () => {
    try {
      while (host.runs.has(run) && !isCompleted()) {
        const result = await iterator.next();
        if (result.done) {
          handlers.complete();
          break;
        }
        handlers.next(result.value);
      }
    } catch (error) {
      handlers.fail(error);
    }
  })();
}

/** Attaches the handlers to an observable-like or async iterable source. */
function attachSource(
  host: DataListHost,
  run: RequestRun,
  source: WarDataListSource,
  handlers: StreamHandlers,
  isCompleted: () => boolean,
): void {
  if (typeof source === 'object' && 'subscribe' in source)
    subscribeToSource(host, run, source, handlers, isCompleted);
  else if (typeof source === 'object' && Symbol.asyncIterator in source)
    readAsyncIterator(host, run, source, handlers, isCompleted);
}

/** Executes stream for WarDataList. */
export function loadStream(host: DataListHost, run: RequestRun, source: WarDataListSource, attempt: number,): void {
  let completed = false;
  let frame: number | undefined;
  let snapshot: unknown;
  let patches: WarDataListPatch[] = [];
  const flush = () => {
    frame = undefined;
    if (!host.runs.has(run)) return;
    try {
      if (host.patchMode) {
        host.applyPatch(patches);
        patches = [];
      } else host.applySource(snapshot);
    } catch (error) {
      fail(error);
      return;
    }
    if (completed) {
      host.state('complete');
      finish(host, run);
    }
  };
  const next = (value: unknown) => {
    if (completed || !host.runs.has(run)) return;
    if (host.patchMode) {
      if (!Array.isArray(value)) {
        fail(new TypeError('Patch stream must emit arrays.'));
        return;
      }
      patches.push(...(value as WarDataListPatch[]));
    } else snapshot = value;
    frame ??= requestAnimationFrame(flush);
  };
  const fail = (error: unknown) => {
    if (completed || !host.runs.has(run)) return;
    completed = true;
    failure(host, run, error, attempt);
  };
  const complete = () => {
    if (completed || !host.runs.has(run)) return;
    completed = true;
    if (frame === undefined) {
      host.state('complete');
      finish(host, run);
    }
  };
  run.cleanups.add(() => frame === undefined ? undefined : cancelAnimationFrame(frame));
  attachSource(host, run, source, { next, fail, complete }, () => completed);
}

/** Applies one patch operation to the working item list; throws when invalid. */
function applyPatchOp(host: DataListHost, next: unknown[], op: WarDataListPatch): void {
  if (!op || !['add', 'update', 'remove', 'move'].includes(op.type))
    throw new Error('Invalid patch type');
  const index = next.findIndex((item, i) => host.getKey(item, i) === op.key);
  const destination = Math.max(
    0,
    Math.min(
      next.length,
      Number.isFinite(op.index) ? Math.trunc(op.index!) : next.length,
    ),
  );
  if (op.type === 'add') {
    if (op.item === undefined) throw new Error('Add requires an item');
    if (host.getKey(op.item, destination) !== op.key)
      throw new Error('Patch key must match item key');
    if (index >= 0 && !host.patchUpsert)
      throw new Error('Duplicate patch key');
    if (index >= 0) next[index] = op.item;
    else next.splice(destination, 0, op.item);
    return;
  }
  if (index < 0) throw new Error('Unknown patch key');
  if (op.type === 'remove') next.splice(index, 1);
  if (op.type === 'move') {
    const [item] = next.splice(index, 1);
    next.splice(Math.min(destination, next.length), 0, item);
  }
  if (op.type === 'update') {
    const item =
      op.item ??
      (op.changes && typeof next[index] === 'object' && next[index] !== null
        ? { ...(next[index]), ...op.changes }
        : undefined);
    if (item === undefined || host.getKey(item, index) !== op.key)
      throw new Error(
        'Update requires an item with the same key or object changes',
      );
    next[index] = item;
  }
}

/** Executes applyPatch for WarDataList. */
export function applyPatch(host: DataListHost, ops: WarDataListPatch[]): void {
  if (!Array.isArray(ops)) {
    host.event('patchError', {
      error: new TypeError('Patches must be an array'),
      ops,
    });
    return;
  }
  if (!host.hasSnapshot && host.dataState === 'loading') {
    host.pendingPatches.push(...ops);
    return;
  }
  const next = [...host.rawItems];
  for (const op of ops) {
    try {
      applyPatchOp(host, next, op);
    } catch (error) {
      host.event('patchError', { op, error });
    }
  }
  handleSetItems(host, next);
}
