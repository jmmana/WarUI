import { VirtualizerState } from './virtual-scroller-virtualizer-state.js';
import { range, visibleItems } from './virtual-scroller-virtualizer-range-window.js';
import { start } from './virtual-scroller-virtualizer-element-binding.js';

const pixelsOf = (
  value: number | `${number}px` | undefined,
  size: number,
): number =>
  typeof value === 'string' ? parseFloat(value) : (value ?? 0) * size;

export function notify<T>(state: VirtualizerState<T>): void {
    if (state.destroyed) return;
    const r = range(state);
    const key = `${r.start}:${r.end}`;
    if (key !== state.lastRange) {
      state.lastRange = key;
      state.options.onRangeChange?.(r);
    }
    const visible = visibleItems(state);
    const vkey = visible.join(',');
    if (vkey !== state.lastVisible) {
      state.lastVisible = vkey;
      state.options.onVisibleItemsChange?.({ indices: visible });
    }
    reach(state);
    for (const fn of state.subscribers) fn();
  }

export function reach<T>(state: VirtualizerState<T>): void {
    const total = state.axis.totalSize;
    const end = pixelsOf(state.options.endThreshold, state.viewport);
    const start = pixelsOf(state.options.startThreshold, state.viewport);
    const nearEnd = total - state.viewport - (state.offset - state.margin) <= end;
    if (
      nearEnd &&
      state.options.hasMore !== false &&
      !state.options.isLoading &&
      state.reachedEnd !== state.options.count
    ) {
      state.reachedEnd = state.options.count;
      state.options.onEndReached?.({ count: state.options.count });
    } else if (!nearEnd && !state.options.isLoading) state.reachedEnd = -1;
    const nearStart = state.offset - state.margin <= start;
    if (
      nearStart &&
      state.options.hasMore !== false &&
      !state.options.isLoading &&
      state.reachedStart !== state.options.count
    ) {
      state.reachedStart = state.options.count;
      if (state.offset - state.margin > 0 || state.options.startThreshold !== undefined)
        state.options.onStartReached?.({ count: state.options.count });
    } else if (!nearStart) state.reachedStart = -1;
  }
