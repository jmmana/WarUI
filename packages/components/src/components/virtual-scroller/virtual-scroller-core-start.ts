import { syncScrollElement } from './virtual-scroller-core-attach.js';
import {
  computeRange,
  emitVirtualizerChange,
} from './virtual-scroller-core-range.js';
import {
  updateAxis,
  setScrollOffset,
  type VirtualizerState,
} from './virtual-scroller-core-state.js';

/** Calls onHydrated now or after the first microtask. */
function applyHydration<T>(state: VirtualizerState<T>): void {
  const { options } = state;
  if (!state.hydrated) {
    queueMicrotask(() => {
      state.hydrated = true;
      emitVirtualizerChange(state);
      options.onHydrated?.({
        range: computeRange(state),
        measuredCount: state.sizes.size,
      });
    });
  } else if (options.initialRange === undefined && options.onHydrated)
    options.onHydrated({
      range: computeRange(state),
      measuredCount: state.sizes.size,
    });
}

/** Mounts once: attaches, builds the axis, restores the offset, runs queued calls. */
export function handleVirtualizerStart<T>(state: VirtualizerState<T>): void {
  if (state.mounted) return;
  const { options } = state;
  state.mounted = true;
  syncScrollElement(state);
  updateAxis(state);
  const wantedIndex = options.defaultScrollIndex;
  if (wantedIndex !== undefined && options.scrollOffset === undefined) {
    state.offset =
      state.axis.offset(Math.min(options.count - 1, wantedIndex)) +
      state.margin;
    setScrollOffset(state, state.offset);
  }
  if (options.scrollOffset !== undefined)
    setScrollOffset(state, options.scrollOffset);
  applyHydration(state);
  for (const call of state.pendingCalls) call();
  state.pendingCalls = [];
  emitVirtualizerChange(state);
}
