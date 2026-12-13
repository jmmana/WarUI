import { describe, expect, it } from 'vitest';
import {
  gridCellParts,
  gridExportParts,
  gridPartNames,
  gridRowParts,
} from './css-parts.js';

describe('css parts', () => {
  it('documents ten parts', () => expect(gridPartNames).toHaveLength(10));
  it('state parts toggle', () => {
    expect(gridCellParts({})).toBe('cell');
    expect(gridCellParts({ focused: true, pinned: 'left' })).toBe(
      'cell cell-focused pinned-left',
    );
    expect(gridRowParts(true)).toBe('row row-selected');
  });
  it('exportparts forwards', () =>
    expect(gridExportParts('g').split(', ')).toHaveLength(10));
});
