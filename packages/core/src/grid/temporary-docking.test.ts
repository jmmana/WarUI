import { describe, expect, it } from 'vitest';
import {
  gridDockedIntersection,
  gridDockedOffset,
} from './temporary-docking.js';

describe('temporary docking', () => {
  it('does not dock before the boundary', () => {
    expect(gridDockedOffset(500, 100, 40)).toBe(500);
  });
  it('docks after crossing and restores on reverse', () => {
    expect(gridDockedOffset(500, 600, 40)).toBe(640);
    expect(gridDockedOffset(500, 100, 40)).toBe(500);
  });
  it('intersection stays one interactive cell', () => {
    const c = gridDockedIntersection(
      500,
      300,
      { x: 700, y: 400 },
      { dockColumn: true, dockRow: true },
      { x: 40, y: 30 },
    );
    expect(c).toEqual({ x: 740, y: 430, interactive: true });
  });
});
