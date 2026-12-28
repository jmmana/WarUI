import { describe, expect, it } from 'vitest';
import { computeOnGrid, computeSimplified, getMiddles } from './route.js';

const start = { x: 0, y: 0 };
const end = { x: 100, y: 0 };

describe('route', () => {
  it('drops the points on a straight line', () => {
    expect(computeSimplified(start, [{ x: 30, y: 1 }], end)).toEqual([]);
    const bend = [{ x: 60, y: 40 }];
    expect(computeSimplified(start, bend, end)).toEqual(bend);
  });

  it('puts a point on the grid', () => {
    expect(computeOnGrid({ x: 29, y: 31 }, 20)).toEqual({ x: 20, y: 40 });
    expect(computeOnGrid({ x: 2.4, y: 2.6 }, undefined)).toEqual({
      x: 2,
      y: 3,
    });
  });

  it('finds the middle of each stretch', () => {
    expect(getMiddles(start, [{ x: 50, y: 50 }], end)).toEqual([
      { x: 25, y: 25 },
      { x: 75, y: 25 },
    ]);
  });
});
