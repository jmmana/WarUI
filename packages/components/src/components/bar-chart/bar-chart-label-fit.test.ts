import { afterEach, describe, expect, it } from 'vitest';
import { contrastRatio, percentages } from './bar-chart-labels.js';
import { all, data, mount, num, texts, two } from './bar-chart-test-kit.js';

const small = [
  { month: 'Jan', sales: 1 },
  { month: 'Feb', sales: 100 },
];
const labels = (chart: Awaited<ReturnType<typeof mount>>) =>
  texts(chart, '.value-label');

afterEach(() => document.body.replaceChildren());

describe('war-bar-chart label fitting', () => {
  it('BARC-A07-F10 computes the WCAG ratio', () => {
    expect(contrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21);
  });

  it('BARC-A07-F12 hides or moves labels that do not fit', async () => {
    const hidden = await mount({
      data: small,
      dataLabels: { position: 'center', overflow: 'hide' },
    });
    expect(labels(hidden)).toEqual(['100']);
    const moved = await mount({
      data: small,
      dataLabels: { position: 'center', overflow: 'outside' },
    });
    expect(moved.getLabelLayout()[0]!.position).toBe('outside');
  });

  it('BARC-A07-F13 takes the first candidate that fits', async () => {
    const chart = await mount({
      data: small,
      dataLabels: { position: 'auto' },
    });
    expect(chart.getLabelLayout().map((l) => l.position)).toEqual([
      'outside',
      'inside-end',
    ]);
  });

  it('BARC-A07-F14 keeps the larger of two colliding labels', async () => {
    const chart = await mount({
      width: 140,
      data: [40, 41, 40].map((sales, i) => ({ month: `M${i}`, sales })),
      dataLabels: {
        collision: 'hide',
        template: () => 'a very long label',
      },
    });
    expect(chart.getLabelLayout().map((l) => l.visible)).toEqual([
      false,
      true,
      false,
    ]);
  });

  it('BARC-A07-F18 rounds shares that add up to 100', async () => {
    expect(percentages([1, 1, 1])).toEqual([34, 33, 33]);
    expect(percentages([0, 0])).toEqual([NaN, NaN]);
    const chart = await mount({ dataLabels: { valueType: 'percent' } });
    expect(labels(chart)).toEqual(['22%', '45%', '33%']);
  });

  it('BARC-A07-F19 gives the share to the template', async () => {
    const chart = await mount({ dataLabels: { valueType: 'both' } });
    expect(labels(chart)[0]).toBe('40 (22%)');
  });

  it('BARC-A07-F20 merges series and datum overrides', async () => {
    const chart = await mount({
      data: [data[0], { ...data[1]!, dataLabels: { enabled: false } }],
      series: [two[0], { ...two[1], dataLabels: { valueType: 'percent' } }],
      dataLabels: {},
    });
    expect(labels(chart)).toEqual(['40', '40%']);
  });

  it('BARC-A07-F21 prints missing values and can drop zeros', async () => {
    const chart = await mount({
      data: [
        { month: 'Jan', sales: 0 },
        { month: 'Feb', sales: null },
      ],
      dataLabels: { showZero: false, nullText: 'n/a' },
    });
    expect(labels(chart)).toEqual(['n/a']);
  });

  it('BARC-A07-F22 keeps labels inside the plot', async () => {
    const free = await mount({ dataLabels: {}, valueAxis: { max: 80 } });
    const kept = await mount({
      dataLabels: { keepInPlot: true, clip: true },
      valueAxis: { max: 80 },
    });
    expect(kept.getLabelLayout()[1]!.y).toBeGreaterThan(
      free.getLabelLayout()[1]!.y,
    );
    expect(all(kept, 'clipPath')).toHaveLength(1);
  });

  it('BARC-A07-F24 emits label events', async () => {
    const chart = await mount({ dataLabels: { interactive: true } });
    let key = '';
    chart.addEventListener('war-label-click', (e) => {
      key = (e as CustomEvent<{ key: string }>).detail.key;
    });
    all(chart, '.label')[0]!.dispatchEvent(new Event('click'));
    expect(key).toBe('Jan|Value');
  });

  it('BARC-A07-F26 places labels past the end of mirrored bars', async () => {
    const chart = await mount({
      orientation: 'horizontal',
      textDirection: 'rtl',
      dataLabels: {},
    });
    const bar = all(chart, '.bar')[0]!;
    expect(num(all(chart, '.value-label')[0]!, 'x')).toBeLessThan(
      num(bar, 'x'),
    );
  });

  it('BARC-A07-F27 draws only the largest labels', async () => {
    const chart = await mount({ dataLabels: { maxLabels: 2 } });
    expect(labels(chart)).toEqual(['80', '60']);
  });

  it('BARC-A07-F17 formats stack totals and leaves room', async () => {
    const chart = await mount({
      series: two,
      stacked: true,
      stackLabels: { formatter: (v: number) => `Σ ${v}`, offset: 8 },
    });
    expect(texts(chart, '.stack-total')).toEqual(['Σ 60', 'Σ 110', 'Σ 110']);
  });
});
