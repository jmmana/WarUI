import { attachScrollElement } from './virtual-scroller-core-attach.js';
import {
  computeRange,
  notifyVirtualizer,
} from './virtual-scroller-core-range.js';
import {
  rebuildAxis,
  writeOffset,
  type VirtualizerState,
} from './virtual-scroller-core-state.js';

/** Calls onHydrated now or after the first microtask. */
function hydrateVirtualizer<T>(state: VirtualizerState<T>): void {
  const { options } = state;
  if (!state.hydrated) {
    queueMicrotask(() => {
      state.hydrated = true;
      notifyVirtualizer(state);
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
export function startVirtualizer<T>(state: VirtualizerState<T>): void {
  if (state.mounted) return;
  const { options } = state;
  state.mounted = true;
  attachScrollElement(state);
  rebuildAxis(state);
  const wantedIndex = options.defaultScrollIndex;
  if (wantedIndex !== undefined && options.scrollOffset === undefined) {
    state.offset =
      state.axis.offset(Math.min(options.count - 1, wantedIndex)) +
      state.margin;
    writeOffset(state, state.offset);
  }
  if (options.scrollOffset !== undefined)
    writeOffset(state, options.scrollOffset);
  hydrateVirtualizer(state);
  for (const call of state.pendingCalls) call();
  state.pendingCalls = [];
  notifyVirtualizer(state);
}
