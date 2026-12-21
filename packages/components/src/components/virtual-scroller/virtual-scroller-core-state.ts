import { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';
import type {
  WarVirtualizerOptions,
  WarVirtualizerScrollElement,
} from './virtual-scroller-core-types.js';

/** A resize watcher: what createResizeObserver returns. */
export interface VirtualizerWatcher {
  observe(target: unknown): void;
  unobserve(target: unknown): void;
  disconnect(): void;
}

/** Everything one virtualizer mutates over its lifetime. */
export interface VirtualizerState<T> {
  options: WarVirtualizerOptions<T>;
  axis: VirtualAxis;
  sizes: Map<unknown, number>;
  subscribers: Set<() => void>;
  element: WarVirtualizerScrollElement | null;
  offset: number;
  viewport: number;
  margin: number;
  cleanups: (() => void)[];
  listeners: number;
  observers: number;
  watcher: VirtualizerWatcher | null;
  lastRange: string;
  lastVisible: string;
  scrolling: boolean;
  endTimer: ReturnType<typeof setTimeout> | undefined;
  lastThrottle: number;
  hydrated: boolean;
  destroyed: boolean;
  reachedEnd: number;
  reachedStart: number;
  controlled: boolean;
  applied: number;
  mounted: boolean;
  pendingCalls: (() => void)[];
}

/** The distance in pixels of a threshold given as a ratio or as pixels. */
export const getPixels = (
  value: number | `${number}px` | undefined,
  size: number,
): number =>
  typeof value === 'string' ? parseFloat(value) : (value ?? 0) * size;

/** The size every item without a measurement is assumed to have. */
export function getEstimate<T>(options: WarVirtualizerOptions<T>): number {
  return typeof options.estimateSize === 'number'
    ? options.estimateSize
    : options.estimateSize(0);
}

/** Creates the position cache for the current count and estimate. */
export function createAxis<T>(options: WarVirtualizerOptions<T>): VirtualAxis {
  return new VirtualAxis({
    count: options.count,
    estimate: getEstimate(options),
    overscan: 0,
    maxScrollSize: 16_000_000,
  });
}

/** Creates the state of a virtualizer from its first options. */
export function createVirtualizerState<T>(
  initial: WarVirtualizerOptions<T>,
): VirtualizerState<T> {
  const options = { ...initial };
  return {
    options,
    axis: createAxis(options),
    sizes: new Map<unknown, number>(),
    subscribers: new Set<() => void>(),
    element: null,
    offset: options.initialOffset ?? options.defaultScrollOffset ?? 0,
    viewport: options.initialRect
      ? options.horizontal
        ? options.initialRect.width
        : options.initialRect.height
      : 0,
    margin: typeof options.scrollMargin === 'number' ? options.scrollMargin : 0,
    cleanups: [],
    listeners: 0,
    observers: 0,
    watcher: null,
    lastRange: '',
    lastVisible: '',
    scrolling: false,
    endTimer: undefined,
    lastThrottle: 0,
    hydrated: !options.initialRange,
    destroyed: false,
    reachedEnd: -1,
    reachedStart: -1,
    controlled:
      options.scrollOffset !== undefined || options.scrollIndex !== undefined,
    applied: options.scrollOffset ?? 0,
    mounted: false,
    pendingCalls: [],
  };
}

/** Runs a callback through the scheduler option, or on the next tick. */
export function applySchedule<T>(
  state: VirtualizerState<T>,
  callback: () => void,
): void {
  (state.options.schedule ?? ((fn: () => void) => void setTimeout(fn, 0)))(
    callback,
  );
}

/** The key of an item, from the option or the index. */
export function getItemKey<T>(
  state: VirtualizerState<T>,
  index: number,
): unknown {
  return state.options.getItemKey?.(index) ?? index;
}

/** Reports a warning through the option, or the console. */
export function emitWarning<T>(
  state: VirtualizerState<T>,
  message: string,
): void {
  (state.options.onWarning ?? ((m: string) => console.warn(m)))(message);
}

/** Rebuilds the position cache and replays the known sizes into it. */
export function updateAxis<T>(state: VirtualizerState<T>): void {
  const { options } = state;
  state.axis = createAxis(options);
  for (let i = 0; i < options.count; i++) {
    const known = state.sizes.get(getItemKey(state, i));
    const size =
      known ??
      (typeof options.estimateSize === 'function'
        ? options.estimateSize(i)
        : undefined);
    if (size !== undefined && size !== getEstimate(options))
      state.axis.measure(i, size, 0, 1);
  }
}

/** The item index at a local scroll offset. */
export function getIndexAt<T>(
  state: VirtualizerState<T>,
  local: number,
): number {
  return state.options.count
    ? state.axis.visibleRange(Math.max(0, local), 1).visible.start
    : 0;
}

/** Writes the scroll offset to the element. */
export function setScrollOffset<T>(
  state: VirtualizerState<T>,
  value: number,
): void {
  const { element, options } = state;
  if (!element) return;
  if (options.useWindowScroll) element.scrollTo?.(0, value);
  else if (options.horizontal) element.scrollLeft = value;
  else element.scrollTop = value;
}

/** Reads the scroll offset from an element. */
export function getScrollOffset<T>(
  state: VirtualizerState<T>,
  el: WarVirtualizerScrollElement,
): number {
  const { options, margin } = state;
  if (options.useWindowScroll)
    return (el.scrollY ?? el.scrollTop ?? 0) - margin + margin;
  const raw = options.horizontal ? (el.scrollLeft ?? 0) : (el.scrollTop ?? 0);
  return options.horizontal && options.rtl ? Math.abs(raw) : raw;
}

/** Reads the viewport size from an element. */
export function getViewportSize<T>(
  state: VirtualizerState<T>,
  el: WarVirtualizerScrollElement,
): number {
  const { options } = state;
  if (options.useWindowScroll) return el.innerHeight ?? el.clientHeight ?? 0;
  return (options.horizontal ? el.clientWidth : el.clientHeight) ?? 0;
}
