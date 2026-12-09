import { afterEach, describe, expect, it } from 'vitest';
import { cluster, correlation, fit, hull, scale } from './scatter-math.js';
import { WarScatterChart } from './war-scatter-chart.js';

const data = [
  { label: 'a', x: 1, y: 2 },
  { label: 'b', x: 2, y: 4 },
  { label: 'c', x: 3, y: 6 },
];

async function mount(props: Partial<WarScatterChart> = {}) {
  const element = new WarScatterChart();
  Object.assign(element, { data, noAnimation: true }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

afterEach(() => document.body.replaceChildren());

describe('scatter math', () => {
  it('scales both ways', () => {
    const log = scale('log', [1, 100], [0, 200]);
    expect(log.to(10)).toBe(100);
    expect(log.from(100)).toBeCloseTo(10);
  });
  it('fits a line and measures it', () => {
    const points = data.map((d): [number, number] => [d.x, d.y]);
    expect(correlation(points)).toBeCloseTo(1);
    expect(fit(points, 'linear')!.predict(4)).toBeCloseTo(8);
  });
  it('encloses and clusters', () => {
    expect(
      hull([
        [0, 0],
        [2, 0],
        [1, 1],
        [0, 2],
        [2, 2],
      ]),
    ).toHaveLength(4);
    const own = cluster(
      [
        [0, 0],
        [1, 0],
        [10, 10],
        [11, 10],
      ],
      2,
    );
    expect(own[0]).toBe(own[1]);
    expect(own[0]).not.toBe(own[2]);
  });
});

describe('war-scatter-chart', () => {
  it('names points and counts the skipped ones', async () => {
    const chart = await mount({ data: [...data, { label: 'z', x: 1 }] });
    expect(chart.getItems()).toHaveLength(3);
    expect(chart.skippedCount).toBe(1);
    expect(
      chart.shadowRoot!.querySelector('.mark')!.getAttribute('aria-label'),
    ).toBe('a: x 1, y 2');
  });

  it('selects a range and reports statistics of it', async () => {
    const chart = await mount({ selectionMode: 'multiple' });
    chart.selectRange([1, 2], [0, 10]);
    expect(chart.selected).toEqual(['a', 'b']);
    expect(chart.stats(chart.selected).meanY).toBe(3);
  });

  it('zooms, resets, moves and undoes', async () => {
    const chart = await mount();
    chart.zoom(2);
    expect(chart.view?.x).toBeDefined();
    chart.resetView();
    expect(chart.view).toBeUndefined();
    chart.movePoint('a', 5, 5);
    await chart.updateComplete;
    expect(chart.getItems().find((i) => i.key === 'a')!.value).toBe(5);
    chart.undo();
    await chart.updateComplete;
    expect(chart.getItems().find((i) => i.key === 'a')!.value).toBe(2);
  });

  it('exports the shown points', async () => {
    const chart = await mount();
    expect(chart.toCSV()).toContain('a,1,2');
  });
});
