import { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';
import { write } from './virtual-scroller-virtualizer-scroll-input.js';
import type { WarVirtualizerScrollElement, WarVirtualizerOptions, WarVirtualizer } from './virtual-scroller-virtualizer-types.js';

/** The mutable state of one virtualizer; the functions of the engine read and write it. */
export class VirtualizerState<T> {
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
  watcher: {
    observe(t: unknown): void;
    unobserve(t: unknown): void;
    disconnect(): void;
  } | null;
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
  api!: WarVirtualizer<T>;

  constructor(initial: WarVirtualizerOptions<T>) {
    this.options = { ...initial };
    this.axis = new VirtualAxis({
    count: this.options.count,
    estimate: estimateOf(this.options),
    overscan: 0,
    maxScrollSize: 16_000_000,
  });
    this.sizes = new Map<unknown, number>();
    this.subscribers = new Set<() => void>();
    this.element = null;
    this.offset = this.options.initialOffset ?? this.options.defaultScrollOffset ?? 0;
    this.viewport = this.options.initialRect
    ? this.options.horizontal
      ? this.options.initialRect.width
      : this.options.initialRect.height
    : 0;
    this.margin = typeof this.options.scrollMargin === 'number' ? this.options.scrollMargin : 0;
    this.cleanups = [];
    this.listeners = 0;
    this.observers = 0;
    this.watcher = null;
    this.lastRange = '';
    this.lastVisible = '';
    this.scrolling = false;
    this.lastThrottle = 0;
    this.hydrated = !this.options.initialRange;
    this.destroyed = false;
    this.reachedEnd = -1;
    this.reachedStart = -1;
    this.controlled = this.options.scrollOffset !== undefined || this.options.scrollIndex !== undefined;
    this.applied = this.options.scrollOffset ?? 0;
    this.mounted = false;
    this.pendingCalls = [];
  }
}

export function schedule<T>(state: VirtualizerState<T>, cb: () => void): void {
  return (state.options.schedule ?? ((fn: () => void) => void setTimeout(fn, 0)))(cb);
}

export function estimateOf<T>(o: WarVirtualizerOptions<T>): number {
    return typeof o.estimateSize === 'number'
      ? o.estimateSize
      : o.estimateSize(0);
  }

export function keyOf<T>(state: VirtualizerState<T>, index: number): unknown {
  return state.options.getItemKey?.(index) ?? index;
}

export function warn<T>(state: VirtualizerState<T>, message: string): void {
  return (state.options.onWarning ?? ((m: string) => console.warn(m)))(message);
}
