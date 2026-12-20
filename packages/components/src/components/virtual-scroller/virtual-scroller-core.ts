import { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';

/**
 * The headless core (A13). It imports no framework and no DOM global; the
 * scroll element is anything that looks like one, and may be missing.
 */

export type WarVirtualizerReason = 'user' | 'programmatic' | 'resize' | 'data';
export type WarVirtualizerAlign = 'start' | 'center' | 'end' | 'auto';

/** The part of an element the core reads and writes. */
export interface WarVirtualizerScrollElement {
  scrollTop?: number;
  scrollLeft?: number;
  clientHeight?: number;
  clientWidth?: number;
  scrollY?: number;
  innerHeight?: number;
  scrollTo?: (options: ScrollToOptions | number, y?: number) => void;
  addEventListener?: (
    type: string,
    listener: () => void,
    options?: { passive?: boolean },
  ) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

export interface WarVirtualizerItem<T = unknown> {
  index: number;
  key: unknown;
  start: number;
  size: number;
  end: number;
  item?: T;
}

export interface WarRangeChangeDetail {
  start: number;
  end: number;
  visibleStart: number;
  visibleEnd: number;
}

export interface WarVisibleItemsDetail {
  indices: number[];
}

export interface WarScrollChangeDetail {
  offset: number;
  reason: WarVirtualizerReason;
}

export interface WarVirtualizerOptions<T = unknown> {
  count: number;
  estimateSize: number | ((index: number) => number);
  overscan?: number;
  horizontal?: boolean;
  rtl?: boolean;
  items?: readonly T[];
  getItemKey?: (index: number) => unknown;
  getScrollElement: () => WarVirtualizerScrollElement | null;
  useWindowScroll?: boolean;
  scrollMargin?: number | 'auto';
  getContainer?: () => {
    getBoundingClientRect(): { top: number; left: number };
  } | null;
  observeElementRect?: (
    element: WarVirtualizerScrollElement,
    callback: (size: { width: number; height: number }) => void,
  ) => () => void;
  observeElementOffset?: (
    element: WarVirtualizerScrollElement,
    callback: (offset: number) => void,
  ) => () => void;
  initialRect?: { width: number; height: number };
  initialOffset?: number;
  initialRange?: [number, number];
  ssrItemCount?: number;
  scrollOffset?: number;
  scrollIndex?: number;
  defaultScrollOffset?: number;
  defaultScrollIndex?: number;
  onScrollOffsetChange?: (offset: number, reason: WarVirtualizerReason) => void;
  onScrollIndexChange?: (index: number, reason: WarVirtualizerReason) => void;
  onRangeChange?: (detail: WarRangeChangeDetail) => void;
  onVisibleItemsChange?: (detail: WarVisibleItemsDetail) => void;
  onScrollStart?: () => void;
  onScrollEnd?: () => void;
  onItemResize?: (index: number, size: number) => void;
  onEndReached?: (detail: { count: number }) => void;
  onStartReached?: (detail: { count: number }) => void;
  onHydrated?: (detail: {
    range: WarRangeChangeDetail;
    measuredCount: number;
  }) => void;
  onWarning?: (message: string) => void;
  visibilityThreshold?: number;
  eventThrottle?: number;
  scrollEndDelay?: number;
  endThreshold?: number | `${number}px`;
  startThreshold?: number | `${number}px`;
  isLoading?: boolean;
  hasMore?: boolean;
  maintainScrollOnPrepend?: boolean;
  schedule?: (callback: () => void) => void;
  createResizeObserver?: (
    callback: (
      entries: {
        target: { dataset?: Record<string, string | undefined> };
        size: number;
      }[],
    ) => void,
  ) => {
    observe(target: unknown): void;
    unobserve(target: unknown): void;
    disconnect(): void;
  };
}

export interface WarVirtualizer<T = unknown> {
  getVirtualItems(): WarVirtualizerItem<T>[];
  getTotalSize(): number;
  getRange(): WarRangeChangeDetail;
  getScrollOffset(): number;
  getViewportSize(): number;
  getVisibleItems(): number[];
  subscribe(listener: () => void): () => void;
  setOptions(next: Partial<WarVirtualizerOptions<T>>): void;
  scrollToIndex(
    index: number,
    options?: { align?: WarVirtualizerAlign; behavior?: 'auto' | 'smooth' },
  ): Promise<void>;
  scrollToOffset(
    offset: number,
    options?: { behavior?: 'auto' | 'smooth' },
  ): Promise<void>;
  scrollBy(delta: number): Promise<void>;
  measure(index: number, size: number): void;
  measureElement(
    element: {
      dataset?: Record<string, string | undefined>;
      getBoundingClientRect?: () => { height: number; width: number };
    } | null,
  ): void;
  resetMeasurements(): void;
  flush(): void;
  isHydrated(): boolean;
  getListenerCount(): number;
  getMeasurementObserverCount(): number;
  destroy(): void;
}

const pixelsOf = (
  value: number | `${number}px` | undefined,
  size: number,
): number =>
  typeof value === 'string' ? parseFloat(value) : (value ?? 0) * size;

/** Creates a virtualizer; nothing here needs a framework. */
export function createVirtualizer<T = unknown>(
  initial: WarVirtualizerOptions<T>,
): WarVirtualizer<T> {
  let options = { ...initial };
  let axis = new VirtualAxis({
    count: options.count,
    estimate: estimateOf(options),
    overscan: 0,
    maxScrollSize: 16_000_000,
  });
  const sizes = new Map<unknown, number>();
  const subscribers = new Set<() => void>();
  let element: WarVirtualizerScrollElement | null = null;
  let offset = options.initialOffset ?? options.defaultScrollOffset ?? 0;
  let viewport = options.initialRect
    ? options.horizontal
      ? options.initialRect.width
      : options.initialRect.height
    : 0;
  let margin =
    typeof options.scrollMargin === 'number' ? options.scrollMargin : 0;
  let cleanups: (() => void)[] = [];
  let listeners = 0;
  let observers = 0;
  let watcher: {
    observe(t: unknown): void;
    unobserve(t: unknown): void;
    disconnect(): void;
  } | null = null;
  let lastRange = '';
  let lastVisible = '';
  let scrolling = false;
  let endTimer: ReturnType<typeof setTimeout> | undefined;
  let lastThrottle = 0;
  let hydrated = !options.initialRange;
  let destroyed = false;
  let reachedEnd = -1;
  let reachedStart = -1;
  let controlled =
    options.scrollOffset !== undefined || options.scrollIndex !== undefined;
  let applied = options.scrollOffset ?? 0;
  let mounted = false;
  let pendingCalls: (() => void)[] = [];
  const schedule = (cb: () => void): void =>
    (options.schedule ?? ((fn: () => void) => void setTimeout(fn, 0)))(cb);

  function estimateOf(o: WarVirtualizerOptions<T>): number {
    return typeof o.estimateSize === 'number'
      ? o.estimateSize
      : o.estimateSize(0);
  }
  const keyOf = (index: number): unknown =>
    options.getItemKey?.(index) ?? index;
  const warn = (message: string): void =>
    (options.onWarning ?? ((m: string) => console.warn(m)))(message);

  function rebuildAxis(): void {
    axis = new VirtualAxis({
      count: options.count,
      estimate: estimateOf(options),
      overscan: 0,
      maxScrollSize: 16_000_000,
    });
    for (let i = 0; i < options.count; i++) {
      const known = sizes.get(keyOf(i));
      const size =
        known ??
        (typeof options.estimateSize === 'function'
          ? options.estimateSize(i)
          : undefined);
      if (size !== undefined && size !== estimateOf(options))
        axis.measure(i, size, 0, 1);
    }
  }

  function range(): WarRangeChangeDetail {
    if (!hydrated && options.initialRange) {
      const [a, b] = options.initialRange;
      const end = Math.min(options.count, b);
      return { start: a, end, visibleStart: a, visibleEnd: end };
    }
    if (!element && !options.initialRect)
      return { start: 0, end: 0, visibleStart: 0, visibleEnd: 0 };
    if (!options.count || viewport <= 0)
      return { start: 0, end: 0, visibleStart: 0, visibleEnd: 0 };
    const local = offset - margin;
    if (local + viewport <= 0 || local >= axis.totalSize)
      return { start: 0, end: 0, visibleStart: 0, visibleEnd: 0 };
    const { visible } = axis.visibleRange(
      Math.max(0, local),
      viewport + Math.min(0, local),
    );
    const extra = Math.max(0, Math.ceil(options.overscan ?? 3));
    return {
      start: Math.max(0, visible.start - extra),
      end: Math.min(options.count, visible.end + extra),
      visibleStart: visible.start,
      visibleEnd: visible.end,
    };
  }

  function visibleItems(): number[] {
    const r = range();
    const threshold = options.visibilityThreshold ?? 0;
    const out: number[] = [];
    const local = offset - margin;
    for (let i = r.visibleStart; i < r.visibleEnd; i++) {
      const start = axis.offset(i);
      const size = axis.offset(i + 1) - start;
      const shown =
        Math.min(start + size, local + viewport) - Math.max(start, local);
      if (size > 0 && shown / size >= Math.max(threshold, 1e-9)) out.push(i);
    }
    return out;
  }

  function notify(): void {
    if (destroyed) return;
    const r = range();
    const key = `${r.start}:${r.end}`;
    if (key !== lastRange) {
      lastRange = key;
      options.onRangeChange?.(r);
    }
    const visible = visibleItems();
    const vkey = visible.join(',');
    if (vkey !== lastVisible) {
      lastVisible = vkey;
      options.onVisibleItemsChange?.({ indices: visible });
    }
    reach();
    for (const fn of subscribers) fn();
  }

  function reach(): void {
    const total = axis.totalSize;
    const end = pixelsOf(options.endThreshold, viewport);
    const start = pixelsOf(options.startThreshold, viewport);
    const nearEnd = total - viewport - (offset - margin) <= end;
    if (
      nearEnd &&
      options.hasMore !== false &&
      !options.isLoading &&
      reachedEnd !== options.count
    ) {
      reachedEnd = options.count;
      options.onEndReached?.({ count: options.count });
    } else if (!nearEnd && !options.isLoading) reachedEnd = -1;
    const nearStart = offset - margin <= start;
    if (
      nearStart &&
      options.hasMore !== false &&
      !options.isLoading &&
      reachedStart !== options.count
    ) {
      reachedStart = options.count;
      if (offset - margin > 0 || options.startThreshold !== undefined)
        options.onStartReached?.({ count: options.count });
    } else if (!nearStart) reachedStart = -1;
  }

  function readOffset(el: WarVirtualizerScrollElement): number {
    if (options.useWindowScroll)
      return (el.scrollY ?? el.scrollTop ?? 0) - margin + margin;
    const raw = options.horizontal ? (el.scrollLeft ?? 0) : (el.scrollTop ?? 0);
    return options.horizontal && options.rtl ? Math.abs(raw) : raw;
  }

  function readSize(el: WarVirtualizerScrollElement): number {
    if (options.useWindowScroll) return el.innerHeight ?? el.clientHeight ?? 0;
    return (options.horizontal ? el.clientWidth : el.clientHeight) ?? 0;
  }

  function onOffset(next: number, reason: WarVirtualizerReason = 'user'): void {
    if (destroyed) return;
    const previous = offset;
    offset = next;
    if (reason === 'user' && !scrolling) {
      scrolling = true;
      options.onScrollStart?.();
    }
    const now = Date.now();
    if (
      (options.eventThrottle ?? 0) === 0 ||
      now - lastThrottle >= (options.eventThrottle ?? 0)
    ) {
      lastThrottle = now;
      if (next !== previous) {
        options.onScrollOffsetChange?.(next, reason);
        const index = indexAt(next - margin);
        if (indexAt(previous - margin) !== index)
          options.onScrollIndexChange?.(index, reason);
      }
    }
    if (reason === 'user') {
      clearTimeout(endTimer);
      endTimer = setTimeout(() => {
        scrolling = false;
        options.onScrollEnd?.();
      }, options.scrollEndDelay ?? 120);
      if (
        controlled &&
        options.scrollOffset !== undefined &&
        options.scrollOffset !== next
      )
        schedule(() => {
          if (destroyed || !element) return;
          const wanted = options.scrollOffset ?? applied;
          if (wanted !== offset) {
            write(wanted);
            offset = wanted;
            notify();
          }
        });
    }
    notify();
  }

  function indexAt(local: number): number {
    return options.count
      ? axis.visibleRange(Math.max(0, local), 1).visible.start
      : 0;
  }

  function write(value: number): void {
    if (!element) return;
    if (options.useWindowScroll) element.scrollTo?.(0, value);
    else if (options.horizontal) element.scrollLeft = value;
    else element.scrollTop = value;
  }

  function attach(): void {
    for (const stop of cleanups) stop();
    cleanups = [];
    listeners = 0;
    observers = 0;
    element =
      options.getScrollElement() ?? (options.useWindowScroll ? null : null);
    if (!element) return;
    const el = element;
    if (options.scrollMargin === 'auto' && options.getContainer) {
      const box = options.getContainer()?.getBoundingClientRect();
      if (box)
        margin = (options.horizontal ? box.left : box.top) + (el.scrollY ?? 0);
    }
    viewport = readSize(el) || viewport;
    offset = options.scrollOffset ?? (readOffset(el) || offset);
    const watchOffset =
      options.observeElementOffset ??
      ((target, cb) => {
        const handler = (): void => cb(readOffset(target));
        target.addEventListener?.('scroll', handler, { passive: true });
        listeners++;
        return () => {
          target.removeEventListener?.('scroll', handler);
          listeners--;
        };
      });
    const watchRect =
      options.observeElementRect ??
      ((target, cb) => {
        const handler = (): void =>
          cb({
            width: options.useWindowScroll
              ? (target.clientWidth ?? 0)
              : (target.clientWidth ?? 0),
            height: readSize(target),
          });
        target.addEventListener?.('resize', handler, { passive: true });
        listeners++;
        return () => {
          target.removeEventListener?.('resize', handler);
          listeners--;
        };
      });
    cleanups.push(watchOffset(el, (value) => onOffset(value, 'user')));
    cleanups.push(
      watchRect(el, (rect) => {
        viewport = options.horizontal ? rect.width : rect.height;
        notify();
        options.onScrollOffsetChange?.(offset, 'resize');
      }),
    );
  }

  function start(): void {
    if (mounted) return;
    mounted = true;
    attach();
    rebuildAxis();
    const wantedIndex = options.defaultScrollIndex;
    if (wantedIndex !== undefined && options.scrollOffset === undefined) {
      offset = axis.offset(Math.min(options.count - 1, wantedIndex)) + margin;
      write(offset);
    }
    if (options.scrollOffset !== undefined) write(options.scrollOffset);
    if (!hydrated) {
      queueMicrotask(() => {
        hydrated = true;
        notify();
        options.onHydrated?.({ range: range(), measuredCount: sizes.size });
      });
    } else if (options.initialRange === undefined && options.onHydrated)
      options.onHydrated({ range: range(), measuredCount: sizes.size });
    for (const call of pendingCalls) call();
    pendingCalls = [];
    notify();
  }

  const settleScroll = (): Promise<void> =>
    new Promise((done) => schedule(() => done()));

  const api: WarVirtualizer<T> = {
    getVirtualItems() {
      const r = range();
      const out: WarVirtualizerItem<T>[] = [];
      for (let i = r.start; i < r.end; i++) {
        const start = axis.offset(i);
        out.push({
          index: i,
          key: keyOf(i),
          start,
          size: axis.offset(i + 1) - start,
          end: axis.offset(i + 1),
          item: options.items?.[i],
        });
      }
      return out;
    },
    getTotalSize: () => axis.totalSize,
    getRange: range,
    getScrollOffset: () => offset,
    getViewportSize: () => viewport,
    getVisibleItems: visibleItems,
    subscribe(listener) {
      subscribers.add(listener);
      return () => subscribers.delete(listener);
    },
    setOptions(next) {
      const wasControlled = controlled;
      const prevCount = options.count;
      const first = indexAt(offset - margin);
      const firstOffset = axis.offset(first) - (offset - margin);
      options = { ...options, ...next };
      controlled =
        options.scrollOffset !== undefined || options.scrollIndex !== undefined;
      if (mounted && controlled !== wasControlled)
        warn(
          'virtualizer switched between controlled and uncontrolled scroll state',
        );
      if (next.count !== undefined || next.estimateSize !== undefined) {
        rebuildAxis();
        if (
          options.maintainScrollOnPrepend &&
          next.count !== undefined &&
          next.count > prevCount &&
          (next as { prepended?: number }).prepended
        ) {
          const added = (next as { prepended?: number }).prepended ?? 0;
          const target = axis.offset(first + added) - firstOffset + margin;
          write(target);
          offset = target;
        }
      }
      if (next.getScrollElement && mounted) attach();
      if (next.scrollOffset !== undefined && next.scrollOffset !== offset) {
        applied = next.scrollOffset;
        write(next.scrollOffset);
        offset = next.scrollOffset;
      }
      if (
        next.count !== undefined ||
        next.hasMore !== undefined ||
        next.isLoading !== undefined
      )
        reach();
      notify();
    },
    async scrollToIndex(index, o = {}) {
      if (!mounted) {
        pendingCalls.push(() => void api.scrollToIndex(index, o));
        return;
      }
      const clamped = Math.max(0, Math.min(options.count - 1, index));
      const startAt = axis.offset(clamped) + margin;
      const size = axis.offset(clamped + 1) - axis.offset(clamped);
      const align = o.align ?? 'start';
      const view = offset;
      let target = startAt;
      if (align === 'center') target = startAt - (viewport - size) / 2;
      else if (align === 'end') target = startAt - (viewport - size);
      else if (align === 'auto') {
        if (startAt >= view && startAt + size <= view + viewport) return;
        target = startAt < view ? startAt : startAt - (viewport - size);
      }
      target = Math.max(
        0,
        Math.min(Math.max(0, axis.totalSize + margin - viewport), target),
      );
      write(target);
      offset = target;
      options.onScrollOffsetChange?.(target, 'programmatic');
      notify();
      await settleScroll();
    },
    async scrollToOffset(value) {
      if (!mounted) {
        pendingCalls.push(() => void api.scrollToOffset(value));
        return;
      }
      write(value);
      offset = value;
      options.onScrollOffsetChange?.(value, 'programmatic');
      notify();
      await settleScroll();
    },
    scrollBy(delta) {
      return api.scrollToOffset(offset + delta);
    },
    measure(index, size) {
      if (index < 0 || index >= options.count || !(size > 0)) return;
      const key = keyOf(index);
      if (sizes.get(key) === size) return;
      const first = indexAt(offset - margin);
      const before = axis.offset(first);
      sizes.set(key, size);
      axis.measure(index, size, offset, viewport);
      if (index < first) {
        const delta = axis.offset(first) - before;
        if (delta) {
          write(offset + delta);
          offset += delta;
          options.onScrollOffsetChange?.(offset, 'data');
        }
      }
      options.onItemResize?.(index, size);
      notify();
    },
    measureElement(el) {
      if (!el) return;
      if (!watcher) {
        const make =
          options.createResizeObserver ??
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
                      size: options.horizontal
                        ? e.contentRect.width
                        : e.contentRect.height,
                    })),
                  ),
                )
            : undefined);
        if (make) {
          watcher = make((batch) => {
            for (const entry of batch)
              api.measure(Number(entry.target.dataset?.index), entry.size);
          });
          observers++;
        }
      }
      watcher?.observe(el);
      const index = Number(el.dataset?.index);
      const box = el.getBoundingClientRect?.();
      if (Number.isInteger(index) && box)
        api.measure(index, options.horizontal ? box.width : box.height);
    },
    resetMeasurements() {
      sizes.clear();
      rebuildAxis();
      notify();
    },
    flush: notify,
    isHydrated: () => hydrated,
    getListenerCount: () => listeners,
    getMeasurementObserverCount: () => observers,
    destroy() {
      destroyed = true;
      for (const stop of cleanups) stop();
      cleanups = [];
      clearTimeout(endTimer);
      watcher?.disconnect();
      watcher = null;
      subscribers.clear();
      element = null;
    },
  };
  queueMicrotask(() => {
    if (!destroyed) start();
  });
  return api;
}
