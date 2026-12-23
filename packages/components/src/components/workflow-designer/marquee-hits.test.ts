import { describe, expect, it } from 'vitest';
import { computeBox, isCovered } from './marquee-hits.js';

const item = { x: 10, y: 10, width: 20, height: 10 };

describe('marquee rectangle', () => {
  it('is the same whichever way it was drawn', () => {
    const box = { x: 5, y: 6, width: 10, height: 20 };
    expect(computeBox({ x: 5, y: 6 }, { x: 15, y: 26 })).toEqual(box);
    expect(computeBox({ x: 15, y: 26 }, { x: 5, y: 6 })).toEqual(box);
  });

  it('takes any overlap, or only what is inside with contain', () => {
    const half = { x: 0, y: 0, width: 15, height: 30 };
    const all = { x: 0, y: 0, width: 40, height: 30 };
    const beside = { x: 40, y: 0, width: 5, height: 5 };
    expect(isCovered(half, item, false)).toBe(true);
    expect(isCovered(half, item, true)).toBe(false);
    expect(isCovered(all, item, true)).toBe(true);
    expect(isCovered(beside, item, false)).toBe(false);
  });
});
