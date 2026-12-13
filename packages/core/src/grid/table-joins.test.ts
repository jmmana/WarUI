import { describe, expect, it } from 'vitest';
import { joinGridTables } from './table-joins.js';

describe('table joins', () => {
  const orders = [
    { id: 1, cust: 'a' },
    { id: 2, cust: 'z' },
  ];
  const custs = [
    { cust: 'a', name: 'Ada' },
    { cust: 'b', name: 'Bob' },
  ];
  it('inner keeps matches only', () => {
    expect(
      joinGridTables(orders, custs, { left: 'cust', right: 'cust' }),
    ).toEqual([{ id: 1, cust: 'a', name: 'Ada' }]);
  });
  it('left and outer keep unmatched rows', () => {
    expect(
      joinGridTables(orders, custs, { left: 'cust', right: 'cust' }, 'left'),
    ).toHaveLength(2);
    expect(
      joinGridTables(orders, custs, { left: 'cust', right: 'cust' }, 'outer'),
    ).toHaveLength(3);
  });
});
