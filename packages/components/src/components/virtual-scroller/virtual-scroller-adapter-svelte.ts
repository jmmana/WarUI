import type { WarVirtualizerOptions, WarVirtualizerScrollElement } from './virtual-scroller-core.js';
import { type WarVirtualScrollerBinding, type WarVirtualScrollerBindingSnapshot, createWarVirtualScrollerBinding } from './virtual-scroller-adapter-binding.js';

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
