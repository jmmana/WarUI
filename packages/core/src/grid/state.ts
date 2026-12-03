import type { GridGroupExpansion } from './grouping.js';
import type { GridCommand } from './command-log.js';
import type { ColumnDef } from './create-grid.js';
import type { GridPipeline } from './pipeline.js';

export interface GridSort {
  readonly columnId: string;
  readonly direction: 'asc' | 'desc';
  /** Where null and undefined values go. Absent means the backend default. */
  readonly nulls?: 'first' | 'last';
}

/** Logical focus position, keyed by row ID and column ID rather than by DOM node. */
export interface FocusPosition {
  readonly rowId: string;
  readonly columnId: string;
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
    readonly groupBy?: readonly string[];
    readonly groupExpansion?: readonly GridGroupExpansion[];
  };
  readonly selection: { readonly rowIds: readonly string[] };
}

export type GridBatching = 'sync' | 'microtask';

export interface BatchInfo {
  readonly version: number;
  readonly operations: number;
  readonly mode: GridBatching;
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
  mode: GridBatching,
  onCommit: (info: BatchInfo, commands: readonly GridCommand[]) => void,
) {
  let committed: GridState<TRow> | undefined = freeze(initial);
  let pending: GridState<TRow> | undefined = committed;
  let nesting = 0;
  let dispatching = false;
  let queued = false;
  let operations = 0;
  const observers = new Set<Observer<TRow>>();
  const effects: (() => void)[] = [];
  const commands: GridCommand[] = [];
  const notifications: {
    snapshot: GridState<TRow>;
    changed: boolean;
    operations: number;
    commands: readonly GridCommand[];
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
      operations,
      commands: commands.splice(0),
      effects: effects.splice(0),
    });
    operations = 0;
    if (dispatching) return;
    dispatching = true;
    try {
      for (const {
        snapshot,
        changed,
        effects: events,
        operations,
        commands,
      } of notifications) {
        if (changed) {
          for (const observe of [...observers]) {
            if (observers.has(observe)) observe(snapshot);
          }
        }
        for (const emit of events) emit();
        if (changed)
          onCommit({ version: snapshot.version, operations, mode }, commands);
      }
    } finally {
      notifications.length = 0;
      dispatching = false;
    }
  }

  function schedule(): void {
    if (nesting) return;
    if (mode === 'sync') publish();
    else if (!queued) {
      queued = true;
      queueMicrotask(() => {
        queued = false;
        if (!nesting) publish();
      });
    }
  }

  return {
    flush(): void {
      if (!nesting) publish();
    },
    read: () => committed,
    batching: () => nesting > 0,
    afterBatch(effect: () => void): void {
      if (nesting || pending !== committed) effects.push(effect);
      else effect();
    },
    change(
      change: Change<TRow>,
      afterCommit?: () => void,
      command?: GridCommand,
    ): void {
      if (!pending) return;
      const next = change(pending);
      if (next === pending) return;
      operations++;
      if (afterCommit) effects.push(afterCommit);
      if (command) commands.push(command);
      pending = next;
      schedule();
    },
    batch<T>(work: () => T): T {
      const checkpoint = pending;
      const savedEffects = effects.length;
      const savedCommands = commands.length;
      const savedOperations = operations;
      nesting++;
      try {
        return work();
      } catch (error) {
        if (committed) pending = checkpoint;
        effects.length = savedEffects;
        commands.length = savedCommands;
        operations = savedOperations;
        throw error;
      } finally {
        nesting--;
        schedule();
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
      commands.length = 0;
      operations = 0;
      notifications.length = 0;
    },
  };
}
