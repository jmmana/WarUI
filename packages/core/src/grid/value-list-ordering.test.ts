import { describe, expect, it } from 'vitest';
import { orderGridFilterValues } from './value-list-ordering.js';

describe('value list ordering', () => {
  it('natural order is numeric aware with blanks last', () => {
    expect(orderGridFilterValues(['10', '2', '', '1'], 'natural')).toEqual([
      '1',
      '2',
      '10',
      '',
    ]);
  });
  it('frequency and custom', () => {
    expect(
      orderGridFilterValues(['a', 'b', 'b', 'c', 'c', 'c'], 'frequency'),
    ).toEqual(['c', 'b', 'a']);
    expect(
      orderGridFilterValues(['a', 'b'], 'custom', (x, y) => y.localeCompare(x)),
    ).toEqual(['b', 'a']);
  });
});
