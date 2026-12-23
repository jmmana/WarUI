import { afterEach, describe, expect, it } from 'vitest';
import './war-line-chart.js';
import './full.js';
import type { WarLineChart } from './war-line-chart.js';

const data = [1, 4, 2].map((a, i) => ({
  category: `c${i}`,
  a,
  b: 3,
  low: a - 1,
  high: a + 1,
}));

async function mount(series: Record<string, unknown>[]) {
  const chart = document.createElement('war-line-chart');
  const toggles: unknown[] = [];
  chart.addEventListener('war-legend-toggle', (e) =>
    toggles.push((e as CustomEvent<unknown>).detail),
  );
  Object.assign(chart, {
    label: 'Sales',
    width: 420,
    animation: false,
    data,
    series,
  });
  document.body.append(chart);
  await chart.updateComplete;
  return { chart, toggles };
}
const all = (chart: WarLineChart, selector: string) => [
  ...chart.shadowRoot!.querySelectorAll(selector),
];
const two = [
  { id: 'a', yField: 'a' },
  { id: 'b', yField: 'b' },
];

describe('fills in the legend', () => {
  afterEach(() => document.body.replaceChildren());

  it.each([
    ['a gradient', { area: { gradient: true } }, 'linearGradient'],
    ['a pattern', { area: { pattern: 'dots' } }, 'pattern'],
  ])('LINE-A04-F18 shows %s in the swatch', async (_, fill, tag) => {
    const { chart } = await mount([{ id: 'a', yField: 'a', ...fill }]);
    const swatch = all(chart, '.legend svg.swatch')[0]!;
    expect(swatch.querySelector(tag)).not.toBeNull();
    const rect = swatch.querySelector('rect.fill')!;
    const id = swatch.querySelector(tag)!.getAttribute('id');
    expect(rect.getAttribute('fill')).toBe(`url(#${id})`);
    const ids = all(chart, '[id]').map((e) => e.getAttribute('id'));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('LINE-A04-F18 shows the colors of a flat area and of a band', async () => {
    const { chart } = await mount([
      { id: 'a', yField: 'a', area: { color: 'var(--war-color-success)' } },
      { id: 'b', yField: 'b', band: { low: 'low', high: 'high' } },
    ]);
    const fills = all(chart, '.legend rect.fill');
    expect(fills).toHaveLength(2);
    expect(fills[0]!.getAttribute('fill')).toContain(
      'var(--war-color-success)',
    );
  });

  it('LINE-A04-F18 setSeriesVisibility does what a click does', async () => {
    const { chart, toggles } = await mount(two);
    all(chart, '.legend-item')[0]!.dispatchEvent(new MouseEvent('click'));
    await chart.updateComplete;
    expect(chart.isSeriesVisible('a')).toBe(false);
    chart.setSeriesVisibility('a', true);
    chart.setSeriesVisibility('a', true);
    await chart.updateComplete;
    expect(chart.isSeriesVisible('a')).toBe(true);
    expect(toggles).toEqual([
      { seriesId: 'a', visible: false },
      { seriesId: 'a', visible: true },
    ]);
  });

  it('LINE-A04-F18 fills down to the baseline when the target is hidden', async () => {
    const { chart } = await mount([
      { id: 'a', yField: 'a', area: { between: 'b' } },
      { id: 'b', yField: 'b' },
    ]);
    const read = () => all(chart, 'path.area')[0]!.getAttribute('d')!;
    const between = read();
    chart.setSeriesVisibility('b', false);
    await chart.updateComplete;
    const alone = await mount([{ id: 'a', yField: 'a', area: true }]);
    expect(read()).not.toBe(between);
    expect(read().match(/L/g)!.length).toBe(
      alone.chart
        .shadowRoot!.querySelector('path.area')!
        .getAttribute('d')!
        .match(/L/g)!.length,
    );
  });
});
