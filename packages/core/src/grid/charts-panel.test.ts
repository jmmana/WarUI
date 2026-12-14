import { describe, expect, it } from 'vitest';
import { GridChartsPanel } from './charts-panel.js';

const cfg = {
  position: 'right' as const,
  charts: [{ id: 'c', type: 'bar', valueField: 'v', categoryField: 'r' }],
};
const rows = [
  { r: 'N', v: 1, y: 1 },
  { r: 'S', v: 2, y: 2 },
  { r: 'N', v: 3, y: 2 },
];
describe('charts panel', () => {
  it('reflects filtered data and refreshes without rebuild', () => {
    const p = new GridChartsPanel(cfg);
    p.build(rows);
    expect(p.models[0]?.series[0]?.values).toEqual([4, 2]);
    p.refresh(rows, (r) => r.y === 2);
    expect(p.models[0]?.series[0]?.values).toEqual(
      [2, 3].sort((a, b) => b - a).reverse(),
    );
    expect(p.builds).toBe(1);
    expect(p.refreshes).toBe(1);
  });
  it('saves and restores config', () =>
    expect(
      GridChartsPanel.restore(new GridChartsPanel(cfg).saveState()).config,
    ).toEqual(cfg));
});
