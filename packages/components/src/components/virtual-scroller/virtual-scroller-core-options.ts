import { attachScrollElement } from './virtual-scroller-core-attach.js';
import {
  checkReachedEdges,
  notifyVirtualizer,
} from './virtual-scroller-core-range.js';
import {
  indexAt,
  rebuildAxis,
  warnVirtualizer,
  writeOffset,
  type VirtualizerState,
} from './virtual-scroller-core-state.js';
import type { WarVirtualizerOptions } from './virtual-scroller-core-types.js';

/** Keeps the scroll position when items were added above the first one in view. */
function keepPrependedPosition<T>(
  state: VirtualizerState<T>,
  next: Partial<WarVirtualizerOptions<T>>,
  first: number,
  firstOffset: number,
): void {
  const added = (next as { prepended?: number }).prepended ?? 0;
  const target = state.axis.offset(first + added) - firstOffset + state.margin;
  writeOffset(state, target);
  state.offset = target;
}

/** Applies the offset the owner now controls. */
function applyControlledOffset<T>(
  state: VirtualizerState<T>,
  value: number,
): void {
  state.applied = value;
  writeOffset(state, value);
  state.offset = value;
}

/** Merges new options and brings the axis, offset and edges up to date. */
export function applyVirtualizerOptions<T>(
  state: VirtualizerState<T>,
  next: Partial<WarVirtualizerOptions<T>>,
): void {
  const wasControlled = state.controlled;
  const prevCount = state.options.count;
  const first = indexAt(state, state.offset - state.margin);
  const firstOffset = state.axis.offset(first) - (state.offset - state.margin);
  state.options = { ...state.options, ...next };
  const { options } = state;
  state.controlled =
    options.scrollOffset !== undefined || options.scrollIndex !== undefined;
  if (state.mounted && state.controlled !== wasControlled)
    warnVirtualizer(
      state,
      'virtualizer switched between controlled and uncontrolled scroll state',
    );
  if (next.count !== undefined || next.estimateSize !== undefined) {
    rebuildAxis(state);
    if (
      options.maintainScrollOnPrepend &&
      next.count !== undefined &&
      next.count > prevCount &&
      (next as { prepended?: number }).prepended
    )
      keepPrependedPosition(state, next, first, firstOffset);
  }
  if (next.getScrollElement && state.mounted) attachScrollElement(state);
  if (next.scrollOffset !== undefined && next.scrollOffset !== state.offset)
    applyControlledOffset(state, next.scrollOffset);
  if (
    next.count !== undefined ||
    next.hasMore !== undefined ||
    next.isLoading !== undefined
  )
    checkReachedEdges(state);
  notifyVirtualizer(state);
}
