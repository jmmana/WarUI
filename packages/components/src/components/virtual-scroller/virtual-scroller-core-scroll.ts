import { emitVirtualizerChange } from './virtual-scroller-core-range.js';
import {
  applySchedule,
  setScrollOffset,
  type VirtualizerState,
} from './virtual-scroller-core-state.js';
import type {
  WarVirtualizer,
  WarVirtualizerAlign,
} from './virtual-scroller-core-types.js';

/** Resolves after the scheduler has run once. */
function resolveScrollSettle<T>(state: VirtualizerState<T>): Promise<void> {
  return new Promise((done) => applySchedule(state, () => done()));
}

/** The offset that puts an item at the alignment, or null when it is in view. */
function resolveIndexTarget<T>(
  state: VirtualizerState<T>,
  clamped: number,
  align: WarVirtualizerAlign,
): number | null {
  const { axis, margin, viewport } = state;
  const startAt = axis.offset(clamped) + margin;
  const size = axis.offset(clamped + 1) - axis.offset(clamped);
  const view = state.offset;
  let target = startAt;
  if (align === 'center') target = startAt - (viewport - size) / 2;
  else if (align === 'end') target = startAt - (viewport - size);
  else if (align === 'auto') {
    if (startAt >= view && startAt + size <= view + viewport) return null;
    target = startAt < view ? startAt : startAt - (viewport - size);
  }
  return Math.max(
    0,
    Math.min(Math.max(0, axis.totalSize + margin - viewport), target),
  );
}

/** Scrolls to an item; before mount the call waits and runs on mount. */
export async function applyScrollToIndex<T>(
  state: VirtualizerState<T>,
  api: WarVirtualizer<T>,
  index: number,
  o: Parameters<WarVirtualizer<T>['scrollToIndex']>[1] = {},
): Promise<void> {
  if (!state.mounted) {
    state.pendingCalls.push(() => void api.scrollToIndex(index, o));
    return;
  }
  const clamped = Math.max(0, Math.min(state.options.count - 1, index));
  const target = resolveIndexTarget(state, clamped, o.align ?? 'start');
  if (target === null) return;
  setScrollOffset(state, target);
  state.offset = target;
  state.options.onScrollOffsetChange?.(target, 'programmatic');
  emitVirtualizerChange(state);
  await resolveScrollSettle(state);
}

/** Scrolls to an offset; before mount the call waits and runs on mount. */
export async function applyScrollToOffset<T>(
  state: VirtualizerState<T>,
  api: WarVirtualizer<T>,
  value: number,
): Promise<void> {
  if (!state.mounted) {
    state.pendingCalls.push(() => void api.scrollToOffset(value));
    return;
  }
  setScrollOffset(state, value);
  state.offset = value;
  state.options.onScrollOffsetChange?.(value, 'programmatic');
  emitVirtualizerChange(state);
  await resolveScrollSettle(state);
}
