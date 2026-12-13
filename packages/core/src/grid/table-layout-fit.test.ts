import { describe, expect, it } from 'vitest';
import { gridFitLayout } from './table-layout-fit.js';

const cols = [
  { width: 100 },
  { width: 150 },
  { width: 50, hidden: true },
  { width: 80 },
];
describe('fit layout', () => {
  it('fitTable = sum + borders', () =>
    expect(gridFitLayout(cols, 'fitTable', 1000).gridWidth).toBe(332));
  it('stretchLast grows only last visible', () => {
    const r = gridFitLayout(cols, 'stretchLast', 600);
    expect(r.widths).toEqual([100, 150, 348]);
  });
  it('recomputes on column change', () =>
    expect(
      gridFitLayout([...cols, { width: 20 }], 'fitTable', 1000).gridWidth,
    ).toBe(352));
});
