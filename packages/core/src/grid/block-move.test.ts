import { describe, expect, it } from 'vitest';
import { planBlockMove } from './block-move.js';

const grid = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9],
];
const get = (r: number, c: number) => grid[r]?.[c];
const bounds = { rows: 3, columns: 3 };

describe('block move', () => {
  it('moves a block and clears what it left', () => {
    const plan = planBlockMove(
      { top: 0, left: 0, bottom: 0, right: 1 },
      { row: 2, column: 1 },
      get,
      bounds,
    );
    expect(
      plan.writes.find((w) => w.row === 2 && w.column === 1)?.newValue,
    ).toBe(1);
    expect(
      plan.writes.find((w) => w.row === 0 && w.column === 0)?.newValue,
    ).toBeNull();
    expect(
      plan.writes.find((w) => w.row === 2 && w.column === 2)?.newValue,
    ).toBe(2);
  });
  it('handles an overlapping move from a snapshot', () => {
    const plan = planBlockMove(
      { top: 0, left: 0, bottom: 0, right: 1 },
      { row: 0, column: 1 },
      get,
      bounds,
    );
    const after = new Map(
      plan.writes.map((w) => [`${w.row}:${w.column}`, w.newValue]),
    );
    expect(after.get('0:0')).toBeNull();
    expect(after.get('0:1')).toBe(1);
    expect(after.get('0:2')).toBe(2);
  });
  it('rejects out of bounds and no-op moves and rewrites values', () => {
    expect(
      planBlockMove(
        { top: 0, left: 0, bottom: 1, right: 1 },
        { row: 2, column: 2 },
        get,
        bounds,
      ).rejected,
    ).toBe('out-of-bounds');
    expect(
      planBlockMove(
        { top: 0, left: 0, bottom: 0, right: 0 },
        { row: 0, column: 0 },
        get,
        bounds,
      ).rejected,
    ).toBe('no-move');
    const plan = planBlockMove(
      { top: 0, left: 0, bottom: 0, right: 0 },
      { row: 1, column: 0 },
      get,
      bounds,
      { rewrite: (v, dr) => `${String(v)}+${dr}` },
    );
    expect(plan.writes.find((w) => w.row === 1)?.newValue).toBe('1+1');
  });
});
