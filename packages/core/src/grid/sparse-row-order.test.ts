import { describe, expect, it } from 'vitest';
import { createSparseOrder } from './sparse-row-order.js';

const rows = ['a', 'b', 'c', 'd'].map((id, i) => ({
  id,
  order: (i + 1) * 1000,
}));
describe('GRID-A19-F28 sparse row order', () => {
  it('changes exactly one record, strictly between the neighbours', () => {
    const events: number[] = [];
    const o = createSparseOrder(rows, {
      onRowOrderChange: (e) => events.push(e.changedRows.length),
    });
    const changed = o.move(['d'], 'b');
    expect(changed).toHaveLength(1);
    expect(changed[0]!.order).toBeGreaterThan(1000);
    expect(changed[0]!.order).toBeLessThan(2000);
    expect(o.rows().map((r) => r.id)).toEqual(['a', 'd', 'b', 'c']);
    expect(events).toEqual([1]);
  });
  it('handles the first and last positions and multi-row moves', () => {
    const o = createSparseOrder(rows);
    expect(o.move(['c'], 'a')[0]!.order).toBeLessThan(1000);
    expect(o.rows()[0]!.id).toBe('c');
    const last = o.move(['a'], null);
    expect(last[0]!.order).toBeGreaterThan(4000);
    const multi = createSparseOrder(rows).move(['a', 'b'], 'd');
    expect(multi).toHaveLength(2);
    expect(multi[0]!.order).toBeLessThan(multi[1]!.order);
  });
  it('rebalances when gaps run out, keeping the visual order and reporting changes', () => {
    const tight = createSparseOrder(
      [
        { id: 'a', order: 10 },
        { id: 'b', order: 11 },
        { id: 'c', order: 12 },
      ],
      { rowOrderGap: 10 },
    );
    const changed = tight.move(['c'], 'b');
    expect(tight.rows().map((r) => r.id)).toEqual(['a', 'c', 'b']);
    expect(changed.length).toBeGreaterThan(1);
    const orders = tight.rows().map((r) => r.order);
    expect([...orders].sort((x, y) => x - y)).toEqual(orders);
    const o = createSparseOrder(
      [
        { id: 'a', order: 1 },
        { id: 'b', order: 2 },
        { id: 'c', order: 3 },
      ],
      { rowOrderGap: 100 },
    );
    expect(o.rebalanceOrder().length).toBeGreaterThan(0);
    expect(o.rows().map((r) => r.id)).toEqual(['a', 'b', 'c']);
  });
  it('supports decimal order fields', () => {
    const o = createSparseOrder(
      [
        { id: 'a', order: 1 },
        { id: 'b', order: 2 },
      ],
      { integer: false },
    );
    expect(o.move(['b'], 'a')[0]!.order).toBeLessThan(1);
  });
});
