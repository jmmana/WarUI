import { describe, expect, it } from 'vitest';
import { GridChartEditor, gridCompatibleColumns } from './chart-edit-panels.js';
import type { GridChartModel } from './chart-adapter-interface.js';

const base: GridChartModel = {
  version: 1,
  type: 'bar',
  categories: ['a'],
  series: [{ name: 's', values: [1] }],
  axisTitles: {},
};
describe('chart edit panels', () => {
  it('data panel offers compatible columns', () =>
    expect(
      gridCompatibleColumns('pie', [
        { field: 'n', kind: 'text' },
        { field: 'v', kind: 'number' },
      ]),
    ).toEqual(['v']));
  it('changes update model and undo resets last', () => {
    const e = new GridChartEditor(base);
    e.setType('line');
    e.setAxisTitle('y', 'USD');
    expect(e.current).toMatchObject({ type: 'line', axisTitles: { y: 'USD' } });
    expect(e.changes).toHaveLength(2);
    e.undo();
    expect(e.current.axisTitles).toEqual({});
    expect(e.current.type).toBe('line');
  });
});
