import { VirtualizerState, keyOf } from './virtual-scroller-virtualizer-state.js';
import { rebuildAxis, indexAt } from './virtual-scroller-virtualizer-range-window.js';
import { notify } from './virtual-scroller-virtualizer-range-events.js';
import { write, settleScroll } from './virtual-scroller-virtualizer-scroll-input.js';
import { start } from './virtual-scroller-virtualizer-element-binding.js';
import type { WarVirtualizerOptions, WarVirtualizer } from './virtual-scroller-virtualizer-types.js';

/** The scroll commands of the virtualizer API. */
export function createVirtualizerScrollApi<T>(
  state: VirtualizerState<T>,
): Pick<WarVirtualizer<T>, 'scrollToIndex' | 'scrollToOffset' | 'scrollBy'> {
  return {
    async scrollToIndex(index, o = {}) {
      if (!state.mounted) {
        state.pendingCalls.push(() => void state.api.scrollToIndex(index, o));
        return;
      }
      const clamped = Math.max(0, Math.min(state.options.count - 1, index));
      const startAt = state.axis.offset(clamped) + state.margin;
      const size = state.axis.offset(clamped + 1) - state.axis.offset(clamped);
      const align = o.align ?? 'start';
      const view = state.offset;
      let target = startAt;
      if (align === 'center') target = startAt - (state.viewport - size) / 2;
      else if (align === 'end') target = startAt - (state.viewport - size);
      else if (align === 'auto') {
        if (startAt >= view && startAt + size <= view + state.viewport) return;
        target = startAt < view ? startAt : startAt - (state.viewport - size);
      }
      target = Math.max(
        0,
        Math.min(Math.max(0, state.axis.totalSize + state.margin - state.viewport), target),
      );
      write(state, target);
      state.offset = target;
      state.options.onScrollOffsetChange?.(target, 'programmatic');
      notify(state);
      await settleScroll(state);
    },
    async scrollToOffset(value) {
      if (!state.mounted) {
        state.pendingCalls.push(() => void state.api.scrollToOffset(value));
        return;
      }
      write(state, value);
      state.offset = value;
      state.options.onScrollOffsetChange?.(value, 'programmatic');
      notify(state);
      await settleScroll(state);
    },
    scrollBy(delta) {
      return state.api.scrollToOffset(state.offset + delta);
    },
  };
}

/** The size measurement of the virtualizer API. */
export function createVirtualizerMeasureApi<T>(
  state: VirtualizerState<T>,
): Pick<WarVirtualizer<T>, 'measure' | 'resetMeasurements'> {
  return {
    measure(index, size) {
      if (index < 0 || index >= state.options.count || !(size > 0)) return;
      const key = keyOf(state, index);
      if (state.sizes.get(key) === size) return;
      const first = indexAt(state, state.offset - state.margin);
      const before = state.axis.offset(first);
      state.sizes.set(key, size);
      state.axis.measure(index, size, state.offset, state.viewport);
      if (index < first) {
        const delta = state.axis.offset(first) - before;
        if (delta) {
          write(state, state.offset + delta);
          state.offset += delta;
          state.options.onScrollOffsetChange?.(state.offset, 'data');
        }
      }
      state.options.onItemResize?.(index, size);
      notify(state);
    },
    resetMeasurements() {
      state.sizes.clear();
      rebuildAxis(state);
      notify(state);
    },
  };
}

/** The element measurement of the virtualizer API. */
export function createVirtualizerMeasureElementApi<T>(
  state: VirtualizerState<T>,
): Pick<WarVirtualizer<T>, 'measureElement'> {
  return {
    measureElement(el) {
      if (!el) return;
      if (!state.watcher) {
        const make =
          state.options.createResizeObserver ??
          (typeof ResizeObserver === 'function'
            ? (
                cb: Parameters<
                  NonNullable<WarVirtualizerOptions['createResizeObserver']>
                >[0],
              ) =>
                new ResizeObserver((entries) =>
                  cb(
                    entries.map((e) => ({
                      target: e.target as HTMLElement,
                      size: state.options.horizontal
                        ? e.contentRect.width
                        : e.contentRect.height,
                    })),
                  ),
                )
            : undefined);
        if (make) {
          state.watcher = make((batch) => {
            for (const entry of batch)
              state.api.measure(Number(entry.target.dataset?.index), entry.size);
          });
          state.observers++;
        }
      }
      state.watcher?.observe(el);
      const index = Number(el.dataset?.index);
      const box = el.getBoundingClientRect?.();
      if (Number.isInteger(index) && box)
        state.api.measure(index, state.options.horizontal ? box.width : box.height);
    },
  };
}
