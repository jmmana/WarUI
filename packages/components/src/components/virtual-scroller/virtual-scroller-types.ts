import type { WarRangeChangeDetail } from './virtual-scroller-core.js';

/**
 * The typed surface (A13 and A14): the item type flows from `items` into the
 * render context, the key extractor and the event payloads with no casts.
 */

/** A key must be a string or a number; anything else is a compile error. */
export type WarVirtualScrollerItemKey = string | number;

/** What a render callback receives. */
export interface WarVirtualScrollerRenderContext<TItem> {
  item: TItem;
  index: number;
  key: WarVirtualScrollerItemKey;
  /** Items in the full list, for aria-setsize. */
  count: number;
}

/** The detail of a range change, with the items it covers. */
export interface WarVirtualScrollerRangeEventDetail<
  TItem,
> extends WarRangeChangeDetail {
  items: readonly TItem[];
}

/** The range-change event with a typed detail. */
export interface WarVirtualScrollerRangeEvent<TItem> {
  type: 'war-rangechange';
  detail: WarVirtualScrollerRangeEventDetail<TItem>;
}

/** The props of the scroller, generic over the item type. */
export interface WarVirtualScrollerProps<TItem> {
  items: readonly TItem[];
  renderItem: (context: WarVirtualScrollerRenderContext<TItem>) => unknown;
  getItemKey?: (item: TItem, index: number) => WarVirtualScrollerItemKey;
  onRangeChange?: (event: WarVirtualScrollerRangeEvent<TItem>) => void;
}

/** Fixes the item type from `items` and checks the rest against it. */
export function defineWarVirtualScroller<TItem>(
  props: WarVirtualScrollerProps<TItem>,
): WarVirtualScrollerProps<TItem> {
  return props;
}

/** The item type of a props object, for helpers built on top. */
export type WarVirtualScrollerItemOf<P> =
  P extends WarVirtualScrollerProps<infer TItem> ? TItem : never;

/** Renders a window through the typed props; keys are checked at run time too. */
export function renderWarVirtualScrollerWindow<TItem>(
  props: WarVirtualScrollerProps<TItem>,
  start: number,
  end: number,
): unknown[] {
  const out: unknown[] = [];
  const seen = new Set<WarVirtualScrollerItemKey>();
  for (let index = start; index < Math.min(end, props.items.length); index++) {
    const item = props.items[index] as TItem;
    const key = props.getItemKey?.(item, index) ?? index;
    if (typeof key !== 'string' && typeof key !== 'number')
      throw new TypeError(
        `getItemKey must return a string or a number; it returned ${typeof key}`,
      );
    if (seen.has(key)) throw new Error(`Duplicate key ${String(key)}`);
    seen.add(key);
    out.push(props.renderItem({ item, index, key, count: props.items.length }));
  }
  return out;
}
