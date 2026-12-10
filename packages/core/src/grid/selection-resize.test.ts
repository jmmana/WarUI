import { describe, expect, it } from 'vitest';
import {
  resizeSelectionRange,
  selectionHandlePositions,
} from './selection-resize.js';

const bounds = { rows: 10, columns: 5 };
const range = { top: 2, left: 1, bottom: 4, right: 3 };

describe('selection resize', () => {
  it('moves one edge for an edge handle and two for a corner', () => {
    expect(
      resizeSelectionRange(range, 's', { row: 7, column: 0 }, bounds),
    ).toEqual({ ...range, bottom: 7 });
    expect(
      resizeSelectionRange(range, 'se', { row: 6, column: 4 }, bounds),
    ).toEqual({ top: 2, left: 1, bottom: 6, right: 4 });
  });
  it('flips across the opposite edge and clamps', () => {
    expect(
      resizeSelectionRange(range, 'n', { row: 8, column: 0 }, bounds),
    ).toEqual({ top: 4, left: 1, bottom: 8, right: 3 });
    expect(
      resizeSelectionRange(range, 'e', { row: 0, column: 99 }, bounds).right,
    ).toBe(4);
    expect(
      resizeSelectionRange(range, 'w', { row: 0, column: -4 }, bounds).left,
    ).toBe(0);
  });
  it('lists the handle anchors', () => {
    const h = selectionHandlePositions(range);
    expect(h.nw).toEqual({ row: 2, column: 1 });
    expect(h.e).toEqual({ row: 3, column: 3 });
  });
});
