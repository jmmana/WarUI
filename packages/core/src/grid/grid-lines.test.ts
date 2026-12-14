import { describe, expect, it } from 'vitest';
import { gridLinesFor } from './grid-lines.js';

describe('grid lines', () => {
  it('each mode', () => {
    expect(gridLinesFor('both')).toEqual({
      rowBorders: true,
      columnBorders: true,
      headerSeparators: true,
      outer: true,
    });
    expect(gridLinesFor('horizontal')).toEqual({
      rowBorders: true,
      columnBorders: false,
      headerSeparators: false,
      outer: true,
    });
    expect(gridLinesFor('vertical', false)).toEqual({
      rowBorders: false,
      columnBorders: true,
      headerSeparators: true,
      outer: false,
    });
    expect(gridLinesFor('none')).toEqual({
      rowBorders: false,
      columnBorders: false,
      headerSeparators: false,
      outer: true,
    });
  });
});
