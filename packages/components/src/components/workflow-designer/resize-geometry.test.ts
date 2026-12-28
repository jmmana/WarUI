import { describe, expect, it } from 'vitest';
import { computeResized, getOutside } from './resize-geometry.js';

const start = { x: 100, y: 100, width: 200, height: 100 };
const keys = { isAspectKept: false, isFromCenter: false, isFree: false };

describe('computeResized', () => {
  it('stays within the limits and never flips', () => {
    const options = { maxSize: { width: 300, height: 200 } };
    const big = computeResized(start, 'se', { x: 900, y: 900 }, options, keys);
    expect([big.width, big.height]).toEqual([300, 200]);
    const small = computeResized(start, 'w', { x: 900, y: 0 }, {}, keys);
    expect([small.width, small.x]).toEqual([96, 204]);
  });

  it('keeps the proportions and grows from the middle', () => {
    const aspect = { ...keys, isAspectKept: true };
    const kept = computeResized(start, 'se', { x: 100, y: 0 }, {}, aspect);
    expect([kept.width, kept.height]).toEqual([300, 150]);
    const middle = { ...keys, isFromCenter: true };
    const grown = computeResized(start, 'e', { x: 20, y: 0 }, {}, middle);
    expect([grown.x, grown.width]).toEqual([80, 240]);
  });

  it('puts the moving side on the grid unless bypassed', () => {
    const options = { snapToGrid: true, gridSize: 50 };
    const on = computeResized(start, 'e', { x: 33, y: 0 }, options, keys);
    expect(on.width).toBe(250);
    const free = { ...keys, isFree: true };
    const off = computeResized(start, 'e', { x: 33, y: 0 }, options, free);
    expect(off.width).toBe(233);
  });
});

describe('getOutside', () => {
  it('flags contents that left their resized container', () => {
    const steps = [
      { id: 'box', size: {} },
      { id: 'in', parent: 'box' },
      { id: 'out', parent: 'box' },
    ];
    const rects = new Map([
      ['box', start],
      ['in', { x: 110, y: 110, width: 50, height: 50 }],
      ['out', { x: 500, y: 110, width: 50, height: 50 }],
    ]);
    expect(getOutside(steps, rects)).toEqual(['out']);
  });
});
