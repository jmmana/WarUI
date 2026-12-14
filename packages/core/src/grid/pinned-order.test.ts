import { describe, expect, it } from 'vitest';
import {
  nextColumnInReadingOrder,
  orderColumnsForReading,
} from './pinned-order.js';

const cols = [
  { id: 'a' },
  { id: 'b', pin: 'right' as const },
  { id: 'c', pin: 'left' as const },
  { id: 'd' },
  { id: 'e', pin: 'left' as const },
];

describe('pinned order', () => {
  it('puts pinned-left first and pinned-right last, keeping order inside each group', () => {
    expect(orderColumnsForReading(cols).map((c) => c.id)).toEqual([
      'c',
      'e',
      'a',
      'd',
      'b',
    ]);
  });
  it('moves focus along the visual order and stops at the ends', () => {
    expect(nextColumnInReadingOrder(cols, 'e', 'next')).toEqual({
      id: 'a',
      ariaColIndex: 3,
    });
    expect(nextColumnInReadingOrder(cols, 'd', 'next')).toEqual({
      id: 'b',
      ariaColIndex: 5,
    });
    expect(nextColumnInReadingOrder(cols, 'b', 'next').id).toBe('b');
    expect(nextColumnInReadingOrder(cols, 'c', 'previous').id).toBe('c');
  });
});
