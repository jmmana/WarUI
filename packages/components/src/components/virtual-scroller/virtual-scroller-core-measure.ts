import { emitVirtualizerChange } from './virtual-scroller-core-range.js';
import {
  getIndexAt,
  getItemKey,
  setScrollOffset,
  type VirtualizerState,
} from './virtual-scroller-core-state.js';
import type {
  WarVirtualizer,
  WarVirtualizerOptions,
} from './virtual-scroller-core-types.js';

type ResizeObserverFactory = NonNullable<
  WarVirtualizerOptions['createResizeObserver']
>;

/** Records the measured size of an item and keeps the first item in place. */
export function measureVirtualizerItem<T>(
  state: VirtualizerState<T>,
  index: number,
  size: number,
): void {
  const { options } = state;
  if (index < 0 || index >= options.count || !(size > 0)) return;
  const key = getItemKey(state, index);
  if (state.sizes.get(key) === size) return;
  const first = getIndexAt(state, state.offset - state.margin);
  const before = state.axis.offset(first);
  state.sizes.set(key, size);
  state.axis.measure(index, size, state.offset, state.viewport);
  if (index < first) {
    const delta = state.axis.offset(first) - before;
    if (delta) {
      setScrollOffset(state, state.offset + delta);
      state.offset += delta;
      options.onScrollOffsetChange?.(state.offset, 'data');
    }
  }
  options.onItemResize?.(index, size);
  emitVirtualizerChange(state);
}

/** The factory for resize observers: the option, the browser one, or none. */
function resolveObserverFactory<T>(
  state: VirtualizerState<T>,
): ResizeObserverFactory | undefined {
  return (
    state.options.createResizeObserver ??
    (typeof ResizeObserver === 'function'
      ? (cb: Parameters<ResizeObserverFactory>[0]) =>
          new ResizeObserver((entries) =>
            cb(
              entries.map((e) => ({
                target: e.target as HTMLElement,
                size: state.options.horizontal
                  ? e.contentRect.width
                  : e.contentRect.height,
              })),
            ),
          )
      : undefined)
  );
}

/** Creates the shared resize observer the first time an element is measured. */
function createMeasureWatcher<T>(state: VirtualizerState<T>): void {
  if (state.watcher) return;
  const make = resolveObserverFactory(state);
  if (!make) return;
  state.watcher = make((batch) => {
    for (const entry of batch)
      measureVirtualizerItem(
        state,
        Number(entry.target.dataset?.index),
        entry.size,
      );
  });
  state.observers++;
}

/** Observes an element and measures it now. */
export function measureVirtualizerElement<T>(
  state: VirtualizerState<T>,
  el: Parameters<WarVirtualizer['measureElement']>[0],
): void {
  if (!el) return;
  createMeasureWatcher(state);
  state.watcher?.observe(el);
  const index = Number(el.dataset?.index);
  const box = el.getBoundingClientRect?.();
  if (Number.isInteger(index) && box)
    measureVirtualizerItem(
      state,
      index,
      state.options.horizontal ? box.width : box.height,
    );
}
