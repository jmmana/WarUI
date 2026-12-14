/** Layout change events with reasons, batching and debounce (DOCK-A01-F12, #288). */
import type { DockLayout } from './layout.js';
import { clone } from './tree.js';

export type ChangeReason =
  | 'move'
  | 'resize'
  | 'float'
  | 'dock'
  | 'close'
  | 'open'
  | 'activate'
  | 'load'
  | 'reset'
  | 'patch';

export interface ChangeEvent {
  reason: ChangeReason;
  affectedIds: string[];
  getSnapshot(): DockLayout;
}

export interface ChangeEmitter {
  emit(reason: ChangeReason, affectedIds: string[], layout: DockLayout): void;
  batch(fn: () => void): void;
  on(fn: (event: ChangeEvent) => void): () => void;
  flush(): void;
}

export function createChangeEmitter(
  options: {
    debounceMs?: number;
    schedule?: (fn: () => void, ms: number) => unknown;
    cancel?: (handle: unknown) => void;
  } = {},
): ChangeEmitter {
  const listeners = new Set<(e: ChangeEvent) => void>();
  let depth = 0;
  let pending:
    { reason: ChangeReason; ids: Set<string>; layout: DockLayout } | undefined;
  let handle: unknown;
  const schedule = options.schedule ?? ((fn, ms) => setTimeout(fn, ms));
  const cancel = options.cancel ?? ((h) => clearTimeout(h as number));

  const deliver = (): void => {
    if (!pending) return;
    const { reason, ids, layout } = pending;
    pending = undefined;
    handle = undefined;
    const event: ChangeEvent = {
      reason,
      affectedIds: [...ids],
      getSnapshot: () => clone(layout),
    };
    listeners.forEach((fn) => fn(event));
  };
  const maybeDeliver = (): void => {
    if (depth > 0) return;
    if (options.debounceMs && options.debounceMs > 0) {
      if (handle !== undefined) cancel(handle);
      handle = schedule(deliver, options.debounceMs);
    } else deliver();
  };
  return {
    emit(reason, ids, layout) {
      if (pending) {
        if (pending.reason !== reason) pending.reason = 'patch';
        ids.forEach((i) => pending?.ids.add(i));
        pending.layout = layout;
      } else pending = { reason, ids: new Set(ids), layout };
      maybeDeliver();
    },
    batch(fn) {
      depth++;
      try {
        fn();
      } finally {
        depth--;
        maybeDeliver();
      }
    },
    on(fn) {
      listeners.add(fn);
      return () => void listeners.delete(fn);
    },
    flush() {
      if (handle !== undefined) cancel(handle);
      deliver();
    },
  };
}
