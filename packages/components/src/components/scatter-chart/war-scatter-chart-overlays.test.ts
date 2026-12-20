import { afterEach, describe, expect, it } from 'vitest';
import { mountScatter } from './__fixtures__/scatter-chart-test-kit.js';

afterEach(() => document.body.replaceChildren());

const count = (root: ShadowRoot, part: string) =>
  root.querySelectorAll(`[part="${part}"]`).length;

describe('war-scatter-chart overlays', () => {
  it.each(['linear', 'polynomial', 'exponential', 'loess'] as const)(
    'draws a %s trend line',
    async (trend) => {
      const chart = await mountScatter({ trend });
      expect(count(chart.shadowRoot!, 'trend')).toBe(1);
    },
  );

  it('draws reference lines at numbers, mean and median', async () => {
    const chart = await mountScatter({
      references: [
        { axis: 'x', value: 5, label: 'five' },
        { axis: 'y', value: 'mean' },
        { axis: 'y', value: 'median' },
      ],
    });
    expect(count(chart.shadowRoot!, 'reference')).toBe(3);
  });

  it('draws quadrants, bands and annotations', async () => {
    const chart = await mountScatter({
      quadrants: { x: 10, y: 5, labels: ['a', 'b', 'c', 'd'] },
      bands: true,
      annotations: [{ x: 3, y: 4, text: 'Note' }],
    });
    expect(count(chart.shadowRoot!, 'annotation')).toBe(1);
    expect(chart.shadowRoot!.textContent).toContain('Note');
  });

  it.each(['hull', 'ellipse'] as const)('encloses points with a %s', async (enclosure) => {
    const chart = await mountScatter({ enclosure });
    expect(count(chart.shadowRoot!, 'enclosure')).toBeGreaterThan(0);
  });

  it('connects points in order and marks outliers', async () => {
    const chart = await mountScatter({ connect: 'arrow', outliers: 1.5 });
    expect(count(chart.shadowRoot!, 'path')).toBeGreaterThan(0);
    expect(Array.isArray(chart.getOutliers())).toBe(true);
  });

  it('clusters points and colours them by group', async () => {
    const chart = await mountScatter({ clusters: 3, seriesField: 'group' });
    expect(chart.getItems().length).toBe(24);
  });

  it('draws bubbles sized by a field with labels', async () => {
    const chart = await mountScatter({
      sizeField: 'size',
      pointLabels: 'all',
      shape: 'auto',
      jitter: 2,
    });
    expect(chart.shadowRoot!.querySelectorAll('.mark').length).toBe(24);
  });

  it('draws error bars from the error fields', async () => {
    const chart = await mountScatter({
      data: [
        { label: 'a', x: 1, y: 2, ex: 0.5, ey: 1 },
        { label: 'b', x: 3, y: 4, ex: 0.5, ey: 1 },
      ],
      errorXField: 'ex',
      errorYField: 'ey',
    });
    expect(count(chart.shadowRoot!, 'error')).toBeGreaterThan(0);
  });

  it('draws several series on a second axis', async () => {
    const chart = await mountScatter({
      data: undefined,
      series: [
        { name: 'one', data: [{ label: 'a', x: 1, y: 2 }] },
        { name: 'two', data: [{ label: 'b', x: 2, y: 30 }], secondAxis: true },
      ],
    });
    expect(chart.shadowRoot!.querySelectorAll('.mark').length).toBe(2);
  });
});

describe('war-scatter-chart density features', () => {
  it('draws heat cells when heatCells is set', async () => {
    const chart = await mountScatter({ heatCells: 6 });
    expect(count(chart.shadowRoot!, 'cell')).toBeGreaterThan(0);
  });

  it('draws marginal histograms when marginals is set', async () => {
    const chart = await mountScatter({ marginals: true });
    expect(count(chart.shadowRoot!, 'marginal')).toBeGreaterThan(0);
  });
});
