import { describe, expect, it } from 'vitest';
import { gridApplyScrollMode, gridSnapOffset } from './axis-snapping.js';

describe('axis snapping', () => {
  it('lands on the nearest boundary', () => {
    expect(gridSnapOffset(130, [0, 100, 220], 500)).toBe(100);
    expect(gridSnapOffset(190, [0, 100, 220], 500)).toBe(220);
  });
  it('the end stays reachable', () => {
    expect(gridSnapOffset(999, [0, 100, 220], 260)).toBe(260);
  });
  it('free axis keeps pixels', () => {
    expect(
      gridApplyScrollMode(
        { x: 130, y: 137 },
        { scrollSnapX: 'snap', scrollSnapY: 'free' },
        [0, 100, 220],
        [0, 30],
        { x: 500, y: 900 },
      ),
    ).toEqual({ x: 100, y: 137 });
  });
});
