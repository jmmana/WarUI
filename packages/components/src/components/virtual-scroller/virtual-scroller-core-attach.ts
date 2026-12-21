import { handleScrollOffset } from './virtual-scroller-core-offset.js';
import { notifyVirtualizer } from './virtual-scroller-core-range.js';
import {
  readScrollOffset,
  readViewportSize,
  type VirtualizerState,
} from './virtual-scroller-core-state.js';
import type { WarVirtualizerOptions } from './virtual-scroller-core-types.js';

/** Watches the scroll event of the element; returns the stop function. */
function watchScrollOffset<T>(
  state: VirtualizerState<T>,
  target: Parameters<
    NonNullable<WarVirtualizerOptions['observeElementOffset']>
  >[0],
  callback: (offset: number) => void,
): () => void {
  const handler = (): void => callback(readScrollOffset(state, target));
  target.addEventListener?.('scroll', handler, { passive: true });
  state.listeners++;
  return () => {
    target.removeEventListener?.('scroll', handler);
    state.listeners--;
  };
}

/** Watches the resize event of the element; returns the stop function. */
function watchViewportSize<T>(
  state: VirtualizerState<T>,
  target: Parameters<
    NonNullable<WarVirtualizerOptions['observeElementRect']>
  >[0],
  callback: (size: { width: number; height: number }) => void,
): () => void {
  const handler = (): void =>
    callback({
      width: target.clientWidth ?? 0,
      height: readViewportSize(state, target),
    });
  target.addEventListener?.('resize', handler, { passive: true });
  state.listeners++;
  return () => {
    target.removeEventListener?.('resize', handler);
    state.listeners--;
  };
}

/** Reads the margin of an auto scroll margin from the container box. */
function measureScrollMargin<T>(
  state: VirtualizerState<T>,
  scrollY: number,
): void {
  const { options } = state;
  if (options.scrollMargin !== 'auto' || !options.getContainer) return;
  const box = options.getContainer()?.getBoundingClientRect();
  if (box) state.margin = (options.horizontal ? box.left : box.top) + scrollY;
}

/** Finds the scroll element and starts watching its offset and size. */
export function attachScrollElement<T>(state: VirtualizerState<T>): void {
  const { options } = state;
  for (const stop of state.cleanups) stop();
  state.cleanups = [];
  state.listeners = 0;
  state.observers = 0;
  state.element = options.getScrollElement();
  const el = state.element;
  if (!el) return;
  measureScrollMargin(state, el.scrollY ?? 0);
  state.viewport = readViewportSize(state, el) || state.viewport;
  state.offset =
    options.scrollOffset ?? (readScrollOffset(state, el) || state.offset);
  const watchOffset =
    options.observeElementOffset ??
    ((target, cb) => watchScrollOffset(state, target, cb));
  const watchRect =
    options.observeElementRect ??
    ((target, cb) => watchViewportSize(state, target, cb));
  state.cleanups.push(
    watchOffset(el, (value) => handleScrollOffset(state, value, 'user')),
  );
  state.cleanups.push(
    watchRect(el, (rect) => {
      state.viewport = options.horizontal ? rect.width : rect.height;
      notifyVirtualizer(state);
      options.onScrollOffsetChange?.(state.offset, 'resize');
    }),
  );
}
