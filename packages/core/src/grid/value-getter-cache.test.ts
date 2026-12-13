import { describe, expect, it } from 'vitest';
import { createGridValueCache } from './value-getter-cache.js';

describe('createGridValueCache', () => {
  it('computes once until expiry', () => {
    const c = createGridValueCache('rowChange');
    const getter = () => 42;
    expect(c.get('1', 'a', getter)).toBe(42);
    c.get('1', 'a', getter);
    expect(c.computed).toBe(1);
    c.onRowChange('1');
    c.get('1', 'a', getter);
    expect(c.computed).toBe(2);
  });
  it('rowChange keeps other rows, anyChange clears all, manual keeps all', () => {
    const fill = (mode: 'rowChange' | 'anyChange' | 'manual') => {
      const c = createGridValueCache(mode);
      c.get('1', 'a', () => 1);
      c.get('2', 'a', () => 2);
      c.onRowChange('1');
      c.get('1', 'a', () => 1);
      c.get('2', 'a', () => 2);
      return c.computed;
    };
    expect(fill('rowChange')).toBe(3);
    expect(fill('anyChange')).toBe(4);
    expect(fill('manual')).toBe(2);
  });
  it('clears selected rows manually', () => {
    const c = createGridValueCache('manual');
    c.get('1', 'a', () => 1);
    c.get('2', 'a', () => 2);
    c.clearValueCache(['1']);
    c.get('1', 'a', () => 1);
    c.get('2', 'a', () => 2);
    expect(c.computed).toBe(3);
  });
});
