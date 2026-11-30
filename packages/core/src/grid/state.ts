import type { ColumnDef } from './create-grid.js';
import type { GridPipeline } from './pipeline.js';

export interface GridSort {
  readonly columnId: string;
  readonly direction: 'asc' | 'desc';
}

export interface GridState<TRow extends object> {
  readonly version: number;
  readonly columns: readonly ColumnDef<TRow>[];
  readonly rows: readonly TRow[];
  readonly scroll: { readonly top: number; readonly left: number };
  readonly focusedCell?: { readonly rowId: string; readonly columnId: string };
  readonly query: {
    readonly sort: readonly GridSort[];
    readonly pipeline: GridPipeline<TRow>;
  };
  readonly selection: { readonly rowIds: readonly string[] };
}

export interface SubscribeOptions<T> {
  readonly equalityFn?: (previous: T, current: T) => boolean;
  readonly fireImmediately?: boolean;
}

export type Unsubscribe = () => void;
type Observer<TRow extends object> = (snapshot: GridState<TRow>) => void;
type Change<TRow extends object> = (
  snapshot: GridState<TRow>,
) => GridState<TRow>;

/** @internal */
export function createGridState<TRow extends object>(
  initial: GridState<TRow>,
  freeze: <T extends object>(value: T) => T,
  report: (error: unknown) => void,
) {
  let committed: GridState<TRow> | undefined = freeze(initial);
  let pending: GridState<TRow> | undefined = committed;
  let nesting = 0;
  let dispatching = false;
  const observers = new Set<Observer<TRow>>();
  const effects: (() => void)[] = [];
  const notifications: {
    snapshot: GridState<TRow>;
    changed: boolean;
    effects: readonly (() => void)[];
  }[] = [];

  function publish(): void {
    if (!committed || !pending) return;
    const changed = pending !== committed;
    if (!changed && !effects.length) return;
    if (changed)
      committed = freeze({ ...pending, version: committed.version + 1 });
    pending = committed;
    notifications.push({
      snapshot: committed,
      changed,
      effects: effects.splice(0),
    });
    if (dispatching) return;
    dispatching = true;
    try {
      for (const { snapshot, changed, effects: events } of notifications) {
        if (changed) {
          for (const observe of [...observers]) {
            if (observers.has(observe)) observe(snapshot);
          }
        }
        for (const emit of events) emit();
      }
    } finally {
      notifications.length = 0;
      dispatching = false;
    }
  }

  return {
    read: () => committed,
    afterBatch(effect: () => void): void {
      if (nesting) effects.push(effect);
      else effect();
    },
    change(change: Change<TRow>, afterCommit?: () => void): void {
      if (!pending) return;
      const next = change(pending);
      if (next !== pending && afterCommit) effects.push(afterCommit);
      pending = next;
      if (!nesting) publish();
    },
    batch<T>(work: () => T): T {
      const checkpoint = pending;
      const savedEffects = effects.length;
      nesting++;
      try {
        return work();
      } catch (error) {
        if (committed) pending = checkpoint;
        effects.length = savedEffects;
        throw error;
      } finally {
        nesting--;
        if (!nesting) publish();
      }
    },
    subscribe<T>(
      selector: (snapshot: GridState<TRow>) => T,
      listener: (current: T, previous: T) => void,
      options: SubscribeOptions<T>,
      snapshot: GridState<TRow>,
    ): Unsubscribe {
      const same = options.equalityFn ?? Object.is;
      let value: T;
      try {
        value = selector(snapshot);
      } catch (error) {
        report(error);
        return () => undefined;
      }
      const observe = (next: GridState<TRow>) => {
        if (next.version <= snapshot.version) return;
        try {
          const current = selector(next);
          if (same(value, current)) return;
          const previous = value;
          value = current;
          listener(current, previous);
        } catch (error) {
          report(error);
        }
      };
      observers.add(observe);
      if (options.fireImmediately) {
        try {
          listener(value, value);
        } catch (error) {
          report(error);
        }
      }
      return () => {
        observers.delete(observe);
      };
    },
    clear(): void {
      committed = undefined;
      pending = undefined;
      observers.clear();
      effects.length = 0;
      notifications.length = 0;
    },
  };
}
