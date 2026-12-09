import { describe, expect, it } from 'vitest';
import { orderPinnedColumns, resolvePinSide } from './rtl-pinning.js';

describe('rtl pinning', () => {
  it('flips start and end with the direction', () => {
    expect(resolvePinSide('start', 'ltr')).toBe('left');
    expect(resolvePinSide('start', 'rtl')).toBe('right');
    expect(resolvePinSide('end', 'rtl')).toBe('left');
    expect(resolvePinSide('left', 'rtl')).toBe('left');
    expect(resolvePinSide(false, 'rtl')).toBeUndefined();
  });
  it('orders columns and keeps relative order', () => {
    const cols = [
      { id: 'a' },
      { id: 'b', pin: 'start' as const },
      { id: 'c', pin: 'end' as const },
      { id: 'd' },
    ];
    expect(orderPinnedColumns(cols, 'ltr').map((c) => c.id)).toEqual([
      'b',
      'a',
      'd',
      'c',
    ]);
    expect(orderPinnedColumns(cols, 'rtl').map((c) => c.id)).toEqual([
      'c',
      'a',
      'd',
      'b',
    ]);
  });
});
