import {
  getPixels,
  type VirtualizerState,
} from './virtual-scroller-core-state.js';
import type { WarRangeChangeDetail } from './virtual-scroller-core-types.js';

/** A range with nothing in it. */
function createEmptyRange(): WarRangeChangeDetail {
  return { start: 0, end: 0, visibleStart: 0, visibleEnd: 0 };
}

/** The range to mount and the range in view. */
export function computeRange<T>(
  state: VirtualizerState<T>,
): WarRangeChangeDetail {
  const { options, axis, viewport } = state;
  if (!state.hydrated && options.initialRange) {
    const [a, b] = options.initialRange;
    const end = Math.min(options.count, b);
    return { start: a, end, visibleStart: a, visibleEnd: end };
  }
  if (!state.element && !options.initialRect) return createEmptyRange();
  if (!options.count || viewport <= 0) return createEmptyRange();
  const local = state.offset - state.margin;
  if (local + viewport <= 0 || local >= axis.totalSize)
    return createEmptyRange();
  const { visible } = axis.visibleRange(
    Math.max(0, local),
    viewport + Math.min(0, local),
  );
  const extra = Math.max(0, Math.ceil(options.overscan ?? 3));
  return {
    start: Math.max(0, visible.start - extra),
    end: Math.min(options.count, visible.end + extra),
    visibleStart: visible.start,
    visibleEnd: visible.end,
  };
}

/** The indexes of the items shown at least as much as the threshold. */
export function getVisibleItems<T>(state: VirtualizerState<T>): number[] {
  const { options, axis, viewport } = state;
  const r = computeRange(state);
  const threshold = options.visibilityThreshold ?? 0;
  const out: number[] = [];
  const local = state.offset - state.margin;
  for (let i = r.visibleStart; i < r.visibleEnd; i++) {
    const start = axis.offset(i);
    const size = axis.offset(i + 1) - start;
    const shown =
      Math.min(start + size, local + viewport) - Math.max(start, local);
    if (size > 0 && shown / size >= Math.max(threshold, 1e-9)) out.push(i);
  }
  return out;
}

/** Fires the end and start reached callbacks once per count. */
export function handleReachedEdges<T>(state: VirtualizerState<T>): void {
  const { options, viewport, offset, margin } = state;
  const total = state.axis.totalSize;
  const end = getPixels(options.endThreshold, viewport);
  const start = getPixels(options.startThreshold, viewport);
  const nearEnd = total - viewport - (offset - margin) <= end;
  if (
    nearEnd &&
    options.hasMore !== false &&
    !options.isLoading &&
    state.reachedEnd !== options.count
  ) {
    state.reachedEnd = options.count;
    options.onEndReached?.({ count: options.count });
  } else if (!nearEnd && !options.isLoading) state.reachedEnd = -1;
  const nearStart = offset - margin <= start;
  if (
    nearStart &&
    options.hasMore !== false &&
    !options.isLoading &&
    state.reachedStart !== options.count
  ) {
    state.reachedStart = options.count;
    if (offset - margin > 0 || options.startThreshold !== undefined)
      options.onStartReached?.({ count: options.count });
  } else if (!nearStart) state.reachedStart = -1;
}

/** Tells the options and the subscribers that something changed. */
export function emitVirtualizerChange<T>(state: VirtualizerState<T>): void {
  if (state.destroyed) return;
  const { options } = state;
  const r = computeRange(state);
  const key = `${r.start}:${r.end}`;
  if (key !== state.lastRange) {
    state.lastRange = key;
    options.onRangeChange?.(r);
  }
  const visible = getVisibleItems(state);
  const vkey = visible.join(',');
  if (vkey !== state.lastVisible) {
    state.lastVisible = vkey;
    options.onVisibleItemsChange?.({ indices: visible });
  }
  handleReachedEdges(state);
  for (const fn of state.subscribers) fn();
}
