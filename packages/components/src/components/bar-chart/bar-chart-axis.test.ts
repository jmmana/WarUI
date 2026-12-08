import { afterEach, describe, expect, it } from 'vitest';
import { axisGroups, planAxis, wrapLabel } from './bar-chart-axis.js';
import { all, fire, mount, num, texts } from './bar-chart-test-kit.js';

const long = [
  { month: 'North America region', sales: 40, area: 'West' },
  { month: 'Western Europe region', sales: 80, area: 'West' },
  { month: 'South East Asia region', sales: 60, area: 'East' },
];

afterEach(() => document.body.replaceChildren());

describe('war-bar-chart category axis', () => {
  it('BARC-A04-F10 wraps at spaces and honours line breaks', () => {
    expect(wrapLabel('North America\nregion', 8)).toEqual([
      'North',
      'America',
      'region',
    ]);
    expect(wrapLabel('a b c d', 2, 2)).toEqual(['a', 'b…']);
  });

  it('BARC-A04-F14 tries the overlap strategies in order', async () => {
    const texts = long.map((r) => r.month);
    const plan = planAxis(texts, { overlap: ['stagger', 'rotate'] }, 60, false);
    expect(plan.strategy).toBe('rotate');
    const hide = planAxis(texts, { overlap: ['hide'] }, 60, false);
    expect([...hide.hidden]).toEqual([1, 2]);
    const chart = document.createElement('war-bar-chart');
    let detail: unknown;
    chart.addEventListener('war-label-layout', (e) => {
      detail = (e as CustomEvent).detail;
    });
    Object.assign(chart, {
      data: long,
      categoryKey: 'month',
      valueKey: 'sales',
      width: 200,
      categoryAxis: { overlap: ['hide'] },
    });
    document.body.append(chart);
    await chart.updateComplete;
    expect(detail).toMatchObject({ strategy: 'hide' });
  });

  it('BARC-A04-F04 moves the labels to the top', async () => {
    const chart = await mount({ categoryAxis: { position: 'top' } });
    const bar = all(chart, '.bar')[1]!;
    expect(num(all(chart, '.category-tick')[0]!, 'y')).toBeLessThan(
      num(bar, 'y'),
    );
  });

  it('BARC-A04-F12 staggers labels over rows', async () => {
    const chart = await mount({
      categoryAxis: { staggerRows: 2, staggerLines: true },
    });
    const y = all(chart, '.category-tick').map((n) => num(n, 'y'));
    expect(y[1]).toBeGreaterThan(y[0]!);
    expect(y[2]).toBe(y[0]);
    expect(all(chart, '.stagger-line')).toHaveLength(1);
  });

  it('BARC-A04-F15 draws one more mark between bands than at centres', async () => {
    const center = await mount({ categoryAxis: { ticks: 'center' } });
    expect(all(center, '.category-mark')).toHaveLength(3);
    const between = await mount({
      categoryAxis: { ticks: 'between', gridLines: true },
    });
    expect(all(between, '.category-mark')).toHaveLength(4);
    expect(all(between, '.category-grid')).toHaveLength(4);
  });

  it('BARC-A04-F18 labels are one tab stop that emits events', async () => {
    const chart = await mount({ categoryAxis: { interactive: true } });
    const seen: unknown[] = [];
    chart.addEventListener('war-category-click', (e) =>
      seen.push((e as CustomEvent).detail),
    );
    const labels = all(chart, '.category-tick');
    expect(labels.map((l) => l.getAttribute('tabindex'))).toEqual([
      '0',
      '-1',
      '-1',
    ]);
    await fire(
      chart,
      labels[1]!,
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    expect(seen).toEqual([{ category: 'Feb', index: 1 }]);
  });

  it('BARC-A04-F19 groups consecutive parents and folds them', async () => {
    const levels = [{ field: 'area', collapsible: true }];
    const chart = await mount({ data: long, categoryAxis: { levels } });
    expect(texts(chart, '.level-label text')).toEqual(['▾ West', '▾ East']);
    chart.toggleGroup('West');
    await chart.updateComplete;
    expect(all(chart, '.bar')).toHaveLength(2);
    expect(chart.getProcessedData()).toHaveLength(3);
    expect(
      axisGroups(chart.getProcessedData(), levels).map((g) => g.to - g.from),
    ).toEqual([2, 1]);
  });

  it('BARC-A04-F24 applies the narrowest matching rule', async () => {
    const chart = await mount({
      width: 300,
      categoryAxis: {
        responsive: [{ maxWidth: 400, options: { interval: 1 } }],
      },
    });
    expect(texts(chart, '.category-tick')).toEqual(['Jan', 'Mar']);
  });

  it('BARC-A04-F25 highlights the label of the hovered bar', async () => {
    const chart = await mount({
      categoryAxis: { highlightOnHover: true, dimOthers: true },
    });
    await fire(chart, all(chart, '.bar')[1]!, new Event('pointerenter'));
    const [jan, feb] = all(chart, '.category-tick');
    expect(feb!.classList.contains('active')).toBe(true);
    expect(jan!.classList.contains('faded')).toBe(true);
  });

  it('BARC-A04-F26 summarises the axis', async () => {
    const chart = await mount({ categoryAxis: { title: 'Month' } });
    expect(texts(chart, '.axis-summary')[0]).toBe(
      'Month: 3 categories, from Jan to Mar.',
    );
  });

  it('BARC-A04-F22 scrolls instead of narrowing the bands', async () => {
    const chart = await mount({
      width: 300,
      categoryAxis: { minBandWidth: 100 },
    });
    expect(all(chart, '.bar')).toHaveLength(2);
    expect(chart.scrollCategoryIntoView('Mar')).toBe(true);
    await chart.updateComplete;
    expect(texts(chart, '.category-tick')).toEqual(['Feb', 'Mar']);
  });

  it('BARC-A04-F17 renders custom labels and survives a throw', async () => {
    const chart = await mount({
      categoryAxis: {
        render: ({ text, index }: { text: string; index: number }) => {
          if (index) throw new Error('boom');
          return `★ ${text}`;
        },
      },
    });
    expect(texts(chart, '.category-tick')).toEqual(['★ Jan', 'Feb', 'Mar']);
  });
});
