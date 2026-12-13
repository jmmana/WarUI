import { describe, expect, it } from 'vitest';
import {
  gridPageOffsetForRow,
  gridWindowRowRange,
} from './window-virtualization.js';

const base = {
  windowHeight: 800,
  gridTop: 500,
  rowHeight: 40,
  rowCount: 100000,
};
describe('window virtualization', () => {
  it('renders only the rows near the viewport', () => {
    const r = gridWindowRowRange({ ...base, pageScroll: 4500 });
    expect(r.last - r.first).toBeLessThan(30);
    expect(r.first).toBeGreaterThan(90);
  });
  it('recomputes when preceding content changes height', () => {
    const a = gridWindowRowRange({ ...base, pageScroll: 4500 });
    const b = gridWindowRowRange({ ...base, gridTop: 1500, pageScroll: 4500 });
    expect(b.first).toBeLessThan(a.first);
  });
  it('jumps via the page offset', () => {
    expect(gridPageOffsetForRow(250, 40, 500, 56)).toBe(10444);
  });
  it('is empty above the grid', () => {
    expect(
      gridWindowRowRange({ ...base, pageScroll: 0, windowHeight: 400 }).last,
    ).toBeLessThan(5);
  });
});
