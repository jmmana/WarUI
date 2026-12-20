import { VirtualizerState, keyOf, warn } from './virtual-scroller-virtualizer-state.js';
import { rebuildAxis, range, visibleItems, indexAt } from './virtual-scroller-virtualizer-range-window.js';
import { notify, reach } from './virtual-scroller-virtualizer-range-events.js';
import { write } from './virtual-scroller-virtualizer-scroll-input.js';
import { attach, start } from './virtual-scroller-virtualizer-element-binding.js';
import type { WarVirtualizerItem, WarVirtualizer } from './virtual-scroller-virtualizer-types.js';

/** The read and subscription side of the virtualizer API. */
export function createVirtualizerViewApi<T>(
  state: VirtualizerState<T>,
): Pick<WarVirtualizer<T>, 'getVirtualItems' | 'getTotalSize' | 'getRange' | 'getScrollOffset' | 'getViewportSize' | 'getVisibleItems' | 'subscribe'> {
  return {
    getVirtualItems() {
      const r = range(state);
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
    },
    getTotalSize: () => state.axis.totalSize,
    getRange: () => range(state),
    getScrollOffset: () => state.offset,
    getViewportSize: () => state.viewport,
    getVisibleItems: () => visibleItems(state),
    subscribe(listener) {
      state.subscribers.add(listener);
      return () => state.subscribers.delete(listener);
    },
  };
}

/** The option update of the virtualizer API. */
export function createVirtualizerOptionsApi<T>(
  state: VirtualizerState<T>,
): Pick<WarVirtualizer<T>, 'setOptions'> {
  return {
    setOptions(next) {
      const wasControlled = state.controlled;
      const prevCount = state.options.count;
      const first = indexAt(state, state.offset - state.margin);
      const firstOffset = state.axis.offset(first) - (state.offset - state.margin);
      state.options = { ...state.options, ...next };
      state.controlled =
        state.options.scrollOffset !== undefined || state.options.scrollIndex !== undefined;
      if (state.mounted && state.controlled !== wasControlled)
        warn(state, 
          'virtualizer switched between controlled and uncontrolled scroll state',
        );
      if (next.count !== undefined || next.estimateSize !== undefined) {
        rebuildAxis(state);
        if (
          state.options.maintainScrollOnPrepend &&
          next.count !== undefined &&
          next.count > prevCount &&
          (next as { prepended?: number }).prepended
        ) {
          const added = (next as { prepended?: number }).prepended ?? 0;
          const target = state.axis.offset(first + added) - firstOffset + state.margin;
          write(state, target);
          state.offset = target;
        }
      }
      if (next.getScrollElement && state.mounted) attach(state);
      if (next.scrollOffset !== undefined && next.scrollOffset !== state.offset) {
        state.applied = next.scrollOffset;
        write(state, next.scrollOffset);
        state.offset = next.scrollOffset;
      }
      if (
        next.count !== undefined ||
        next.hasMore !== undefined ||
        next.isLoading !== undefined
      )
        reach(state);
      notify(state);
    },
  };
}

/** The flush and teardown of the virtualizer API. */
export function createVirtualizerLifecycleApi<T>(
  state: VirtualizerState<T>,
): Pick<WarVirtualizer<T>, 'flush' | 'isHydrated' | 'getListenerCount' | 'getMeasurementObserverCount' | 'destroy'> {
  return {
    flush: () => notify(state),
    isHydrated: () => state.hydrated,
    getListenerCount: () => state.listeners,
    getMeasurementObserverCount: () => state.observers,
    destroy() {
      state.destroyed = true;
      for (const stop of state.cleanups) stop();
      state.cleanups = [];
      clearTimeout(state.endTimer);
      state.watcher?.disconnect();
      state.watcher = null;
      state.subscribers.clear();
      state.element = null;
    },
  };
}
