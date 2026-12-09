import { afterEach, describe, expect, it } from 'vitest';
import { all, mount, num, texts, two } from './bar-chart-test-kit.js';

afterEach(() => document.body.replaceChildren());

const one = (sales: number) => [{ month: 'a', sales }];
async function label(dataLabels: object, props: object = {}) {
  const chart = await mount({ data: one(50), dataLabels, ...props });
  return {
    chart,
    text: all(chart, '.value-label')[0]!,
    bar: all(chart, '.bar')[0]!,
  };
}

describe('war-bar-chart data labels', () => {
  it('BARC-A07-F02 places labels inside or outside', async () => {
    const out = await label({ position: 'outside' });
    expect(num(out.text, 'y')).toBeLessThan(num(out.bar, 'y'));
    const end = await label({ position: 'inside-end' });
    expect(num(end.text, 'y')).toBeGreaterThan(num(end.bar, 'y'));
    const base = await label({ position: 'inside-base' });
    expect(num(base.text, 'y')).toBeGreaterThan(num(end.text, 'y'));
  });
  it('BARC-A07-F03 offsets labels', async () => {
    const { text, bar } = await label({ offset: 10 });
    expect(num(text, 'y')).toBeCloseTo(num(bar, 'y') - 10);
  });
  it('BARC-A07-F05 places negative labels', async () => {
    const { text, bar } = await label({}, { data: one(-50) });
    expect(num(text, 'y')).toBeGreaterThan(num(bar, 'y') + num(bar, 'height'));
  });
  it('BARC-A07-F06 formats with the locale', async () => {
    const { text } = await label(
      { format: { minimumFractionDigits: 2 } },
      { locale: 'de-DE' },
    );
    expect(text.textContent.trim()).toBe('50,00');
  });
  it('BARC-A07-F08 prints template lines', async () => {
    const { text } = await label({
      template: ({ category, value }: { category: string; value: number }) => [
        category,
        `${value}u`,
      ],
    });
    expect(text.querySelectorAll('tspan')).toHaveLength(2);
  });
  it('BARC-A07-F09 styles and boxes labels', async () => {
    const { chart, text } = await label({
      style: { fontWeight: '700', background: 'var(--war-color-surface)' },
    });
    expect(text.getAttribute('style')).toContain('700');
    expect(all(chart, '.label-box')).toHaveLength(1);
  });
  it('BARC-A07-F11 hides labels of short bars', async () => {
    const chart = await mount({
      data: [
        { month: 'a', sales: 100 },
        { month: 'b', sales: 1 },
      ],
      dataLabels: { minBarLength: 20 },
    });
    expect(texts(chart, '.value-label')).toEqual(['100']);
  });
  it('BARC-A07-F15 rotates labels', async () => {
    const { text } = await label({ rotation: -90 });
    expect(text.parentElement!.getAttribute('transform')).toContain(
      'rotate(-90',
    );
  });
  it('BARC-A07-F16 labels stack segments per series', async () => {
    const chart = await mount({
      series: [two[0], { ...two[1], dataLabels: false }],
      stacked: true,
      showValues: true,
    });
    expect(texts(chart, '.value-label')).toEqual(['40', '80', '60']);
  });
});
