import type { WarVirtualizerOptions, WarVirtualizerScrollElement, WarVirtualizerItem } from './virtual-scroller-core.js';
import { type WarVirtualScrollerBinding, createWarVirtualScrollerBinding } from './virtual-scroller-adapter-binding.js';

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
