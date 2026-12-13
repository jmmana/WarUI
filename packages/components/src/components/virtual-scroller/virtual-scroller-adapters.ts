import {
  createVirtualizer,
  type WarRangeChangeDetail,
  type WarVirtualizer,
  type WarVirtualizerItem,
  type WarVirtualizerOptions,
  type WarVirtualizerScrollElement,
} from './virtual-scroller-core.js';

/**
 * Framework adapters (A13). Every adapter is a thin layer over the headless
 * core and imports no framework: the pieces a framework supplies (an owner,
 * a zone, a scope) are passed in as plain functions.
 */

/** What an adapter binding exposes to any framework. */
export interface WarVirtualScrollerBindingSnapshot<T = unknown> {
  items: WarVirtualizerItem<T>[];
  totalSize: number;
  range: WarRangeChangeDetail;
  offset: number;
  version: number;
}

/** A binding that wraps one virtualizer and survives mount cycles. */
export interface WarVirtualScrollerBinding<T = unknown> {
  /** For useSyncExternalStore and equivalents. */
  subscribe: (listener: () => void) => () => void;
  /** The same object until something changes, so renders never tear. */
  getSnapshot: () => WarVirtualScrollerBindingSnapshot<T>;
  /** What a server render sees: an empty range. */
  getServerSnapshot: () => WarVirtualScrollerBindingSnapshot<T>;
  /** Attaches a scroll element; the same element twice is one subscription. */
  attach(element: WarVirtualizerScrollElement | null): void;
  detach(): void;
  setOptions(next: Partial<WarVirtualizerOptions<T>>): void;
  scrollToIndex: WarVirtualizer<T>['scrollToIndex'];
  scrollToOffset: WarVirtualizer<T>['scrollToOffset'];
  measureElement: WarVirtualizer<T>['measureElement'];
  getVirtualItems(): WarVirtualizerItem<T>[];
  getTotalSize(): number;
  /** How many scroll elements are subscribed right now. */
  getSubscriptionCount(): number;
  getVirtualizer(): WarVirtualizer<T> | null;
}

const emptyRange = (): WarRangeChangeDetail => ({
  start: 0,
  end: 0,
  visibleStart: 0,
  visibleEnd: 0,
});

/** The shared base every framework binding is built from. */
export function createWarVirtualScrollerBinding<T = unknown>(
  initial: Omit<WarVirtualizerOptions<T>, 'getScrollElement'>,
): WarVirtualScrollerBinding<T> {
  let options = { ...initial };
  let element: WarVirtualizerScrollElement | null = null;
  let virtualizer: WarVirtualizer<T> | null = null;
  let stop: (() => void) | null = null;
  let version = 0;
  let snapshot: WarVirtualScrollerBindingSnapshot<T> | null = null;
  const listeners = new Set<() => void>();
  const server: WarVirtualScrollerBindingSnapshot<T> = {
    items: [],
    totalSize: 0,
    range: emptyRange(),
    offset: 0,
    version: 0,
  };
  const emit = (): void => {
    version++;
    snapshot = null;
    for (const fn of [...listeners]) fn();
  };
  const build = (): void => {
    virtualizer = createVirtualizer<T>({
      ...options,
      getScrollElement: () => element,
    });
    stop = virtualizer.subscribe(emit);
  };
  const teardown = (): void => {
    stop?.();
    stop = null;
    virtualizer?.destroy();
    virtualizer = null;
  };
  const queued: (() => void)[] = [];
  // Identities never change, so a hook can list them as dependencies.
  const binding: WarVirtualScrollerBinding<T> = {
    subscribe(listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    getSnapshot() {
      snapshot ??= {
        items: virtualizer?.getVirtualItems() ?? [],
        totalSize: virtualizer?.getTotalSize() ?? 0,
        range: virtualizer?.getRange() ?? emptyRange(),
        offset: virtualizer?.getScrollOffset() ?? 0,
        version,
      };
      return snapshot;
    },
    getServerSnapshot: () => server,
    attach(next) {
      if (next === element && virtualizer) return;
      teardown();
      element = next;
      if (!next) return emit();
      build();
      for (const call of queued.splice(0)) call();
      emit();
    },
    detach() {
      teardown();
      element = null;
      emit();
    },
    setOptions(next) {
      options = { ...options, ...next };
      virtualizer?.setOptions(next);
    },
    // A call before mount waits for the element, then resolves.
    scrollToIndex: (index, o) => {
      if (virtualizer) return virtualizer.scrollToIndex(index, o);
      return new Promise<void>((done) => {
        queued.push(() => void virtualizer?.scrollToIndex(index, o).then(done));
      });
    },
    scrollToOffset: (offset, o) =>
      virtualizer?.scrollToOffset(offset, o) ?? Promise.resolve(),
    measureElement: (el) => virtualizer?.measureElement(el),
    getVirtualItems: () => virtualizer?.getVirtualItems() ?? [],
    getTotalSize: () => virtualizer?.getTotalSize() ?? 0,
    getSubscriptionCount: () => virtualizer?.getListenerCount() ?? 0,
    getVirtualizer: () => virtualizer,
  };
  return binding;
}

// ---------------------------------------------------------------- React

/** The hook contract: what useWarVirtualizer returns. */
export interface WarVirtualScrollerReactApi<T = unknown> {
  binding: WarVirtualScrollerBinding<T>;
  /** Ref callback: attach on mount, detach on unmount. */
  ref(element: WarVirtualizerScrollElement | null): void;
  /** A ref handle, for the component form. */
  handle: {
    scrollToIndex: WarVirtualScrollerBinding<T>['scrollToIndex'];
    scrollToOffset: WarVirtualScrollerBinding<T>['scrollToOffset'];
  };
  useStore: {
    subscribe: WarVirtualScrollerBinding<T>['subscribe'];
    getSnapshot: WarVirtualScrollerBinding<T>['getSnapshot'];
    getServerSnapshot: WarVirtualScrollerBinding<T>['getServerSnapshot'];
  };
}

/** Builds the pieces a React hook wires to useSyncExternalStore. */
export function createWarReactAdapter<T = unknown>(
  options: Omit<WarVirtualizerOptions<T>, 'getScrollElement'>,
): WarVirtualScrollerReactApi<T> {
  const binding = createWarVirtualScrollerBinding<T>(options);
  return {
    binding,
    ref: (element) => binding.attach(element),
    handle: {
      scrollToIndex: binding.scrollToIndex,
      scrollToOffset: binding.scrollToOffset,
    },
    useStore: {
      subscribe: binding.subscribe,
      getSnapshot: binding.getSnapshot,
      getServerSnapshot: binding.getServerSnapshot,
    },
  };
}

// -------------------------------------------------------------- Angular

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
export function warVirtualForContext<T>(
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
  const visibleRange = createWarSignal<WarRangeChangeDetail>(emptyRange());
  const rangeChange = createWarSignal<WarRangeChangeDetail>(emptyRange());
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
      warVirtualForContext(items[index] as T, index, items.length),
  };
}

// ------------------------------------------------------------------ Vue

export interface WarVueAdapterOptions<T> {
  /** Vue's onScopeDispose, or any function that runs at scope end. */
  onScopeDispose?: (cleanup: () => void) => void;
  options: Omit<WarVirtualizerOptions<T>, 'getScrollElement'>;
}

/** What the composable returns, as plain refs. */
export interface WarVirtualScrollerVueApi<T> {
  binding: WarVirtualScrollerBinding<T>;
  /** A shallow holder: assigning replaces, nothing is made deeply reactive. */
  items: { value: readonly T[] };
  scrollOffset: { value: number };
  setItems(next: readonly T[]): void;
  /** KeepAlive: deactivated pauses and remembers, activated resumes. */
  activated(element: WarVirtualizerScrollElement): void;
  deactivated(): void;
  isPaused(): boolean;
  dispose: () => void;
  slotProps(index: number): {
    item: T;
    index: number;
    virtualItem: WarVirtualizerItem<T> | null;
  };
}

/** Builds the Vue adapter pieces. */
export function createWarVueAdapter<T = unknown>(
  config: WarVueAdapterOptions<T>,
): WarVirtualScrollerVueApi<T> {
  const items = { value: config.options.items ?? [] };
  const scrollOffset = { value: config.options.defaultScrollOffset ?? 0 };
  let paused = false;
  let disposed = false;
  const binding = createWarVirtualScrollerBinding<T>({
    ...config.options,
    onScrollOffsetChange: (offset, reason) => {
      if (!paused) scrollOffset.value = offset;
      config.options.onScrollOffsetChange?.(offset, reason);
    },
  });
  const api: WarVirtualScrollerVueApi<T> = {
    binding,
    items,
    scrollOffset,
    setItems(next) {
      items.value = next;
      binding.setOptions({ count: next.length, items: next });
    },
    activated(element) {
      paused = false;
      binding.attach(element);
      void binding.scrollToOffset(scrollOffset.value);
    },
    deactivated() {
      paused = true;
      binding.detach();
    },
    isPaused: () => paused,
    dispose() {
      if (disposed) return;
      disposed = true;
      binding.detach();
    },
    slotProps: (index) => ({
      item: items.value[index] as T,
      index,
      virtualItem:
        binding.getVirtualItems().find((v) => v.index === index) ?? null,
    }),
  };
  config.onScopeDispose?.(api.dispose);
  return api;
}

// --------------------------------------------------------------- Svelte

export interface WarSvelteActionParams<T> {
  /** On update only the changed options are needed. */
  options: Partial<Omit<WarVirtualizerOptions<T>, 'getScrollElement'>>;
  /** Called when the user scrolls, never for a scroll the binding caused. */
  onscrolloffset?: (offset: number) => void;
}

/** A store with the contract the $ prefix needs. */
export interface WarSvelteStore<V> {
  subscribe(run: (value: V) => void): () => void;
}

export interface WarVirtualScrollerSvelteApi<T> {
  binding: WarVirtualScrollerBinding<T>;
  /** use:virtualize */
  virtualize(
    node: WarVirtualizerScrollElement,
    params?: Partial<WarSvelteActionParams<T>>,
  ): { update(next: Partial<WarSvelteActionParams<T>>): void; destroy(): void };
  /** bind:scrollOffset */
  setScrollOffset(offset: number): void;
  store: WarSvelteStore<WarVirtualScrollerBindingSnapshot<T>>;
  /** How many user scroll events reached onscrolloffset. */
  userScrolls(): number;
}

/** Builds the Svelte adapter pieces. */
export function createWarSvelteAdapter<T = unknown>(
  options: Omit<WarVirtualizerOptions<T>, 'getScrollElement'>,
  onscrolloffset?: (offset: number) => void,
): WarVirtualScrollerSvelteApi<T> {
  let programmatic = 0;
  let users = 0;
  let notify = onscrolloffset;
  const binding = createWarVirtualScrollerBinding<T>({
    ...options,
    onScrollOffsetChange: (offset, reason) => {
      options.onScrollOffsetChange?.(offset, reason);
      // A scroll the binding wrote itself is not a user scroll.
      if (programmatic > 0 || reason === 'programmatic') return;
      users++;
      notify?.(offset);
    },
  });
  return {
    binding,
    virtualize(node, params) {
      if (params?.onscrolloffset) notify = params.onscrolloffset;
      if (params?.options) binding.setOptions(params.options);
      binding.attach(node);
      return {
        update(next) {
          if (next.onscrolloffset) notify = next.onscrolloffset;
          if (next.options) binding.setOptions(next.options);
        },
        destroy: () => binding.detach(),
      };
    },
    setScrollOffset(offset) {
      if (binding.getVirtualizer()?.getScrollOffset() === offset) return;
      programmatic++;
      void binding.scrollToOffset(offset).finally(() => {
        programmatic--;
      });
    },
    store: {
      subscribe(run) {
        run(binding.getSnapshot());
        return binding.subscribe(() => run(binding.getSnapshot()));
      },
    },
    userScrolls: () => users,
  };
}

// ---------------------------------------------------------------- Solid

export interface WarSolidOwner {
  onCleanup(fn: () => void): void;
}

export interface WarVirtualScrollerSolidApi<T> {
  binding: WarVirtualScrollerBinding<T>;
  /** Accessors, never plain values. */
  virtualItems: () => WarVirtualizerItem<T>[];
  totalSize: () => number;
  range: () => WarRangeChangeDetail;
  /** Returns the same row object while its key stays in range. */
  row<R>(
    item: WarVirtualizerItem<T>,
    create: (item: WarVirtualizerItem<T>) => R,
  ): R;
  /** How many rows were created, the render counter of the demo. */
  rowsCreated(): number;
  warnings: string[];
}

/** Builds the Solid primitive. Without an owner it warns and does not clean up. */
export function createWarSolidAdapter<T = unknown>(
  options: Omit<WarVirtualizerOptions<T>, 'getScrollElement'>,
  owner?: WarSolidOwner | null,
): WarVirtualScrollerSolidApi<T> {
  const binding = createWarVirtualScrollerBinding<T>(options);
  const warnings: string[] = [];
  const rows = new Map<unknown, unknown>();
  let created = 0;
  if (owner) {
    owner.onCleanup(() => {
      binding.detach();
      rows.clear();
    });
  } else {
    warnings.push(
      'createWarVirtualizer ran without an owner; call destroy yourself.',
    );
  }
  return {
    binding,
    virtualItems: () => binding.getSnapshot().items,
    totalSize: () => binding.getSnapshot().totalSize,
    range: () => binding.getSnapshot().range,
    row(item, create) {
      if (rows.has(item.key)) return rows.get(item.key) as never;
      created++;
      const made = create(item);
      rows.set(item.key, made);
      return made;
    },
    rowsCreated: () => created,
    warnings,
  };
}
