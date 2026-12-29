// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import type { WarLineChart } from './war-line-chart.js';

// The layout is held in the browser only; this run loads lit's server build.
vi.mock('lit', async (original) => ({
  ...(await original<typeof import('lit')>()),
  isServer: false,
}));

const rows = [
  { category: 'a', value: 100000, share: 1 },
  { category: 'b', value: 200000, share: 2 },
  { category: 'c', value: 300000, share: 3 },
];
const two = [{ yField: 'value' }, { yField: 'share', axis: 'y2' }];

async function settle(chart: WarLineChart): Promise<void> {
  for (let i = 0; i < 4; i++) {
    await chart.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}

async function mount(props: Record<string, unknown>): Promise<WarLineChart> {
  const chart = document.createElement('war-line-chart');
  Object.assign(chart, {
    label: 'Sales',
    width: 600,
    data: rows,
    animation: false,
    ...props,
  });
  document.body.append(chart);
  await settle(chart);
  return chart;
}

const box = (chart: WarLineChart) => chart['plotBox'];
const rules = (chart: WarLineChart) =>
  [...chart.shadowRoot!.querySelectorAll('style')]
    .map((style) => style.textContent)
    .filter((text) => text.includes('transform:translate'))
    .join('');
/** How far a group is moved by the rules. */
const moved = (chart: WarLineChart, name: string): [number, number] => {
  const found = rules(chart).match(
    new RegExp(`\\.${name}\\{transform:translate\\(([-\\d.]+)px,([-\\d.]+)px`),
  );
  return found ? [Number(found[1]), Number(found[2])] : [0, 0];
};
const attribute = (chart: WarLineChart, name: string, key: 'x' | 'y') =>
  Number(chart.shadowRoot!.querySelector(`.${name} text`)!.getAttribute(key));
const labelX = (chart: WarLineChart, name: string) =>
  attribute(chart, name, 'x') + moved(chart, name)[0];

afterEach(() => document.body.replaceChildren());

describe('axis position and offset (LINE-A06-F16)', () => {
  it('leaves a chart without the options as it was', async () => {
    const plain = await mount({});
    const set = await mount({
      yAxis: { position: 'left' },
      xAxis: { position: 'bottom' },
    });
    expect(box(set)).toEqual(box(plain));
    expect(rules(set)).toBe('');
  });

  it('moves the value axis to the right with its labels outside', async () => {
    const plain = await mount({});
    const chart = await mount({ yAxis: { position: 'right' } });
    expect(box(chart).left).toBe(16);
    expect(box(chart).left + box(chart).width).toBe(600 - box(plain).left);
    expect(labelX(chart, 'axis-y')).toBe(
      box(chart).left + box(chart).width + 8,
    );
    expect(rules(chart)).toContain('.axis-y text{text-anchor:start}');
  });

  it('mirrors start and end with the direction, left and right never', async () => {
    const side = async (position: string, dir: string) =>
      box(await mount({ yAxis: { position }, style: `direction: ${dir}` }))
        .left === 16
        ? 'right'
        : 'left';
    expect(await side('start', 'ltr')).toBe('left');
    expect(await side('start', 'rtl')).toBe('right');
    expect(await side('end', 'ltr')).toBe('right');
    expect(await side('end', 'rtl')).toBe('left');
    expect(await side('left', 'rtl')).toBe('left');
  });

  it('puts the second axis on the left and swaps the room', async () => {
    const chart = await mount({
      series: two,
      yAxis: { position: 'right' },
      y2Axis: { position: 'left' },
    });
    expect(box(chart).left).toBeGreaterThanOrEqual(52);
    expect(labelX(chart, 'axis-y2')).toBe(box(chart).left - 6);
  });

  it('stacks two axes of one side', async () => {
    const chart = await mount({ series: two, y2Axis: { position: 'left' } });
    expect(box(chart).left).toBeGreaterThan(90);
    expect(labelX(chart, 'axis-y2')).toBeLessThan(labelX(chart, 'axis-y') - 40);
  });

  it('puts the category axis above the plot', async () => {
    const plain = await mount({});
    const chart = await mount({ xAxis: { position: 'top' } });
    expect(box(chart).height).toBe(box(plain).height);
    expect(box(chart).top).toBeGreaterThan(box(plain).top);
    const y = attribute(chart, 'axis-x', 'y') + moved(chart, 'axis-x')[1];
    expect(y).toBeLessThan(box(chart).top);
    expect(y).toBeGreaterThan(10);
  });

  it('keeps room for turned labels above the plot', async () => {
    const turned = { labels: { rotation: -45 } };
    const under = await mount({ xAxis: turned });
    const over = await mount({ xAxis: { ...turned, position: 'top' } });
    expect(box(over).top).toBeGreaterThan(box(under).top + 10);
    expect(rules(over)).toContain('.axis-x text{text-anchor:start}');
  });

  it('moves an axis outward by its offset', async () => {
    const plain = await mount({});
    const chart = await mount({
      yAxis: { offset: 20 },
      xAxis: { offset: 10 },
    });
    expect(box(chart).left).toBe(box(plain).left + 20);
    expect(box(chart).height).toBe(box(plain).height - 10);
    expect(moved(chart, 'axis-y')).toEqual([-20, 0]);
    expect(moved(chart, 'axis-x')).toEqual([0, 10]);
  });

  it('goes back to the plain drawing when the options go', async () => {
    const plain = await mount({});
    const chart = await mount({ yAxis: { position: 'right' } });
    chart.yAxis = {};
    await settle(chart);
    expect(box(chart)).toEqual(box(plain));
    expect(rules(chart)).toBe('');
  });

  it('draws the category axis before the value axes', async () => {
    const chart = await mount({ series: two });
    const groups = chart.shadowRoot!.querySelectorAll(
      'g.axis-x, g.axis-y, g.axis-y2',
    );
    expect(
      [...groups].map((group) => group.getAttribute('class')!.split(' ')[1]),
    ).toEqual(['axis-x', 'axis-y', 'axis-y2']);
  });
});

describe('a time axis down the side (LINE-A06-F16)', () => {
  const days = ['2024-01-01', '2024-01-03', '2024-02-20'].map((day, i) => ({
    category: day,
    value: i + 1,
  }));

  it('places the points by their instant and labels the ticks', async () => {
    const chart = await mount({
      data: days,
      xAxis: { type: 'time' },
      orientation: 'horizontal',
      markers: { visible: true },
    });
    const at = [...chart.shadowRoot!.querySelectorAll('.series circle')].map(
      (circle) => Number(circle.getAttribute('cy')),
    );
    expect(at[2]! - at[1]!).toBeGreaterThan((at[1]! - at[0]!) * 10);
    const svg = chart.shadowRoot!.querySelector('svg')!;
    const labels = [...svg.querySelectorAll('.axis text[text-anchor="end"]')];
    expect(labels.length).toBeGreaterThan(3);
  });
});
