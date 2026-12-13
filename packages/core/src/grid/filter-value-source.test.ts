import { describe, expect, it } from 'vitest';
import { getGridFilterValue } from './filter-value-source.js';

describe('filter value source', () => {
  const row = { price: 12.5, customerName: 'Ada' };
  it('chooses raw, display and related', () => {
    expect(getGridFilterValue(row, 'price', 'raw')).toBe(12.5);
    expect(
      getGridFilterValue(row, 'price', 'display', {
        format: (v) => `$${String(v)}`,
      }),
    ).toBe('$12.5');
    expect(
      getGridFilterValue(row, 'price', 'related', {
        relatedField: 'customerName',
      }),
    ).toBe('Ada');
  });
  it('accessor wins', () => {
    expect(
      getGridFilterValue(row, 'price', 'raw', {
        accessor: (r) => r.customerName,
      }),
    ).toBe('Ada');
  });
});
