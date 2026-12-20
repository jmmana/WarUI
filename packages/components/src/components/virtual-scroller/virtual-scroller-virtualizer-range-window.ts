import { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';
import { VirtualizerState, estimateOf, keyOf } from './virtual-scroller-virtualizer-state.js';
import { start } from './virtual-scroller-virtualizer-element-binding.js';
import type { WarRangeChangeDetail } from './virtual-scroller-virtualizer-types.js';

export function rebuildAxis<T>(state: VirtualizerState<T>): void {
    state.axis = new VirtualAxis({
      count: state.options.count,
      estimate: estimateOf(state.options),
      overscan: 0,
      maxScrollSize: 16_000_000,
    });
    for (let i = 0; i < state.options.count; i++) {
      const known = state.sizes.get(keyOf(state, i));
      const size =
        known ??
        (typeof state.options.estimateSize === 'function'
          ? state.options.estimateSize(i)
          : undefined);
      if (size !== undefined && size !== estimateOf(state.options))
        state.axis.measure(i, size, 0, 1);
    }
  }

export function range<T>(state: VirtualizerState<T>): WarRangeChangeDetail {
    if (!state.hydrated && state.options.initialRange) {
      const [a, b] = state.options.initialRange;
      const end = Math.min(state.options.count, b);
      return { start: a, end, visibleStart: a, visibleEnd: end };
    }
    if (!state.element && !state.options.initialRect)
      return { start: 0, end: 0, visibleStart: 0, visibleEnd: 0 };
    if (!state.options.count || state.viewport <= 0)
      return { start: 0, end: 0, visibleStart: 0, visibleEnd: 0 };
    const local = state.offset - state.margin;
    if (local + state.viewport <= 0 || local >= state.axis.totalSize)
      return { start: 0, end: 0, visibleStart: 0, visibleEnd: 0 };
    const { visible } = state.axis.visibleRange(
      Math.max(0, local),
      state.viewport + Math.min(0, local),
    );
    const extra = Math.max(0, Math.ceil(state.options.overscan ?? 3));
    return {
      start: Math.max(0, visible.start - extra),
      end: Math.min(state.options.count, visible.end + extra),
      visibleStart: visible.start,
      visibleEnd: visible.end,
    };
  }

export function visibleItems<T>(state: VirtualizerState<T>): number[] {
    const r = range(state);
    const threshold = state.options.visibilityThreshold ?? 0;
    const out: number[] = [];
    const local = state.offset - state.margin;
    for (let i = r.visibleStart; i < r.visibleEnd; i++) {
      const start = state.axis.offset(i);
      const size = state.axis.offset(i + 1) - start;
      const shown =
        Math.min(start + size, local + state.viewport) - Math.max(start, local);
      if (size > 0 && shown / size >= Math.max(threshold, 1e-9)) out.push(i);
    }
    return out;
  }

export function indexAt<T>(state: VirtualizerState<T>, local: number): number {
    return state.options.count
      ? state.axis.visibleRange(Math.max(0, local), 1).visible.start
      : 0;
  }
