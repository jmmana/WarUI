import { describe, expect, it } from 'vitest';
import {
  gridDetectTransformScale,
  gridPopupPosition,
  gridToLayoutPx,
} from './transform-scale.js';

describe('transform scale', () => {
  it('detects and overrides', () => {
    expect(
      gridDetectTransformScale(
        { width: 500, height: 300 },
        { width: 1000, height: 600 },
      ),
    ).toBe(0.5);
    expect(
      gridDetectTransformScale(
        { width: 500, height: 300 },
        { width: 1000, height: 600 },
        2,
      ),
    ).toBe(2);
    expect(
      gridDetectTransformScale(
        { width: 10, height: 10 },
        { width: 1000, height: 600 },
      ),
    ).toBe(0.25);
  });
  it('pointer deltas and popups', () => {
    expect(gridToLayoutPx(50, 0.5)).toBe(100);
    expect(
      gridPopupPosition({ x: 300, y: 200 }, { x: 100, y: 100 }, 0.5),
    ).toEqual({ x: 400, y: 200 });
  });
});
