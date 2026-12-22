import type {
  WarVirtualizerItem,
  WarVirtualizerOptions,
  WarVirtualizerScrollElement,
} from './virtual-scroller-core.js';
import {
  createWarVirtualScrollerBinding,
  type WarVirtualScrollerBinding,
} from './virtual-scroller-binding.js';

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
  let isScrollPaused = false;
  let isDisposed = false;
  const binding = createWarVirtualScrollerBinding<T>({
    ...config.options,
    onScrollOffsetChange: (offset, reason) => {
      if (!isScrollPaused) scrollOffset.value = offset;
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
      isScrollPaused = false;
      binding.attach(element);
      void binding.scrollToOffset(scrollOffset.value);
    },
    deactivated() {
      isScrollPaused = true;
      binding.detach();
    },
    isPaused: () => isScrollPaused,
    dispose() {
      if (isDisposed) return;
      isDisposed = true;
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
