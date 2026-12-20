import type { WarVirtualizerOptions } from './virtual-scroller-virtualizer-types.js';
import type { VirtualizerState } from './virtual-scroller-virtualizer-state.js';
import { rebuildAxis, range } from './virtual-scroller-virtualizer-range-window.js';
import { notify } from './virtual-scroller-virtualizer-range-events.js';
import { readOffset, readSize, onOffset, write } from './virtual-scroller-virtualizer-scroll-input.js';

/** Watches the scroll offset of an element with a passive scroll listener. */
function createOffsetWatcher<T>(
  state: VirtualizerState<T>,
): NonNullable<WarVirtualizerOptions<T>['observeElementOffset']> {
  return (target, cb) => {
    const handler = (): void => cb(readOffset(state, target));
    target.addEventListener?.('scroll', handler, { passive: true });
    state.listeners++;
    return () => {
      target.removeEventListener?.('scroll', handler);
      state.listeners--;
    };
  };
}

/** Watches the size of an element with a passive resize listener. */
function createRectWatcher<T>(
  state: VirtualizerState<T>,
): NonNullable<WarVirtualizerOptions<T>['observeElementRect']> {
  return (target, cb) => {
    const handler = (): void =>
      cb({
        width: state.options.useWindowScroll
          ? (target.clientWidth ?? 0)
          : (target.clientWidth ?? 0),
        height: readSize(state, target),
      });
    target.addEventListener?.('resize', handler, { passive: true });
    state.listeners++;
    return () => {
      target.removeEventListener?.('resize', handler);
      state.listeners--;
    };
  };
}

export function attach<T>(state: VirtualizerState<T>): void {
    for (const stop of state.cleanups) stop();
    state.cleanups = [];
    state.listeners = 0;
    state.observers = 0;
    state.element =
      state.options.getScrollElement() ?? (state.options.useWindowScroll ? null : null);
    if (!state.element) return;
    const el = state.element;
    if (state.options.scrollMargin === 'auto' && state.options.getContainer) {
      const box = state.options.getContainer()?.getBoundingClientRect();
      if (box)
        state.margin = (state.options.horizontal ? box.left : box.top) + (el.scrollY ?? 0);
    }
    state.viewport = readSize(state, el) || state.viewport;
    state.offset = state.options.scrollOffset ?? (readOffset(state, el) || state.offset);
    const watchOffset =
      state.options.observeElementOffset ?? createOffsetWatcher(state);
    const watchRect =
      state.options.observeElementRect ?? createRectWatcher(state);
    state.cleanups.push(watchOffset(el, (value) => onOffset(state, value, 'user')));
    state.cleanups.push(
      watchRect(el, (rect) => {
        state.viewport = state.options.horizontal ? rect.width : rect.height;
        notify(state);
        state.options.onScrollOffsetChange?.(state.offset, 'resize');
      }),
    );
  }

export function start<T>(state: VirtualizerState<T>): void {
    if (state.mounted) return;
    state.mounted = true;
    attach(state);
    rebuildAxis(state);
    const wantedIndex = state.options.defaultScrollIndex;
    if (wantedIndex !== undefined && state.options.scrollOffset === undefined) {
      state.offset = state.axis.offset(Math.min(state.options.count - 1, wantedIndex)) + state.margin;
      write(state, state.offset);
    }
    if (state.options.scrollOffset !== undefined) write(state, state.options.scrollOffset);
    if (!state.hydrated) {
      queueMicrotask(() => {
        state.hydrated = true;
        notify(state);
        state.options.onHydrated?.({ range: range(state), measuredCount: state.sizes.size });
      });
    } else if (state.options.initialRange === undefined && state.options.onHydrated)
      state.options.onHydrated({ range: range(state), measuredCount: state.sizes.size });
    for (const call of state.pendingCalls) call();
    state.pendingCalls = [];
    notify(state);
  }
