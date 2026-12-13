import { describe, expect, it } from 'vitest';
import { GridPinnedRows } from './pinned-rows.js';

describe('pinned rows', () => {
  it('computes body height and counts', () => {
    const p = new GridPinnedRows<string>();
    p.setPinnedRows('top', ['t']);
    p.setPinnedRows('bottom', ['b1', 'b2']);
    expect(p.bodyHeight(400, 40)).toBe(400 - 40 - 90);
    expect(p.bodyRowCount(100)).toBe(100);
    expect(p.ariaRowCount(100)).toBe(104);
  });
  it('rerenders only pinned panes and builds corners', () => {
    const p = new GridPinnedRows<string>();
    p.setPinnedRows('top', ['t']);
    expect(p.paneRenders).toEqual({ top: 1, bottom: 0, body: 0 });
    expect(p.cornerCells(['l', 'r'])).toHaveLength(2);
  });
});
