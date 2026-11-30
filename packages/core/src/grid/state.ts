import type { ColumnDef } from './create-grid.js';

export interface GridSort {
  readonly columnId: string;
  readonly direction: 'asc' | 'desc';
}

export interface GridState<TRow extends object> {
  readonly version: number;
  readonly columns: readonly ColumnDef<TRow>[];
  readonly query: { readonly sort: readonly GridSort[] };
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
  const notifications: GridState<TRow>[] = [];

  function publish(): void {
    if (!committed || !pending || pending === committed) return;
    committed = freeze({ ...pending, version: committed.version + 1 });
    pending = committed;
    notifications.push(committed);
    if (dispatching) return;
    dispatching = true;
    try {
      for (const snapshot of notifications) {
        for (const observe of [...observers]) {
          if (observers.has(observe)) observe(snapshot);
        }
      }
    } finally {
      notifications.length = 0;
      dispatching = false;
    }
  }

  return {
    read: () => committed,
    change(change: Change<TRow>): void {
      if (!pending) return;
      pending = change(pending);
      if (!nesting) publish();
    },
    batch<T>(work: () => T): T {
      const checkpoint = pending;
      nesting++;
      try {
        return work();
      } catch (error) {
        if (committed) pending = checkpoint;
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
      notifications.length = 0;
    },
  };
}
