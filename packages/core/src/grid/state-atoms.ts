import type { GridSort } from './state.js';

/** A host-owned value cell. The grid reads and writes one state slice through it. */
export interface StateAtom<T> {
  get(): T;
  /** Returns false when the atom rejected the write; the value is then unchanged. */
  set(next: T): boolean;
  /** The listener runs after each accepted change, in order, even for reentrant writes. */
  subscribe(listener: (value: T, previous: T) => void): () => void;
}

export interface AtomOptions<T> {
  /** Return false to reject a write. */
  readonly validate?: (next: T, current: T) => boolean;
  /** Defaults to structural JSON equality. */
  readonly equals?: (a: T, b: T) => boolean;
}

export const jsonEquals = (a: unknown, b: unknown): boolean =>
  Object.is(a, b) || JSON.stringify(a) === JSON.stringify(b);

export function createAtom<T>(
  initial: T,
  options: AtomOptions<T> = {},
): StateAtom<T> {
  let value = initial;
  const equals = options.equals ?? jsonEquals;
  const listeners = new Set<(value: T, previous: T) => void>();
  const queue: [T, T][] = [];
  let draining = false;

  const drain = () => {
    if (draining) return;
    draining = true;
    try {
      for (let entry = queue.shift(); entry; entry = queue.shift()) {
        for (const listener of [...listeners]) {
          try {
            listener(entry[0], entry[1]);
          } catch {
            // One failing subscriber never blocks the others.
          }
        }
      }
    } finally {
      draining = false;
    }
  };

  return {
    get: () => value,
    set(next) {
      if (options.validate && !options.validate(next, value)) return false;
      if (equals(next, value)) return true;
      const previous = value;
      value = next;
      queue.push([next, previous]);
      drain();
      return true;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}

export interface FilterSlice {
  readonly columnId: string;
  readonly text: string;
}

export interface GridStateSlices {
  readonly sort: readonly GridSort[];
  readonly filter: FilterSlice | undefined;
  readonly selection: readonly string[];
}

export type GridSliceName = keyof GridStateSlices;

export type GridStateAtoms = {
  readonly [K in GridSliceName]?: StateAtom<GridStateSlices[K]>;
};
