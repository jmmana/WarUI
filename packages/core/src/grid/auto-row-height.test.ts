import { describe, expect, it } from 'vitest';
import { GridMeasuredHeights } from './auto-row-height.js';

describe('measured heights', () => {
  it('clamps and reports clipped rows', () => {
    const m = new GridMeasuredHeights({
      estimatedRowHeight: 30,
      minRowHeight: 24,
      maxRowHeight: 100,
    });
    const r = m.measure([
      { id: 'a', contentHeight: 10 },
      { id: 'b', contentHeight: 500 },
    ]);
    expect(m.heightOf('a')).toBe(24);
    expect(m.heightOf('b')).toBe(100);
    expect(r.clipped).toEqual(['b']);
  });
  it('corrects scroll for rows above viewport and caches', () => {
    const m = new GridMeasuredHeights({ estimatedRowHeight: 30 });
    expect(
      m.measure([{ id: 'a', contentHeight: 50, aboveViewport: true }])
        .scrollDelta,
    ).toBe(20);
    expect(m.heightOf('a')).toBe(50);
    m.invalidateRowHeight('a');
    expect(m.heightOf('a')).toBe(30);
  });
});
