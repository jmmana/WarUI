import type { WarVirtualizerScrollElement, WarVirtualizerOptions } from './virtual-scroller-core.js';
import { type WarVirtualScrollerBinding, createWarVirtualScrollerBinding } from './virtual-scroller-adapter-binding.js';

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
