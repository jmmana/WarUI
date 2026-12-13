import { describe, expect, it } from 'vitest';
import {
  GRID_MEASURED_SCROLL_LIMITS,
  GridScrollScaler,
} from './scroll-scaling.js';

describe('scroll scaling', () => {
  it('caps physical height and reaches the last row', () => {
    const s = new GridScrollScaler(1_000_000_000, 10_000_000, 600);
    expect(s.physicalHeight).toBe(10_000_000);
    expect(s.toLogical(s.physicalHeight - 600)).toBe(1_000_000_000 - 600);
    expect(s.scale).toBeGreaterThan(1);
  });
  it('wheel moves one row in logical space', () => {
    const s = new GridScrollScaler(1_000_000_000, 10_000_000, 600);
    expect(s.applyWheel(5000, 30)).toBe(5030);
  });
  it('no scaling below the cap and dated limits', () => {
    expect(new GridScrollScaler(5000, 10000).scale).toBe(1);
    expect(
      GRID_MEASURED_SCROLL_LIMITS.every((l) => /^\d{4}-/.test(l.testedOn)),
    ).toBe(true);
  });
});
