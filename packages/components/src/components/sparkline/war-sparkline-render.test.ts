import { afterEach, describe, expect, it } from 'vitest';
import { countIn, makeSparkline } from './__fixtures__/sparkline-test-kit.js';

afterEach(() => document.body.replaceChildren());

const data = [3, 7, 2, 9, 4, 8, 1, 6];

describe('war-sparkline chart types', () => {
  it.each([
    'line',
    'area',
    'bar',
    'column',
    'points',
    'winLoss',
    'pie',
    'bullet',
  ] as const)('draws a %s sparkline with a plot', async (type) => {
    const el = await makeSparkline({
      type,
      data: type === 'bullet' ? [5] : data,
      target: 6,
      comparative: 4,
    });
    expect(countIn(el, '[part="plot"]')).toBe(1);
    expect(countIn(el, '[part="data"] *')).toBeGreaterThan(0);
  });

  it.each(['linear', 'smooth', 'step'] as const)(
    'accepts the %s curve',
    async (curve) => {
      const el = await makeSparkline({ data, curve });
      expect(countIn(el, '[part="line"]')).toBeGreaterThan(0);
    },
  );

  it('draws several series with a legend', async () => {
    const el = await makeSparkline({
      series: [
        { name: 'A', data: [1, 2, 3] },
        { name: 'B', data: [3, 2, 1] },
      ],
    });
    expect(countIn(el, '[part="line"]')).toBe(2);
  });
});

describe('war-sparkline annotations', () => {
  it('marks the start, end, minimum and maximum', async () => {
    const el = await makeSparkline({
      data,
      showStart: true,
      showEnd: true,
      showMin: true,
      showMax: true,
      endMarker: 'diamond',
    });
    expect(
      countIn(el, '[part="data"] path, [part="data"] circle'),
    ).toBeGreaterThan(2);
  });

  it('draws thresholds, bands, rules and markers', async () => {
    const el = await makeSparkline({
      data,
      thresholds: [5, { value: 8, label: 'high' }],
      bands: [{ from: 2, to: 4, color: 'var(--war-color-danger)' }] as never,
      verticalMarkers: [{ x: 2, label: 'v' }] as never,
      markers: [{ index: 3, label: 'peak' }] as never,
      showBandLegend: true,
    });
    expect(countIn(el, '[part="plot"]')).toBe(1);
  });

  it('shows the trend with the chosen display', async () => {
    const up = await makeSparkline({
      data: [1, 5],
      showTrend: true,
      trendDisplay: 'both',
    });
    expect(countIn(up, '[part="trend"]')).toBe(1);
    const down = await makeSparkline({
      data: [5, 1],
      showTrend: true,
      trendFrom: 'previous',
      invertTrend: true,
      trendColors: true,
    });
    expect(countIn(down, '[part="trend"]')).toBe(1);
  });

  it('shows labels at both ends', async () => {
    const el = await makeSparkline({ data, showLabels: true });
    const labels = [...el.shadowRoot!.querySelectorAll('[part="label"]')];
    expect(labels.map((label) => label.textContent?.trim())).toEqual([
      '3',
      '6',
    ]);
  });

  it('draws a time axis from pairs and categories', async () => {
    const el = await makeSparkline({
      data: [
        [0, 1],
        [86400000, 4],
        [172800000, 2],
      ],
      xType: 'time',
    });
    expect(el.shownPoints).toHaveLength(3);
    const cat = await makeSparkline({
      data: [1, 2, 3],
      xType: 'category',
      categories: ['a', 'b', 'c'],
    });
    expect(cat.shownPoints).toHaveLength(3);
  });

  it('downsamples long data', async () => {
    const el = await makeSparkline({
      data: Array.from({ length: 500 }, (_, i) => i % 7),
      downsample: true,
      maxPoints: 40,
    });
    expect(countIn(el, '[part="line"]')).toBe(1);
  });
});
