import { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';
import type { WarVirtualScrollerCache, VirtualScrollerAxis, WarVirtualScrollerAlign } from './virtual-scroller-axis-types.js';
import { VirtualScrollerPrefixAxis } from './virtual-scroller-axis-prefix.js';

/** Builds the position cache for a list. */
export function virtualScrollerAxis(
  cache: WarVirtualScrollerCache,
  count: number,
  estimate: number,
  overscan: number,
  maxScrollSize = 16_000_000,
): VirtualScrollerAxis {
  return cache === 'prefix'
    ? new VirtualScrollerPrefixAxis(count, estimate, overscan)
    : new VirtualAxis({ count, estimate, overscan, maxScrollSize });
}

/** Where to scroll so that an item lands at the alignment. */
export function virtualScrollerTarget(
  start: number,
  size: number,
  viewport: number,
  current: number,
  align: WarVirtualScrollerAlign,
): number {
  const end = start + size;
  switch (align) {
    case 'start':
      return start;
    case 'center':
      return start - (viewport - size) / 2;
    case 'end':
      return end - viewport;
    default:
      if (start < current) return start;
      if (end > current + viewport) return end - viewport;
      return current;
  }
}

/** The number of items that can be mounted at most. */
export function virtualScrollerMountLimit(
  viewport: number,
  size: number,
  overscan: number,
): number {
  return Math.ceil(viewport / size) + 2 * overscan + 1;
}
