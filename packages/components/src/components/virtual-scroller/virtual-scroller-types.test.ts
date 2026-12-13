/* eslint-disable @typescript-eslint/no-unsafe-return */
import { describe, expect, expectTypeOf, it } from 'vitest';
import {
  defineWarVirtualScroller,
  renderWarVirtualScrollerWindow,
  type WarVirtualScrollerItemOf,
  type WarVirtualScrollerRangeEvent,
} from './virtual-scroller-types.js';

type Invoice = { id: string; amount: number };
const invoices: Invoice[] = [{ id: 'a', amount: 1 }];

describe('typed generic items', () => {
  it('infers the item type with no generic argument', () => {
    const props = defineWarVirtualScroller({
      items: invoices,
      getItemKey: (item) => item.id,
      renderItem: ({ item, index }) => {
        expectTypeOf(item).toEqualTypeOf<Invoice>();
        expectTypeOf(index).toBeNumber();
        return item.amount;
      },
      onRangeChange: (event) => {
        expectTypeOf(event).toEqualTypeOf<
          WarVirtualScrollerRangeEvent<Invoice>
        >();
        expectTypeOf(event.detail.items).toEqualTypeOf<readonly Invoice[]>();
      },
    });
    expectTypeOf<
      WarVirtualScrollerItemOf<typeof props>
    >().toEqualTypeOf<Invoice>();
    expect(renderWarVirtualScrollerWindow(props, 0, 1)).toEqual([1]);
  });

  it('refuses a key that is not a string or a number', () => {
    defineWarVirtualScroller({
      items: invoices,
      // @ts-expect-error the key extractor returns an object
      getItemKey: (item) => ({ id: item.id }),
      renderItem: () => null,
    });
  });

  it('refuses a field the item does not have', () => {
    defineWarVirtualScroller({
      items: invoices,
      // @ts-expect-error total is not a field of Invoice
      renderItem: ({ item }) => item.total,
    });
  });
});
