import { syncScrollElement } from './virtual-scroller-core-attach.js';
import {
  handleReachedEdges,
  emitVirtualizerChange,
} from './virtual-scroller-core-range.js';
import {
  getIndexAt,
  updateAxis,
  emitWarning,
  setScrollOffset,
  type VirtualizerState,
} from './virtual-scroller-core-state.js';
import type { WarVirtualizerOptions } from './virtual-scroller-core-types.js';

/** Keeps the scroll position when items were added above the first one in view. */
function applyPrependedPosition<T>(
  state: VirtualizerState<T>,
  next: Partial<WarVirtualizerOptions<T>>,
  first: number,
  firstOffset: number,
): void {
  const added = (next as { prepended?: number }).prepended ?? 0;
  const target = state.axis.offset(first + added) - firstOffset + state.margin;
  setScrollOffset(state, target);
  state.offset = target;
}

/** Applies the offset the owner now controls. */
function applyControlledOffset<T>(
  state: VirtualizerState<T>,
  value: number,
): void {
  state.applied = value;
  setScrollOffset(state, value);
  state.offset = value;
}

/** Merges new options and brings the axis, offset and edges up to date. */
export function applyVirtualizerOptions<T>(
  state: VirtualizerState<T>,
  next: Partial<WarVirtualizerOptions<T>>,
): void {
  const wasControlled = state.controlled;
  const prevCount = state.options.count;
  const first = getIndexAt(state, state.offset - state.margin);
  const firstOffset = state.axis.offset(first) - (state.offset - state.margin);
  state.options = { ...state.options, ...next };
  const { options } = state;
  state.controlled =
    options.scrollOffset !== undefined || options.scrollIndex !== undefined;
  if (state.mounted && state.controlled !== wasControlled)
    emitWarning(
      state,
      'virtualizer switched between controlled and uncontrolled scroll state',
    );
  if (next.count !== undefined || next.estimateSize !== undefined) {
    updateAxis(state);
    if (
      options.maintainScrollOnPrepend &&
      next.count !== undefined &&
      next.count > prevCount &&
      (next as { prepended?: number }).prepended
    )
      applyPrependedPosition(state, next, first, firstOffset);
  }
  if (next.getScrollElement && state.mounted) syncScrollElement(state);
  if (next.scrollOffset !== undefined && next.scrollOffset !== state.offset)
    applyControlledOffset(state, next.scrollOffset);
  if (
    next.count !== undefined ||
    next.hasMore !== undefined ||
    next.isLoading !== undefined
  )
    handleReachedEdges(state);
  emitVirtualizerChange(state);
}
