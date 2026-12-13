import { expect, it } from 'vitest';
import { arrowTarget, tabTarget } from './wrap-navigation.js';

const g = { rows: 3, cols: 3 };
it('wraps Right at the row end only in row mode', () => {
  expect(arrowTarget(g, { row: 1, col: 2 }, 'right')).toBeNull();
  expect(
    arrowTarget(g, { row: 1, col: 2 }, 'right', { arrowWrapMode: 'row' }),
  ).toEqual({ row: 1, col: 0 });
  expect(
    arrowTarget(g, { row: 2, col: 1 }, 'down', { arrowWrapMode: 'column' }),
  ).toEqual({ row: 0, col: 1 });
});
it('skips hidden cells, honours RTL and a one-column grid', () => {
  const hidden = { ...g, isValid: (_r: number, c: number) => c !== 1 };
  expect(arrowTarget(hidden, { row: 0, col: 0 }, 'right')).toEqual({
    row: 0,
    col: 2,
  });
  expect(arrowTarget({ ...g, rtl: true }, { row: 0, col: 1 }, 'right')).toEqual(
    { row: 0, col: 0 },
  );
  expect(
    arrowTarget({ rows: 2, cols: 1 }, { row: 0, col: 0 }, 'right', {
      arrowWrapMode: 'row',
    }),
  ).toBeNull();
});
it('Tab goes to the next row, column-major, or leaves the grid', () => {
  expect(tabTarget(g, { row: 0, col: 2 }, false)).toEqual({ row: 1, col: 0 });
  expect(
    tabTarget(g, { row: 2, col: 0 }, false, {
      tabTraversalMode: 'column-major',
    }),
  ).toEqual({ row: 0, col: 1 });
  expect(tabTarget(g, { row: 2, col: 2 }, false)).toBe('exit');
  expect(
    tabTarget(g, { row: 0, col: 0 }, true, { tabTraversalMode: 'exit' }),
  ).toBe('exit');
});
