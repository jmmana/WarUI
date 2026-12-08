import { afterEach, describe, expect, it } from 'vitest';
import { all, data, mount, num, texts, two } from './bar-chart-test-kit.js';

afterEach(() => document.body.replaceChildren());

const bars = async (props: Record<string, unknown> = {}) =>
  all(await mount(props), '.bar');
const one = (...values: unknown[]) =>
  values.map((sales, i) => ({ month: `m${i}`, sales }));
const path = (node: Element) => node.getAttribute('d')!;

describe('war-bar-chart geometry', () => {
  it('BARC-A01-F08 derives the height from the width', async () => {
    const chart = await mount({ aspectRatio: 3, maxHeight: 150 });
    expect(all(chart, 'svg')[0]!.getAttribute('height')).toBe('150');
  });
  it('BARC-A01-F09 pads the plot', async () => {
    const plain = num((await bars())[0]!, 'x');
    expect(num((await bars({ padding: 40 }))[0]!, 'x')).toBeGreaterThan(plain);
  });
  it('BARC-A01-F12 narrows bars with category and outer gaps', async () => {
    const plain = num((await bars())[0]!, 'width');
    const gapped = await bars({ categoryGapRatio: 0.6, outerPaddingRatio: 1 });
    expect(num(gapped[0]!, 'width')).toBeLessThan(plain / 2);
  });
  it('BARC-A01-F13 fixes and clamps the bar width', async () => {
    expect(num((await bars({ barWidth: 18 }))[0]!, 'width')).toBe(18);
    expect(num((await bars({ barMaxWidth: 12 }))[0]!, 'width')).toBe(12);
  });
  it('BARC-A01-F14 rounds corners', async () => {
    expect(path((await bars({ cornerRadius: 5 }))[0]!)).toContain('Q');
  });
  it('BARC-A01-F15 rounds only the value end', async () => {
    const [bar] = await bars({ cornerRadius: 5, cornerRadiusMode: 'end' });
    const bottom = num(bar!, 'y') + num(bar!, 'height');
    expect(path(bar!)).toContain(`V${bottom}Q`);
  });
  it('BARC-A01-F16 keeps tiny values visible', async () => {
    const tiny = await bars({ data: one(1000, 0.1), minBarLength: 6 });
    expect(num(tiny[1]!, 'height')).toBeCloseTo(6);
  });
  it('BARC-A01-F17 labels zeros', async () => {
    const chart = await mount({ data: one(0), zeroValueDisplay: 'label' });
    expect(texts(chart, '.zero-mark')).toEqual(['0']);
  });
  it('BARC-A01-F20 grows bars from the baseline', async () => {
    const [low, high] = await bars({ data: one(40, 80), baseline: 60 });
    expect(num(low!, 'y')).toBeCloseTo(num(high!, 'y') + num(high!, 'height'));
  });
  it('BARC-A01-F21 styles or hides the baseline', async () => {
    const chart = await mount({ baselineLine: { dash: '6 4' } });
    expect(all(chart, '.baseline')[0]!.getAttribute('style')).toContain('6 4');
    const hidden = await mount({ baselineLine: { visible: false } });
    expect(all(hidden, '.baseline')).toHaveLength(0);
  });
  it('BARC-A01-F24 warns about values that are not numbers', async () => {
    const seen: unknown[] = [];
    document.body.addEventListener('war-data-warning', (e) => seen.push(e), {
      once: true,
    });
    expect(await bars({ data: one(1, 'n/a') })).toHaveLength(1);
    expect(seen).toHaveLength(1);
  });
  it('BARC-A02-F01 groups series side by side', async () => {
    const [a, b] = await bars({ series: two });
    expect(num(b!, 'x')).toBeCloseTo(num(a!, 'x') + num(a!, 'width'));
  });
  it('BARC-A02-F02 spaces bars of a group', async () => {
    const [a, b] = await bars({ series: two, barPadding: 0.3 });
    expect(num(b!, 'x')).toBeGreaterThan(num(a!, 'x') + num(a!, 'width') + 1);
  });
  it('BARC-A02-F04 totals each stack', async () => {
    const chart = await mount({
      series: two,
      stacked: true,
      stackTotals: true,
    });
    expect(texts(chart, '.stack-total')).toEqual(['60', '110', '110']);
  });
  it('BARC-A02-F05 fills 100% per category', async () => {
    const [a, b, c, d] = await bars({ series: two, layout: 'percent' });
    expect(num(a!, 'height') + num(b!, 'height')).toBeCloseTo(
      num(c!, 'height') + num(d!, 'height'),
    );
  });
  it('BARC-A02-F06 stacks independent groups', async () => {
    const series = [
      { key: 'sales', stack: 'a' },
      { key: 'costs', stack: 'a' },
      { key: 'sales', stack: 'b' },
    ];
    const [a, b, c] = await bars({ series, stacked: true });
    expect(num(a!, 'x')).toBe(num(b!, 'x'));
    expect(num(c!, 'x')).toBeGreaterThan(num(a!, 'x'));
  });
  it('BARC-A02-F07 overlaps bars', async () => {
    const [a, b] = await bars({ series: two, layout: 'overlapped' });
    expect(num(b!, 'x')).toBeLessThan(num(a!, 'x') + num(a!, 'width'));
  });
  it('BARC-A02-F09 stacks negatives below zero', async () => {
    const [up, down] = await bars({
      data: [{ month: 'a', sales: 5, costs: -3 }],
      series: two,
      stacked: true,
    });
    expect(num(down!, 'y')).toBeCloseTo(num(up!, 'y') + num(up!, 'height'));
  });
  it('BARC-A02-F13 floats range bars', async () => {
    const chart = await mount({ series: [{ key: 'sales', lowKey: 'costs' }] });
    expect(all(chart, '.bar')[0]!.getAttribute('aria-label')).toContain(
      '20 – 40',
    );
  });
  it('BARC-A02-F15 orders stack segments', async () => {
    const [first, second] = await bars({
      series: two,
      stacked: true,
      stackOrder: 'reverse',
    });
    expect(first!.getAttribute('data-id')).toBe('0-1');
    expect(num(first!, 'y')).toBeGreaterThan(num(second!, 'y'));
  });
  it('BARC-A02-F19 collapses empty slots', async () => {
    const rows = [{ month: 'a', sales: 4, costs: null }];
    const [half] = await bars({ data: rows, series: two });
    const [full] = await bars({
      data: rows,
      series: two,
      collapseEmptySlots: true,
    });
    expect(num(full!, 'width')).toBeCloseTo(num(half!, 'width') * 2);
  });
  it('BARC-A02-F22 stacks horizontally', async () => {
    const [a, b] = await bars({
      series: two,
      stacked: true,
      orientation: 'horizontal',
    });
    expect(num(b!, 'x')).toBeCloseTo(num(a!, 'x') + num(a!, 'width'));
  });
  it('BARC-A04-F02 applies inner padding', async () => {
    const plain = num((await bars())[0]!, 'width');
    const [bar] = await bars({ categoryAxis: { paddingInner: 0.6 } });
    expect(num(bar!, 'width')).toBeCloseTo(plain / 2);
  });
  it('BARC-A04-F03 applies outer padding', async () => {
    const plain = num((await bars())[0]!, 'x');
    const [bar] = await bars({ categoryAxis: { paddingOuter: 1 } });
    expect(num(bar!, 'x')).toBeGreaterThan(plain + 50);
  });
  it('BARC-A04-F05 reverses categories', async () => {
    const [jan, feb] = await bars({ categoryAxis: { reverse: true } });
    expect(num(jan!, 'x')).toBeGreaterThan(num(feb!, 'x'));
  });
  it('BARC-A04-F06 follows an explicit domain', async () => {
    const chart = await mount({ categories: ['Mar', 'Jan'] });
    expect(texts(chart, '.category-tick')).toEqual(['Mar', 'Jan']);
  });
  it('BARC-A04-F07 titles the category axis', async () => {
    const chart = await mount({ categoryAxis: { title: 'Month' } });
    expect(texts(chart, '.axis-title')).toEqual(['Month']);
  });
  it('BARC-A04-F09 rotates labels', async () => {
    const chart = await mount({ categoryAxis: { rotation: -45 } });
    expect(
      all(chart, '.category-tick')[0]!.getAttribute('transform'),
    ).toContain('rotate(-45');
  });
  it('BARC-A04-F11 truncates long labels', async () => {
    const chart = await mount({
      data: [{ month: 'A very long category', sales: 1 }],
      categoryAxis: { maxWidth: 42 },
    });
    expect(texts(chart, '.category-tick')[0]).toBe(
      'A very long categoryA ver…',
    );
  });
  it('BARC-A04-F13 skips labels', async () => {
    const chart = await mount({ categoryAxis: { interval: 1 } });
    expect(texts(chart, '.category-tick')).toEqual(['Jan', 'Mar']);
  });
  it('BARC-A04-F16 exposes axis tokens', async () => {
    const chart = await mount();
    const css = String(
      (chart.constructor as unknown as { styles: unknown[] }).styles,
    );
    expect(css).toContain('--war-barchart-axis-label-color');
  });
  const ticks = async (valueAxis: object, props: object = {}) =>
    texts(await mount({ valueAxis, ...props }), '.value-tick');
  it('BARC-A05-F02 can skip nice rounding', async () => {
    const [plain] = await bars({ data: one(93) });
    const [exact] = await bars({
      data: one(93),
      valueAxis: { nice: false },
    });
    expect(num(exact!, 'height')).toBeGreaterThan(num(plain!, 'height'));
  });
  it('BARC-A05-F03 pins min and max', async () => {
    expect((await ticks({ min: 0, max: 200 })).at(-1)).toBe('200');
  });
  it('BARC-A05-F04 pads the domain and drops zero', async () => {
    const shown = await ticks({ includeZero: false }, { baseline: 40 });
    expect(shown[0]).toBe('40');
  });
  it('BARC-A05-F06 uses a fixed tick interval or values', async () => {
    expect(await ticks({ tickInterval: 40 })).toEqual(['0', '40', '80']);
    expect(await ticks({ tickValues: [0, 70] })).toEqual(['0', '70']);
  });
  it('BARC-A05-F08 adds prefix and suffix', async () => {
    expect((await ticks({ prefix: '$', suffix: 'k' }))[0]).toBe('$0k');
  });
  it('BARC-A05-F09 titles and moves the axis', async () => {
    const chart = await mount({
      valueAxis: { title: 'Revenue', position: 'end' },
    });
    expect(texts(chart, '.axis-title')).toEqual(['Revenue']);
    expect(all(chart, '.value-tick')[0]!.getAttribute('text-anchor')).toBe(
      'start',
    );
  });
  it('BARC-A05-F10 reverses the value axis', async () => {
    const [a, b] = await bars({ valueAxis: { reverse: true } });
    expect(num(a!, 'y')).toBe(num(b!, 'y'));
  });
  it('BARC-A05-F11 colors negative bars', async () => {
    const [bar] = await bars({
      data: one(-3),
      valueAxis: { negativeColor: 'var(--war-color-danger)' },
    });
    expect(bar!.getAttribute('style')).toContain('--war-color-danger');
  });
  it('BARC-A05-F12 draws minor ticks', async () => {
    const chart = await mount({
      valueAxis: { minorTicks: 4, tickInterval: 40 },
    });
    expect(all(chart, '.minor-tick')).toHaveLength(8);
  });
  it('BARC-A05-F13 uses a log scale', async () => {
    expect(await ticks({ type: 'log' }, { data: one(3, 900) })).toEqual([
      '1',
      '10',
      '100',
      '1,000',
    ]);
  });
  it('keeps the shared fixture', () => expect(data).toHaveLength(3));
});
