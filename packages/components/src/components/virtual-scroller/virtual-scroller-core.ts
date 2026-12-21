import {
  notifyVirtualizer,
  computeRange,
  listVisibleItems,
} from './virtual-scroller-core-range.js';
import { applyVirtualizerOptions } from './virtual-scroller-core-options.js';
import {
  measureVirtualizerElement,
  measureVirtualizerItem,
} from './virtual-scroller-core-measure.js';
import {
  scrollVirtualizerToIndex,
  scrollVirtualizerToOffset,
} from './virtual-scroller-core-scroll.js';
import { startVirtualizer } from './virtual-scroller-core-start.js';
import {
  createVirtualizerState,
  keyOf,
  rebuildAxis,
  type VirtualizerState,
} from './virtual-scroller-core-state.js';
import type {
  WarVirtualizer,
  WarVirtualizerItem,
  WarVirtualizerOptions,
} from './virtual-scroller-core-types.js';

/**
 * The headless core (A13). It imports no framework and no DOM global; the
 * scroll element is anything that looks like one, and may be missing.
 */

export type {
  WarRangeChangeDetail,
  WarScrollChangeDetail,
  WarVirtualizer,
  WarVirtualizerAlign,
  WarVirtualizerItem,
  WarVirtualizerOptions,
  WarVirtualizerReason,
  WarVirtualizerScrollElement,
  WarVisibleItemsDetail,
} from './virtual-scroller-core-types.js';

/** The items to mount, each with its position and size. */
function listVirtualItems<T>(
  state: VirtualizerState<T>,
): WarVirtualizerItem<T>[] {
  const r = computeRange(state);
  const out: WarVirtualizerItem<T>[] = [];
  for (let i = r.start; i < r.end; i++) {
    const start = state.axis.offset(i);
    out.push({
      index: i,
      key: keyOf(state, i),
      start,
      size: state.axis.offset(i + 1) - start,
      end: state.axis.offset(i + 1),
      item: state.options.items?.[i],
    });
  }
  return out;
}

/** Stops watching, drops the subscribers and releases the element. */
function destroyVirtualizer<T>(state: VirtualizerState<T>): void {
  state.destroyed = true;
  for (const stop of state.cleanups) stop();
  state.cleanups = [];
  clearTimeout(state.endTimer);
  state.watcher?.disconnect();
  state.watcher = null;
  state.subscribers.clear();
  state.element = null;
}

/** Creates a virtualizer; nothing here needs a framework. */
export function createVirtualizer<T = unknown>(
  initial: WarVirtualizerOptions<T>,
): WarVirtualizer<T> {
  const state = createVirtualizerState<T>(initial);
  const api: WarVirtualizer<T> = {
    getVirtualItems: () => listVirtualItems(state),
    getTotalSize: () => state.axis.totalSize,
    getRange: () => computeRange(state),
    getScrollOffset: () => state.offset,
    getViewportSize: () => state.viewport,
    getVisibleItems: () => listVisibleItems(state),
    subscribe(listener) {
      state.subscribers.add(listener);
      return () => state.subscribers.delete(listener);
    },
    setOptions: (next) => applyVirtualizerOptions(state, next),
    scrollToIndex: (index, o) => scrollVirtualizerToIndex(state, api, index, o),
    scrollToOffset: (value) => scrollVirtualizerToOffset(state, api, value),
    scrollBy: (delta) => api.scrollToOffset(state.offset + delta),
    measure: (index, size) => measureVirtualizerItem(state, index, size),
    measureElement: (el) => measureVirtualizerElement(state, el),
    resetMeasurements() {
      state.sizes.clear();
      rebuildAxis(state);
      notifyVirtualizer(state);
    },
    flush: () => notifyVirtualizer(state),
    isHydrated: () => state.hydrated,
    getListenerCount: () => state.listeners,
    getMeasurementObserverCount: () => state.observers,
    destroy: () => destroyVirtualizer(state),
  };
  queueMicrotask(() => {
    if (!state.destroyed) startVirtualizer(state);
  });
  return api;
}
