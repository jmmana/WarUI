import { describe, expect, it } from 'vitest';
import {
  gridRecordRowCount,
  validateGridRecordLayout,
} from './record-layout.js';

describe('record layout', () => {
  it('detects overlaps with spans', () => {
    const cells = [
      { field: 'a', row: 0, col: 0, colSpan: 2 },
      { field: 'b', row: 0, col: 1 },
      { field: 'c', row: 1, col: 0 },
    ];
    expect(validateGridRecordLayout(cells)).toEqual([
      'b overlaps a at row 0, column 1',
    ]);
    expect(gridRecordRowCount(cells)).toBe(2);
  });
});
