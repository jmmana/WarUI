import type { StreamDelta } from './delta-streaming.js';

export interface DeltaBatcherOptions<T> {
  readonly getId: (row: T) => string;
  readonly onFlush: (deltas: StreamDelta<T>[]) => void;
  /** Flush delay in ms. Defaults to 50. */
  readonly interval?: number;
  /** Flush at once when this many distinct rows are waiting. Defaults to 500. */
  readonly maxPending?: number;
}

export interface DeltaBatcher<T> {
  push(delta: StreamDelta<T>): void;
  flush(): void;
  readonly pending: number;
  /** Deltas received minus deltas delivered, as a measure of how much coalescing saved. */
  readonly saved: number;
  dispose(): void;
}

/**
 * Collects streamed deltas and flushes them together. Per row: updates merge (last value wins),
 * an add followed by a remove cancels out, an update after an add folds into the add, and a remove
 * after updates keeps only the remove.
 */
export function createDeltaBatcher<T extends object>(
  options: DeltaBatcherOptions<T>,
): DeltaBatcher<T> {
  const interval = options.interval ?? 50;
  const maxPending = options.maxPending ?? 500;
  const pending = new Map<string, StreamDelta<T>>();
  let received = 0;
  let delivered = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const flush = () => {
    clearTimeout(timer);
    timer = undefined;
    if (pending.size === 0) return;
    const batch = [...pending.values()];
    pending.clear();
    delivered += batch.length;
    options.onFlush(batch);
  };
  return {
    get pending() {
      return pending.size;
    },
    get saved() {
      return received - delivered - pending.size;
    },
    push(delta) {
      received++;
      const id = delta.type === 'add' ? options.getId(delta.row) : delta.id;
      const prev = pending.get(id);
      if (!prev) pending.set(id, delta);
      else if (delta.type === 'remove') {
        if (prev.type === 'add') pending.delete(id);
        else pending.set(id, delta);
      } else if (delta.type === 'update') {
        if (prev.type === 'add')
          pending.set(id, {
            type: 'add',
            row: { ...prev.row, ...delta.changes },
            index: prev.index,
          });
        else if (prev.type === 'update')
          pending.set(id, {
            type: 'update',
            id,
            changes: { ...prev.changes, ...delta.changes },
          });
      } else
        pending.set(
          id,
          prev.type === 'remove'
            ? { type: 'update', id, changes: delta.row }
            : delta,
        );
      if (pending.size >= maxPending) flush();
      else if (timer === undefined && pending.size > 0)
        timer = setTimeout(flush, interval);
    },
    flush,
    dispose() {
      clearTimeout(timer);
      pending.clear();
    },
  };
}
