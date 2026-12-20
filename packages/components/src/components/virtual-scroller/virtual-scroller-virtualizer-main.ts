import { VirtualizerState } from './virtual-scroller-virtualizer-state.js';
import { start } from './virtual-scroller-virtualizer-element-binding.js';
import { createVirtualizerViewApi, createVirtualizerOptionsApi, createVirtualizerLifecycleApi } from './virtual-scroller-virtualizer-api-view.js';
import { createVirtualizerScrollApi, createVirtualizerMeasureApi, createVirtualizerMeasureElementApi } from './virtual-scroller-virtualizer-api-scroll.js';
import type { WarVirtualizerOptions, WarVirtualizer } from './virtual-scroller-virtualizer-types.js';

/** Creates a virtualizer; nothing here needs a framework. */
export function createVirtualizer<T = unknown>(
  initial: WarVirtualizerOptions<T>,
): WarVirtualizer<T> {
  const state = new VirtualizerState<T>(initial);
  state.api = {
    ...createVirtualizerViewApi(state),
    ...createVirtualizerOptionsApi(state),
    ...createVirtualizerScrollApi(state),
    ...createVirtualizerMeasureApi(state),
    ...createVirtualizerMeasureElementApi(state),
    ...createVirtualizerLifecycleApi(state),
  };
  queueMicrotask(() => {
    if (!state.destroyed) start(state);
  });
  return state.api;
}
