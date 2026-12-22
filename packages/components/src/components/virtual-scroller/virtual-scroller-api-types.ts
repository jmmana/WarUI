import type { TemplateResult } from 'lit';
import type * as devKit from './virtual-scroller-dev.js';
import type { VirtualScrollerIndexStrategy } from './virtual-scroller-index.js';

/** The mounted and visible index ranges, end exclusive. */
export type WarVirtualScrollerTemplateResult = TemplateResult;
export type WarVirtualScrollerIndexStrategy = VirtualScrollerIndexStrategy;
export type WarVirtualScrollerDevWarning = devKit.WarDevWarning;
export type WarVirtualScrollerMeasurementProvider =
  devKit.WarMeasurementProvider;

export interface WarVirtualScrollerRange {
  start: number;
  end: number;
  visibleStart: number;
  visibleEnd: number;
}

/** What an item template receives on every render. */
export interface WarVirtualScrollerItemContext {
  item: unknown;
  index: number;
  isFocused: boolean;
  isSelected: boolean;
  isScrolling: boolean;
}

/** One rendered item as a headless consumer sees it. */
export interface WarVirtualScrollerVirtualItem {
  index: number;
  start: number;
  size: number;
  key: unknown;
}

/** A saved scroll position that survives remounts and data changes. */
export interface WarVirtualScrollerState {
  offset: number;
  index: number;
  key: unknown;
  within: number;
}

export type WarVirtualScrollerSizes = number[] | ((index: number) => number);

/** A saved position; plain data that survives JSON. */
export interface WarVirtualScrollerSnapshot {
  version: 1;
  anchorKey: unknown;
  anchorOffset: number;
  offset: number;
  sizes?: [unknown, number][];
}

/** A scroll target: where to go, and for a grid the cross offset too. */
export interface VirtualScrollerScrollTarget {
  index: number;
  offset: number;
  cross?: number;
  physical?: boolean;
  /** A pixel target: nothing to correct afterwards. */
  fixed?: boolean;
}
