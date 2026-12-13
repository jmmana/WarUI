import { describe, expect, it } from 'vitest';
import { gridHoverClasses, gridHoverFromFocus } from './hover-highlight.js';

describe('hover highlight', () => {
  const hover = { row: 1, column: 2 };
  it('only enabled types', () => {
    expect(
      gridHoverClasses(hover, { row: 1, column: 0 }, { row: true }),
    ).toEqual(['hover-row']);
    expect(
      gridHoverClasses(hover, { row: 0, column: 2 }, { row: true }),
    ).toEqual([]);
    expect(
      gridHoverClasses(
        hover,
        { row: 1, column: 2 },
        { cell: true, column: true },
      ),
    ).toEqual(['hover-column', 'hover-cell']);
  });
  it('never hides selection', () =>
    expect(
      gridHoverClasses(
        hover,
        { row: 1, column: 0 },
        { row: true },
        { selected: true, error: true },
      ),
    ).toEqual(['hover-row', 'selected', 'error']));
  it('follows keyboard focus', () => {
    expect(gridHoverFromFocus({ row: 3, column: 1 }, true, undefined)).toEqual({
      row: 3,
      column: 1,
    });
    expect(
      gridHoverFromFocus({ row: 3, column: 1 }, false, undefined),
    ).toBeUndefined();
  });
});
