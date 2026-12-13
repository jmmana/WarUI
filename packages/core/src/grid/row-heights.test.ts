import { describe, expect, it } from 'vitest';
import { GridRowHeights } from './row-heights.js';

describe('row heights', () => {
  const f = (i: number) => 20 + (i % 3) * 10;
  it('total equals sum and offsets invert', () => {
    const r = new GridRowHeights(100, f);
    let s = 0;
    for (let i = 0; i < 100; i++) s += f(i);
    expect(r.totalHeight).toBe(s);
    for (const i of [0, 7, 50, 99])
      expect(r.getRowAtOffset(r.getRowOffset(i))).toBe(i);
  });
  it('is lazy and resets only from index', () => {
    const r = new GridRowHeights(1000, f);
    r.getRowOffset(10);
    expect(r.calls).toBe(10);
    r.getRowOffset(10);
    expect(r.calls).toBe(10);
    r.resetRowHeights(5);
    r.getRowOffset(10);
    expect(r.calls).toBe(15);
  });
});
