import { describe, expect, it } from 'vitest';
import {
  layoutSpaced,
  outlineBox,
  scrollTopForRow,
  visibleSpacedRange,
} from './row-spacing.js';

const rows = Array.from({ length: 5 }, (_, i) => ({ i }));
describe('GRID-A19-F34 row spacing', () => {
  it('applies per-row spacing and includes it in scroll height and scroll-to-row', () => {
    const l = layoutSpaced(rows, 30, (_, i) => ({
      top: i === 0 ? 0 : 8,
      bottom: 4,
    }));
    expect(l.offsets).toEqual([0, 34, 76, 118, 160]);
    expect(l.scrollHeight).toBe(202);
    expect(scrollTopForRow(l, 3)).toBe(118);
    expect(l.rowTops[1]).toBe(42);
  });
  it('wraps the focus outline around the row, not the gap', () => {
    const l = layoutSpaced(rows, 30, () => ({ top: 8, bottom: 8 }));
    expect(outlineBox(l, 1)).toEqual({ top: 54, height: 30 });
    expect(outlineBox(l, 1).height).toBe(30);
  });
  it('virtualizes with spacing and caps very large values', () => {
    const l = layoutSpaced(rows, 30, () => ({ top: 0, bottom: 10 }));
    expect(visibleSpacedRange(l, 80, 60)).toEqual({ first: 2, last: 3 });
    expect(
      layoutSpaced(rows, 10, () => ({ top: 99999, bottom: 0 })).offsets[1],
    ).toBe(210);
  });
});
