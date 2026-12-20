import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import type { WarVirtualScrollerVirtualItem } from './virtual-scroller-public-types.js';
import { handleKeyOf } from './virtual-scroller-physical-offsets.js';
import { handleAccessibleName, handleAriaTotal, handleEffectiveRole, handleRowRole } from './virtual-scroller-a11y-roles.js';

/** Executes getVirtualItems for WarVirtualScroller. */
export function getVirtualItems(host: VirtualScrollerHost): WarVirtualScrollerVirtualItem[] {
  const range = host.getVisibleRange();
  const result: WarVirtualScrollerVirtualItem[] = [];
  for (let index = range.start; index < range.end; index++)
    result.push({
      index,
      start: host.offsetOf(index),
      size: host.sizeOf(index),
      key: handleKeyOf(host, index),
    });
  return result;
}

/** Executes getItemProps for WarVirtualScroller. */
export function getItemProps(host: VirtualScrollerHost, index: number): Record<string, string | number> {
  return {
    role: handleRowRole(host, index) ?? 'listitem',
    'aria-setsize': handleAriaTotal(host),
    'aria-posinset': index + host.indexBase,
    'data-index': index,
    'data-war-key': String(handleKeyOf(host, index)),
  };
}

/** Executes getScrollElementProps for WarVirtualScroller. */
export function getScrollElementProps(host: VirtualScrollerHost): Record<string, string | number> {
  return {
    role: handleEffectiveRole(host),
    tabindex: 0,
    'aria-label': handleAccessibleName(host),
    'data-orientation': host.orientation,
  };
}
