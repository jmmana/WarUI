import { describe, expect, it } from 'vitest';
import { filterGridByCells } from './filter-from-cells.js';

describe('filter from cells', () => {
  const cells = [
    { column: 'city', value: 'Madrid' },
    { column: 'city', value: 'Paris' },
    { column: 'city', value: 'Madrid' },
    { column: 'tier', value: 'A' },
  ];
  it('groups values per column without duplicates', () => {
    expect(filterGridByCells(cells)).toEqual({
      city: ['Madrid', 'Paris'],
      tier: ['A'],
    });
  });
  it('add mode extends the existing filter', () => {
    expect(
      filterGridByCells([{ column: 'city', value: 'Rome' }], 'add', {
        city: ['Madrid'],
      }),
    ).toEqual({ city: ['Madrid', 'Rome'] });
  });
});
