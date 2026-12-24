/**
 * The order of what takes time: writes through `setValueAsync`, the undos and
 * redos behind them, and the commits that wait for `beforeChange`.
 */
import type { WarPropertyGrid } from './war-property-grid.js';

interface Queue {
  tail: Promise<unknown>;
  /** Entries not finished yet, and how many of them are undos or redos. */
  count: number;
  steps: number;
  /** True while an entry, or an answered check, is being applied. */
  isDirect: boolean;
  /** True while a turn waits for an adapter, and what it has sent so far. */
  isHeld: boolean;
  inner: Promise<unknown>;
  /** Commits waiting for `beforeChange`, by row, outside the queue. */
  readonly checks: Map<
    string,
    { readonly done: Promise<unknown>; release(): void }
  >;
}

const queues = new WeakMap<WarPropertyGrid, Queue>();

function getQueue(host: WarPropertyGrid): Queue {
  let queue = queues.get(host);
  if (!queue)
    queues.set(
      host,
      (queue = {
        tail: Promise.resolve(),
        count: 0,
        steps: 0,
        isDirect: false,
        isHeld: false,
        inner: Promise.resolve(),
        checks: new Map(),
      }),
    );
  return queue;
}

/** True while something has not finished. */
export function isBusy(host: WarPropertyGrid): boolean {
  const { count, checks } = getQueue(host);
  return count + checks.size > 0;
}

/** True when what is asked now has to wait its turn. */
export const isQueueing = (host: WarPropertyGrid): boolean =>
  !getQueue(host).isDirect && isBusy(host);

/** True when a new write has to wait for an undo or a redo. */
export const hasQueuedStep = (host: WarPropertyGrid): boolean =>
  !getQueue(host).isDirect && getQueue(host).steps > 0;

/** True while what runs now already had its turn. */
export const isDirect = (host: WarPropertyGrid): boolean =>
  getQueue(host).isDirect;

/** Runs `run` as one that had its turn; only for what it does at once. */
export function applyDirect<T>(host: WarPropertyGrid, run: () => T): T {
  const queue = getQueue(host);
  const before = queue.isDirect;
  queue.isDirect = true;
  try {
    return run();
  } finally {
    queue.isDirect = before;
  }
}

/**
 * Runs an adapter's undo or redo. When that has a turn, the turn lasts until
 * the adapter and what it sends are done.
 */
export async function applyHeld(
  host: WarPropertyGrid,
  run: () => unknown,
): Promise<void> {
  const queue = getQueue(host);
  if (!queue.isDirect) {
    await run();
    return;
  }
  queue.isHeld = true;
  try {
    await run();
    await queue.inner;
  } finally {
    queue.isHeld = false;
  }
}

/**
 * Sends for a command of the adapter: within the turn that waits for it, which
 * a turn of its own would wait behind forever, or in a turn of its own.
 */
export function createSend(
  host: WarPropertyGrid,
  send: () => Promise<boolean>,
): Promise<boolean> {
  const queue = getQueue(host);
  if (!queue.isHeld) return queue.isDirect ? send() : createTurn(host, send);
  const result = queue.inner.then(send);
  queue.inner = result.then(
    () => {},
    () => {},
  );
  return result;
}

/**
 * Runs `task` when what was asked before is done. A grid that left the page
 * drops what had not started.
 */
export function createTurn(
  host: WarPropertyGrid,
  task: () => boolean | Promise<boolean>,
  isStep = false,
): Promise<boolean> {
  const queue = getQueue(host);
  // An undo also waits for the checks asked before it.
  const checks = isStep ? [...queue.checks.values()].map((c) => c.done) : [];
  queue.count += 1;
  if (isStep) queue.steps += 1;
  const result = queue.tail.then(async () => {
    await Promise.allSettled(checks);
    return host.isConnected ? applyDirect(host, task) : false;
  });
  const settle = () => {
    queue.count -= 1;
    if (isStep) queue.steps -= 1;
    host.requestUpdate();
  };
  queue.tail = result.then(settle, settle);
  host.requestUpdate();
  return result;
}

/** A newer commit of the row, or its answer, ends the wait for its check. */
export function handleCheckEnd(host: WarPropertyGrid, id: string): void {
  const { checks } = getQueue(host);
  checks.get(id)?.release();
  checks.delete(id);
}

/** Keeps the undos and redos asked from now on behind this check. */
export function createCheck(
  host: WarPropertyGrid,
  id: string,
  resolve: () => Promise<boolean>,
): Promise<boolean> {
  const queue = getQueue(host);
  // Behind a queued undo it takes a turn of its own, or both would wait.
  if (queue.steps) return createTurn(host, resolve);
  handleCheckEnd(host, id);
  let release = (): void => {};
  const replaced = new Promise<void>((done) => (release = done));
  const result = resolve();
  const done = Promise.race([result, replaced]);
  const check = { done, release };
  queue.checks.set(id, check);
  const settle = () => {
    if (queue.checks.get(id) === check) queue.checks.delete(id);
    host.requestUpdate();
  };
  void result.then(settle, settle);
  return result;
}
