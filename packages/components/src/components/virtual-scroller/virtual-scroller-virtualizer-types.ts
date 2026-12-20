import { schedule } from './virtual-scroller-virtualizer-state.js';
import { range } from './virtual-scroller-virtualizer-range-window.js';
import { start } from './virtual-scroller-virtualizer-element-binding.js';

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
