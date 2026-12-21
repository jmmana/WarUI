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

/** An empty range, shared by snapshots and signals. */
export const createEmptyRange = (): WarRangeChangeDetail => ({
  start: 0,
  end: 0,
  visibleStart: 0,
  visibleEnd: 0,
});

/** Everything one binding mutates over its lifetime. */
interface BindingState<T> {
  options: Omit<WarVirtualizerOptions<T>, 'getScrollElement'>;
  element: WarVirtualizerScrollElement | null;
  virtualizer: WarVirtualizer<T> | null;
  stop: (() => void) | null;
  version: number;
  snapshot: WarVirtualScrollerBindingSnapshot<T> | null;
  listeners: Set<() => void>;
  queued: (() => void)[];
}

/** Bumps the version, drops the cached snapshot and notifies listeners. */
function emitBinding<T>(state: BindingState<T>): void {
  state.version++;
  state.snapshot = null;
  for (const fn of [...state.listeners]) fn();
}

/** Creates the virtualizer for the current element and subscribes to it. */
function createBindingVirtualizer<T>(state: BindingState<T>): void {
  state.virtualizer = createVirtualizer<T>({
    ...state.options,
    getScrollElement: () => state.element,
  });
  state.stop = state.virtualizer.subscribe(() => emitBinding(state));
}

/** Stops the subscription and destroys the virtualizer. */
function closeBinding<T>(state: BindingState<T>): void {
  state.stop?.();
  state.stop = null;
  state.virtualizer?.destroy();
  state.virtualizer = null;
}

/** Returns the cached snapshot, building it when something changed. */
function getBindingSnapshot<T>(
  state: BindingState<T>,
): WarVirtualScrollerBindingSnapshot<T> {
  const virtualizer = state.virtualizer;
  state.snapshot ??= {
    items: virtualizer?.getVirtualItems() ?? [],
    totalSize: virtualizer?.getTotalSize() ?? 0,
    range: virtualizer?.getRange() ?? createEmptyRange(),
    offset: virtualizer?.getScrollOffset() ?? 0,
    version: state.version,
  };
  return state.snapshot;
}

/** Attaches an element: tears down, rebuilds and runs queued calls. */
function setBindingElement<T>(
  state: BindingState<T>,
  next: WarVirtualizerScrollElement | null,
): void {
  if (next === state.element && state.virtualizer) return;
  closeBinding(state);
  state.element = next;
  if (!next) return emitBinding(state);
  createBindingVirtualizer(state);
  for (const call of state.queued.splice(0)) call();
  emitBinding(state);
}

/** Scrolls to an index now, or once the element is attached. */
function applyBindingScrollToIndex<T>(
  state: BindingState<T>,
  index: number,
  scrollOptions?: Parameters<WarVirtualizer<T>['scrollToIndex']>[1],
): Promise<void> {
  const virtualizer = state.virtualizer;
  if (virtualizer) return virtualizer.scrollToIndex(index, scrollOptions);
  return new Promise<void>((done) => {
    state.queued.push(
      () =>
        void state.virtualizer?.scrollToIndex(index, scrollOptions).then(done),
    );
  });
}

/** The shared base every framework binding is built from. */
export function createWarVirtualScrollerBinding<T = unknown>(
  initial: Omit<WarVirtualizerOptions<T>, 'getScrollElement'>,
): WarVirtualScrollerBinding<T> {
  const state: BindingState<T> = {
    options: { ...initial },
    element: null,
    virtualizer: null,
    stop: null,
    version: 0,
    snapshot: null,
    listeners: new Set(),
    queued: [],
  };
  const server: WarVirtualScrollerBindingSnapshot<T> = {
    items: [],
    totalSize: 0,
    range: createEmptyRange(),
    offset: 0,
    version: 0,
  };
  // Identities never change, so a hook can list them as dependencies.
  return {
    subscribe(listener) {
      state.listeners.add(listener);
      return () => void state.listeners.delete(listener);
    },
    getSnapshot: () => getBindingSnapshot(state),
    getServerSnapshot: () => server,
    attach: (next) => setBindingElement(state, next),
    detach() {
      closeBinding(state);
      state.element = null;
      emitBinding(state);
    },
    setOptions(next) {
      state.options = { ...state.options, ...next };
      state.virtualizer?.setOptions(next);
    },
    // A call before mount waits for the element, then resolves.
    scrollToIndex: (index, o) => applyBindingScrollToIndex(state, index, o),
    scrollToOffset: (offset, o) =>
      state.virtualizer?.scrollToOffset(offset, o) ?? Promise.resolve(),
    measureElement: (el) => state.virtualizer?.measureElement(el),
    getVirtualItems: () => state.virtualizer?.getVirtualItems() ?? [],
    getTotalSize: () => state.virtualizer?.getTotalSize() ?? 0,
    getSubscriptionCount: () => state.virtualizer?.getListenerCount() ?? 0,
    getVirtualizer: () => state.virtualizer,
  };
}
