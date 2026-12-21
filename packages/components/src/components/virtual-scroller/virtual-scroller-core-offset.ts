import { notifyVirtualizer } from './virtual-scroller-core-range.js';
import {
  indexAt,
  scheduleVirtualizer,
  writeOffset,
  type VirtualizerState,
} from './virtual-scroller-core-state.js';
import type { WarVirtualizerReason } from './virtual-scroller-core-types.js';

/** Calls the offset and index callbacks, at most once per throttle window. */
function reportOffsetChange<T>(
  state: VirtualizerState<T>,
  previous: number,
  next: number,
  reason: WarVirtualizerReason,
): void {
  const { options, margin } = state;
  const now = Date.now();
  const throttle = options.eventThrottle ?? 0;
  if (throttle !== 0 && now - state.lastThrottle < throttle) return;
  state.lastThrottle = now;
  if (next === previous) return;
  options.onScrollOffsetChange?.(next, reason);
  const index = indexAt(state, next - margin);
  if (indexAt(state, previous - margin) !== index)
    options.onScrollIndexChange?.(index, reason);
}

/** Puts a controlled scroll offset back after the user moved away from it. */
function restoreControlledOffset<T>(state: VirtualizerState<T>): void {
  if (state.destroyed || !state.element) return;
  const wanted = state.options.scrollOffset ?? state.applied;
  if (wanted !== state.offset) {
    writeOffset(state, wanted);
    state.offset = wanted;
    notifyVirtualizer(state);
  }
}

/** Marks the end of a user scroll after a quiet delay. */
function trackScrollEnd<T>(state: VirtualizerState<T>, next: number): void {
  const { options } = state;
  clearTimeout(state.endTimer);
  state.endTimer = setTimeout(() => {
    state.scrolling = false;
    options.onScrollEnd?.();
  }, options.scrollEndDelay ?? 120);
  if (
    state.controlled &&
    options.scrollOffset !== undefined &&
    options.scrollOffset !== next
  )
    scheduleVirtualizer(state, () => restoreControlledOffset(state));
}

/** Handles a new scroll offset from the element or from code. */
export function handleScrollOffset<T>(
  state: VirtualizerState<T>,
  next: number,
  reason: WarVirtualizerReason = 'user',
): void {
  if (state.destroyed) return;
  const previous = state.offset;
  state.offset = next;
  if (reason === 'user' && !state.scrolling) {
    state.scrolling = true;
    state.options.onScrollStart?.();
  }
  reportOffsetChange(state, previous, next, reason);
  if (reason === 'user') trackScrollEnd(state, next);
  notifyVirtualizer(state);
}
