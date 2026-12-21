import type {
  WarRangeChangeDetail,
  WarVirtualizerOptions,
} from './virtual-scroller-core.js';
import {
  createWarVirtualScrollerBinding,
  createEmptyRange,
  type WarVirtualScrollerBinding,
} from './virtual-scroller-binding.js';

/** The template context of *warVirtualFor. */
export interface WarVirtualForContext<T> {
  $implicit: T;
  index: number;
  count: number;
  first: boolean;
  last: boolean;
  even: boolean;
  odd: boolean;
}

/** Builds the context from the absolute index, never the rendered one. */
export function createWarVirtualForContext<T>(
  item: T,
  index: number,
  count: number,
): WarVirtualForContext<T> {
  return {
    $implicit: item,
    index,
    count,
    first: index === 0,
    last: index === count - 1,
    even: index % 2 === 0,
    odd: index % 2 === 1,
  };
}

/** A minimal signal: a getter that also holds subscribers. */
export interface WarSignal<V> {
  (): V;
  set(value: V): void;
  subscribe(listener: (value: V) => void): () => void;
}

/** Creates a signal that only notifies when the value changes. */
export function createWarSignal<V>(initial: V): WarSignal<V> {
  let value = initial;
  const subs = new Set<(v: V) => void>();
  const read = (() => value) as WarSignal<V>;
  read.set = (next) => {
    if (Object.is(next, value)) return;
    value = next;
    for (const fn of [...subs]) fn(value);
  };
  read.subscribe = (fn) => {
    subs.add(fn);
    return () => void subs.delete(fn);
  };
  return read;
}

/** A pool of embedded views, so a scroll reuses nodes it just released. */
export interface WarViewCache<V> {
  acquire(create: () => V): V;
  release(view: V): void;
  size(): number;
  created(): number;
}

/** Creates a view cache that keeps at most `limit` released views. */
export function createWarViewCache<V>(limit: number): WarViewCache<V> {
  const free: V[] = [];
  let made = 0;
  return {
    acquire(create) {
      const reused = free.pop();
      if (reused !== undefined) return reused;
      made++;
      return create();
    },
    release(view) {
      if (free.length < limit) free.push(view);
    },
    size: () => free.length,
    created: () => made,
  };
}

export interface WarAngularAdapterOptions<T> {
  /** Runs a function outside the zone; the default runs it in place. */
  runOutsideZone?: <R>(fn: () => R) => R;
  /** Runs a function inside the zone, as change detection needs. */
  runInZone?: <R>(fn: () => R) => R;
  viewCacheSize?: number;
  options: Omit<WarVirtualizerOptions<T>, 'getScrollElement'>;
}

/** The signals and outputs a standalone Angular component binds. */
export interface WarVirtualScrollerAngularApi<T> {
  binding: WarVirtualScrollerBinding<T>;
  visibleRange: WarSignal<WarRangeChangeDetail>;
  rangeChange: WarSignal<WarRangeChangeDetail>;
  scrolledToEnd: WarSignal<{ count: number }>;
  viewCache: WarViewCache<unknown>;
  /** The number of times the zone was entered. */
  zoneEntries(): number;
  contextFor(items: readonly T[], index: number): WarVirtualForContext<T>;
}

/** Builds the pieces of the Angular adapter. */
export function createWarAngularAdapter<T = unknown>(
  config: WarAngularAdapterOptions<T>,
): WarVirtualScrollerAngularApi<T> {
  const out = config.runOutsideZone ?? (<R>(fn: () => R): R => fn());
  const inside = config.runInZone ?? (<R>(fn: () => R): R => fn());
  const visibleRange =
    createWarSignal<WarRangeChangeDetail>(createEmptyRange());
  const rangeChange = createWarSignal<WarRangeChangeDetail>(createEmptyRange());
  const scrolledToEnd = createWarSignal<{ count: number }>({ count: -1 });
  let entries = 0;
  const enter = <R>(fn: () => R): R => {
    entries++;
    return inside(fn);
  };
  const user = config.options;
  // The binding is created outside the zone; only range changes re-enter it.
  const binding = out(() =>
    createWarVirtualScrollerBinding<T>({
      ...user,
      onRangeChange: (range) => {
        enter(() => {
          visibleRange.set(range);
          rangeChange.set(range);
        });
        user.onRangeChange?.(range);
      },
      onEndReached: (detail) => {
        enter(() => scrolledToEnd.set(detail));
        user.onEndReached?.(detail);
      },
    }),
  );
  return {
    binding,
    visibleRange,
    rangeChange,
    scrolledToEnd,
    viewCache: createWarViewCache<unknown>(config.viewCacheSize ?? 20),
    zoneEntries: () => entries,
    contextFor: (items, index) =>
      createWarVirtualForContext(items[index] as T, index, items.length),
  };
}

export { createWarVirtualForContext as warVirtualForContext };
