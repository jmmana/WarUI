import { describe, expect, it } from 'vitest';
import { gridScrollToCell } from './scroll-to-cell.js';

const base = {
  rowTop: 3000,
  rowHeight: 30,
  col: { id: 'c', left: 900, width: 100 },
  scrollTop: 0,
  scrollLeft: 0,
  viewportHeight: 400,
  centerWidth: 500,
};
describe('scroll to cell', () => {
  it('applies both axes at once and returns the rect', () => {
    const r = gridScrollToCell(base);
    expect(r.scrollTop).toBe(3030 - 400);
    expect(r.scrollLeft).toBe(500);
    expect(r.rect.width).toBe(100);
  });
  it('never obscures the cell behind header or pinned rows', () => {
    const r = gridScrollToCell({
      ...base,
      headerHeight: 40,
      pinnedTop: 30,
      scrollTop: 5000,
    });
    expect(r.rect.top).toBeGreaterThanOrEqual(70);
  });
  it('focus callback fires only when requested', () => {
    let n = 0;
    gridScrollToCell({ ...base, onCellFocused: () => n++ });
    gridScrollToCell({ ...base, focus: true, onCellFocused: () => n++ });
    expect(n).toBe(1);
  });
});
