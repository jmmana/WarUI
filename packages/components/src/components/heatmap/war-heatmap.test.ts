import { afterEach, describe, expect, it } from 'vitest';
import { binGrid, cluster, pivotGrid, timeGrid } from './heatmap-data.js';
import { WarHeatmap } from './war-heatmap.js';

async function mount(props: Partial<WarHeatmap> = {}) {
  const element = new WarHeatmap();
  Object.assign(
    element,
    {
      data: [
        [1, 2],
        [null, 8],
      ],
      rows: ['a', 'b'],
      columns: ['x', 'y'],
      noAnimation: true,
    },
    props,
  );
  document.body.append(element);
  await element.updateComplete;
  return element;
}

afterEach(() => document.body.replaceChildren());

describe('war-heatmap', () => {
  it('never counts a missing cell as zero', async () => {
    const element = await mount();
    expect(element.getDomain()).toEqual([1, 8]);
    expect(element.getSummary()).toContain('1 cells without data');
  });
  it('pivots, combines, bins, buckets and clusters', () => {
    const rows = [
      { x: 'a', y: 'r', value: 2 },
      { x: 'a', y: 'r', value: 4 },
    ];
    const options = { x: 'x', y: 'y', value: 'value', second: '' };
    expect(pivotGrid(rows, { ...options, combine: 'mean' }).values).toEqual([
      [3],
    ]);
    const points = [0, 1, 2, 10].map((n) => ({ x: n, y: n }));
    expect(
      binGrid(points, 'x', 'y', 2, 1)
        .values.flat()
        .reduce((a, b) => a! + b!, 0),
    ).toBe(4);
    const time = timeGrid([{ time: '2024-01-01T23:30:00Z' }], {
      field: 'time',
      value: '',
      bucket: 'weekday-hour',
      zone: 'Europe/Madrid',
      weekStart: 1,
      locale: 'en',
      combine: 'sum',
    });
    // Monday 23:30 UTC is Tuesday 00:30 in Madrid.
    expect(time.values[1]![0]).toBe(1);
    expect(cluster([[0], [10], [1]], 'average', 'euclidean').order).toEqual([
      0, 2, 1,
    ]);
  });
  it('selects rectangles, lines and keeps updates', async () => {
    const element = await mount({ selectionMode: 'multiple' });
    element.selectRange('a · x', 'b · y');
    expect(element.selected).toHaveLength(4);
    element.selectLine('row', 'a');
    expect(element.selected).toEqual(['a · x', 'a · y']);
    element.updateCells([{ row: 'b', column: 'x', value: 5 }]);
    await element.updateComplete;
    expect(element.getGrid().values[1]).toEqual([5, 8]);
  });
});
