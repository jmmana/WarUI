import { describe, expect, it, vi } from 'vitest';
import {
  MultiSelectTypeBuffer,
  multiSelectRange,
  multiSelectTime,
  multiSelectTypeAhead,
} from './ms-scroll.js';

describe('ms-scroll', () => {
  it('range is inclusive, ordered and clamped', () => {
    expect(multiSelectRange(3, 1, 10)).toEqual([1, 2, 3]);
    expect(multiSelectRange(8, 20, 10)).toEqual([8, 9]);
    expect(multiSelectRange(0, 1, 0)).toEqual([]);
  });
  it('type-ahead cycles and wraps', () => {
    const l = ['Apple', 'Avocado', 'Banana'];
    expect(multiSelectTypeAhead(l, 'a', -1)).toBe(0);
    expect(multiSelectTypeAhead(l, 'a', 0)).toBe(1);
    expect(multiSelectTypeAhead(l, 'a', 1)).toBe(0);
    expect(multiSelectTypeAhead(l, 'av', 0)).toBe(1);
    expect(multiSelectTypeAhead(l, 'z', 0)).toBe(-1);
  });
  it('buffer resets after silence', () => {
    let t = 0;
    const b = new MultiSelectTypeBuffer(500, () => t);
    expect(b.push('a')).toBe('a');
    t = 100;
    expect(b.push('v')).toBe('av');
    t = 1000;
    expect(b.push('b')).toBe('b');
  });
  it('timing reports only when asked', () => {
    const report = vi.fn();
    let t = 0;
    expect(
      multiSelectTime(
        'x',
        5,
        report,
        () => 7,
        () => (t += 10),
      ),
    ).toBe(7);
    expect(report).toHaveBeenCalledWith({ op: 'x', ms: 10, size: 5 });
    expect(multiSelectTime('x', 5, undefined, () => 1)).toBe(1);
  });
});
