import { afterEach, describe, expect, it } from 'vitest';
import type { WarBarChart } from './war-bar-chart.js';
import './war-bar-chart.js';

const data = [
  { month: 'Jan', sales: 40, costs: 20, meta: { total: 60 } },
  { month: 'Feb', sales: 80, costs: 30, meta: { total: 110 } },
  { month: 'Mar', sales: 60, costs: 50, meta: { total: 110 } },
];
const two = [{ key: 'sales', label: 'Sales' }, { key: 'costs' }];

async function mount(props: Partial<WarBarChart> = {}): Promise<WarBarChart> {
  const chart = document.createElement('war-bar-chart');
  Object.assign(chart, {
    data,
    categoryKey: 'month',
    valueKey: 'sales',
    width: 600,
    ...props,
  });
  document.body.append(chart);
  await chart.updateComplete;
  return chart;
}
const all = (chart: WarBarChart, selector: string) => [
  ...chart.shadowRoot!.querySelectorAll<SVGElement>(selector),
];
const texts = (chart: WarBarChart, selector: string) =>
  all(chart, selector).map((n) => n.textContent.replace(/\s+/g, ' ').trim());
const num = (node: Element, name: string) => Number(node.getAttribute(name));
async function fire(chart: WarBarChart, node: Element, event: Event) {
  node.dispatchEvent(event);
  await chart.updateComplete;
}
const hover = (chart: WarBarChart, index = 0) =>
  fire(chart, all(chart, '.bar')[index]!, new Event('pointerenter'));
const key = (chart: WarBarChart, index: number, name: string) =>
  fire(
    chart,
    all(chart, '.bar')[index]!,
    new KeyboardEvent('keydown', { key: name }),
  );
const focusable = (chart: WarBarChart) =>
  chart.shadowRoot!.querySelector('[tabindex="0"]')!.getAttribute('data-id');

afterEach(() => document.body.replaceChildren());

describe('war-bar-chart', () => {
  it('BARC-A01-F01 draws one column per datum, scaled by value', async () => {
    const [jan, feb] = all(await mount(), '.bar');
    expect(num(feb!, 'height')).toBeCloseTo(num(jan!, 'height') * 2);
  });

  it('BARC-A01-F02 draws horizontal bars', async () => {
    const [jan, feb] = all(await mount({ orientation: 'horizontal' }), '.bar');
    expect(num(feb!, 'width')).toBeCloseTo(num(jan!, 'width') * 2);
    expect(num(feb!, 'y')).toBeGreaterThan(num(jan!, 'y'));
  });

  it('BARC-A01-F07 fills the width unless one is given', async () => {
    const chart = await mount({ width: undefined });
    expect(all(chart, 'svg')[0]!.getAttribute('width')).toBe('600');
    chart.width = 320;
    chart.height = 200;
    await chart.updateComplete;
    expect(all(chart, 'svg')[0]!.getAttribute('viewBox')).toBe('0 0 320 200');
  });

  it('BARC-A01-F11 sizes bars with bar-ratio', async () => {
    const wide = num(all(await mount({ barRatio: 0.8 }), '.bar')[0]!, 'width');
    const thin = num(all(await mount({ barRatio: 0.4 }), '.bar')[0]!, 'width');
    expect(thin).toBeCloseTo(wide / 2);
  });

  it('BARC-A02-F03 stacks series on one another', async () => {
    const [sales, costs] = all(
      await mount({ series: two, stacked: true }),
      '.bar',
    );
    expect(num(costs!, 'x')).toBe(num(sales!, 'x'));
    expect(num(costs!, 'y') + num(costs!, 'height')).toBeCloseTo(
      num(sales!, 'y'),
    );
  });

  it('BARC-A03-F01 binds an array of objects, also from JSON', async () => {
    const chart = await mount();
    expect(all(chart, '.bar')).toHaveLength(3);
    chart.setAttribute('data', JSON.stringify(data.slice(0, 2)));
    await chart.updateComplete;
    expect(all(chart, '.bar')).toHaveLength(2);
    chart.setAttribute('data', 'broken');
    await chart.updateComplete;
    expect(all(chart, '.bar')).toHaveLength(0);
  });

  it('BARC-A03-F04 reads fields by path or function', async () => {
    const chart = await mount({
      valueKey: 'meta.total',
      categoryKey: (d) => (d as { month: string }).month.toUpperCase(),
    });
    expect(texts(chart, '.category-tick')).toEqual(['JAN', 'FEB', 'MAR']);
    expect(all(chart, '.bar')[1]!.getAttribute('aria-label')).toContain('110');
  });

  it('BARC-A04-F01 spaces categories in equal bands', async () => {
    const x = all(await mount(), '.category-tick').map((n) => num(n, 'x'));
    expect(x[1]! - x[0]!).toBeCloseTo(x[2]! - x[1]!);
  });

  it('BARC-A04-F08 formats category tick labels', async () => {
    const chart = await mount({ categoryFormatter: (c) => `${c} 26` });
    expect(texts(chart, '.category-tick')[0]).toBe('Jan 26');
  });

  it('BARC-A05-F01 builds a linear value axis from zero', async () => {
    const chart = await mount();
    expect(texts(chart, '.value-tick')).toEqual(['0', '20', '40', '60', '80']);
    chart.data = [{ month: 'Jan', sales: -30 }];
    await chart.updateComplete;
    expect(texts(chart, '.value-tick')[0]).toBe('-30');
    expect(texts(chart, '.value-tick').at(-1)).toBe('0');
  });

  it('BARC-A05-F05 follows the tick count hint', async () => {
    const chart = await mount({ tickCount: 3 });
    expect(texts(chart, '.value-tick')).toEqual(['0', '50', '100']);
  });

  it('BARC-A05-F07 applies locale-aware number presets', async () => {
    const chart = await mount({
      numberFormat: 'currency',
      currency: 'EUR',
      locale: 'de-DE',
    });
    expect(texts(chart, '.value-tick').at(-1)).toMatch(/80,00\s€/);
    chart.numberFormat = 'percent';
    chart.locale = 'en-US';
    await chart.updateComplete;
    expect(texts(chart, '.value-tick').at(-1)).toBe('8,000%');
  });

  it('BARC-A06-F01 shows major grid lines on request', async () => {
    expect(all(await mount(), '.grid-line')).toHaveLength(0);
    expect(all(await mount({ grid: true }), '.grid-line')).toHaveLength(5);
  });

  it('BARC-A07-F01 prints value labels', async () => {
    const chart = await mount({ showValues: true });
    expect(texts(chart, '.value-label')).toEqual(['40', '80', '60']);
  });

  it('BARC-A07-F07 formats value labels with a function', async () => {
    const chart = await mount({
      showValues: true,
      valueLabelFormatter: (v) => `${v}k`,
    });
    expect(texts(chart, '.value-label')[0]).toBe('40k');
  });

  it('BARC-A08-F01 lists the series in a legend', async () => {
    const chart = await mount({ series: two, legend: true });
    expect(texts(chart, 'li')).toEqual(['Sales', 'costs']);
  });

  it('BARC-A09-F01 shows a tooltip for the hovered bar', async () => {
    const chart = await mount();
    await hover(chart, 1);
    expect(texts(chart, '.tooltip')[0]).toBe('Feb Value: 80');
    await fire(chart, all(chart, 'svg')[0]!, new Event('pointerleave'));
    expect(all(chart, '.tooltip')).toHaveLength(0);
  });

  it('BARC-A09-F03 formats tooltip values and heading', async () => {
    const chart = await mount({
      tooltipFormatter: (v) => `$${v}`,
      tooltipLabelFormatter: (c) => `Month ${c}`,
    });
    await hover(chart);
    expect(texts(chart, '.tooltip')[0]).toBe('Month Jan Value: $40');
  });

  it('BARC-A09-F04 shares one tooltip per category', async () => {
    const chart = await mount({ series: two, tooltipMode: 'shared' });
    await hover(chart);
    expect(texts(chart, '.tooltip')[0]).toBe('Jan Sales: 40 costs: 20');
  });

  it('BARC-A14-F04 disables all animation', async () => {
    const chart = await mount({ noAnimation: true });
    expect(chart.hasAttribute('no-animation')).toBe(true);
    const styles = (chart.constructor as typeof WarBarChart).elementStyles
      .map((sheet) => (sheet as { cssText: string }).cssText)
      .join(' ')
      .replace(/\s+/g, ' ');
    expect(styles).toContain(
      ':host([no-animation]) .bar { animation: none; transition: none; }',
    );
  });

  it('BARC-A15-F03 paints with theme tokens in light and dark', async () => {
    const chart = await mount();
    expect(all(chart, '.bar')[0]!.getAttribute('style')).toContain(
      'var(--war-color-primary)',
    );
  });

  it('BARC-A15-F09 overrides the color of single bars', async () => {
    const chart = await mount({
      barColor: (_, i) => (i === 1 ? 'var(--war-color-danger)' : undefined),
    });
    const fills = all(chart, '.bar').map((n) => n.getAttribute('style'));
    expect(fills[1]).toContain('fill:var(--war-color-danger);');
    expect(fills[0]).toContain('primary');
    chart.barColor = undefined;
    chart.colorKey = 'tone';
    chart.data = [{ month: 'Jan', sales: 1, tone: 'var(--war-color-info)' }];
    await chart.updateComplete;
    expect(all(chart, '.bar')[0]!.getAttribute('style')).toContain(
      'fill:var(--war-color-info);',
    );
  });

  it('BARC-A17-F01 has an accessible name and description', async () => {
    const chart = await mount({
      label: 'Sales by month',
      description: 'In thousands.',
    });
    const root = all(chart, 'svg')[0]!;
    const ref = (name: string) =>
      chart.shadowRoot!.getElementById(root.getAttribute(name)!)!.textContent;
    expect(ref('aria-labelledby')).toBe('Sales by month');
    expect(ref('aria-describedby')).toContain('In thousands.');
  });

  it('BARC-A17-F04 moves between bars with the arrow keys', async () => {
    const chart = await mount({ series: two });
    expect(focusable(chart)).toBe('0-0');
    await key(chart, 0, 'ArrowRight');
    expect(focusable(chart)).toBe('1-0');
    await key(chart, 2, 'ArrowUp');
    expect(focusable(chart)).toBe('1-1');
    await key(chart, 3, 'End');
    expect(focusable(chart)).toBe('2-1');
    await key(chart, 5, 'Home');
    expect(focusable(chart)).toBe('0-0');
    await key(chart, 0, 'Escape');
    expect(all(chart, '.tooltip')).toHaveLength(0);
  });

  it('BARC-A17-F08 writes a summary for screen readers', async () => {
    const chart = await mount();
    expect(texts(chart, '.sr')[0]).toBe(
      'Grouped vertical bar chart. 3 categories. Series: Value. Highest 80 (Feb, Value). Lowest 40 (Jan, Value).',
    );
    chart.data = [];
    await chart.updateComplete;
    expect(texts(chart, '.sr')[0]).toBe('No data.');
  });

  it('BARC-A26-F03 works as a web component from attributes', async () => {
    document.body.innerHTML = `<war-bar-chart category-key="x" value-key="y"
      orientation="horizontal" show-values data='[{"x":"a","y":2}]'></war-bar-chart>`;
    const chart = document.querySelector('war-bar-chart')!;
    await chart.updateComplete;
    expect(texts(chart, '.value-label')).toEqual(['2']);
    expect(chart.orientation).toBe('horizontal');
  });
});

it('places the tooltip below the bar top when it does not fit above', async () => {
  const original = Object.getOwnPropertyDescriptor(
    HTMLElement.prototype,
    'offsetHeight',
  );
  Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
    configurable: true,
    get: () => 50,
  });
  try {
    const chart = await mount();
    const tip = () => chart.shadowRoot!.querySelector('.tooltip')!;
    await hover(chart, 1); // tallest bar touches the top
    expect(tip().classList.contains('below')).toBe(true);
    await hover(chart, 0);
    expect(tip().classList.contains('below')).toBe(false);
  } finally {
    if (original)
      Object.defineProperty(HTMLElement.prototype, 'offsetHeight', original);
    else
      delete (HTMLElement.prototype as { offsetHeight?: number }).offsetHeight;
  }
});
