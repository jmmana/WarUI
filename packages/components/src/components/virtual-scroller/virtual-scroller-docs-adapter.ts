import { type WarVirtualizerOptions, type WarVirtualizer, createVirtualizer } from './virtual-scroller-core.js';

export interface WarVirtualAdapterOptions {
  itemCount: number;
  itemSize: number | ((index: number) => number);
  overscanCount?: number;
  getScrollElement: WarVirtualizerOptions['getScrollElement'];
  /** Called with the rendered range, as the older libraries do. */
  onItemsRendered?: (range: { startIndex: number; stopIndex: number }) => void;
}

/** Marks the adapter as transitional, with a stated removal policy. */
export const warVirtualAdapterPolicy = {
  status: 'transitional',
  deprecatedIn: '1.0.0',
  removalPolicy:
    'Removed in the second major release after the one that deprecated it.',
} as const;

/**
 * A thin layer that maps the old option names onto the core, so a team can
 * switch in steps. It is transitional; see {@link warVirtualAdapterPolicy}.
 */
export function createWarVirtualAdapter(
  options: WarVirtualAdapterOptions,
): WarVirtualizer {
  return createVirtualizer({
    count: options.itemCount,
    estimateSize: options.itemSize,
    overscan: options.overscanCount ?? 2,
    getScrollElement: options.getScrollElement,
    onRangeChange: (range) =>
      options.onItemsRendered?.({
        startIndex: range.start,
        stopIndex: Math.max(range.start, range.end - 1),
      }),
  });
}
