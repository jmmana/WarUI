import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  constrainSelection,
  fillTemplate,
  tooltipPosition,
} from './bar-chart-interaction.js';
import { all, data, fire, mount, texts, two } from './bar-chart-test-kit.js';
import type { WarBarChart } from './war-bar-chart.js';

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

const bar = (chart: WarBarChart, i = 0) => all(chart, '.bar')[i]!;
const enter = (chart: WarBarChart, i = 0) =>
  fire(chart, bar(chart, i), new Event('pointerenter'));
const click = (chart: WarBarChart, i = 0, init: MouseEventInit = {}) =>
  fire(chart, bar(chart, i), new MouseEvent('click', init));
const events = (chart: WarBarChart, name: string) => {
  const seen: unknown[] = [];
  chart.addEventListener(name, (e) => seen.push((e as CustomEvent).detail));
  return seen;
};
const tip = (chart: WarBarChart) => texts(chart, '.tooltip')[0] ?? '';

describe('war-bar-chart tooltip', () => {
  it('BARC-A09-F07 waits for the show delay', async () => {
    vi.useFakeTimers();
    const chart = await mount({ tooltipOptions: { showDelay: 100 } });
    await enter(chart);
    expect(tip(chart)).toBe('');
    vi.advanceTimersByTime(100);
    await chart.updateComplete;
    expect(tip(chart)).toContain('Jan');
  });

  it('BARC-A09-F10 flips and shifts into the bounds', () => {
    const bounds = { x: 0, y: 0, width: 200, height: 200 };
    const size = { width: 80, height: 40 };
    const spot = tooltipPosition(
      { x: 190, y: 10, width: 10, height: 100 },
      size,
      bounds,
    );
    expect(spot).toEqual({ placement: 'bottom', x: 120, y: 118 });
  });

  it('BARC-A09-F12 fills a template without scripts', () => {
    const box = document.createElement('div');
    box.append(
      fillTemplate('<b onclick="x()">{series}</b><script>y()</script>{no}', {
        series: '<i>',
      }),
    );
    expect(box.innerHTML).toBe('<b>&lt;i&gt;</b>{no}');
  });

  it('BARC-A09-F13 renders custom content', async () => {
    const chart = await mount({
      tooltipOptions: {
        render: ({ category }: { category: string }) => `about ${category}`,
      },
    });
    await enter(chart);
    expect(tip(chart)).toBe('about Jan');
  });

  it('BARC-A09-F17 shades the band and F18 labels the axes', async () => {
    const chart = await mount({
      tooltipOptions: { band: true, axisLabels: true },
    });
    await enter(chart);
    expect(all(chart, '.band-highlight')).toHaveLength(1);
    expect(texts(chart, '.axis-pointer text')).toEqual(['Jan', '40']);
  });

  it('BARC-A09-F19 pins until closed', async () => {
    const chart = await mount({ tooltipOptions: { pinnable: true } });
    await click(chart);
    await enter(chart, 1);
    expect(tip(chart)).toContain('Jan');
    await fire(chart, all(chart, '.tooltip-close')[0]!, new Event('click'));
    expect(tip(chart)).toBe('');
  });

  it('BARC-A09-F22 describes the bar and announces', async () => {
    const chart = await mount({ tooltipOptions: { announce: true } });
    await enter(chart);
    expect(bar(chart).getAttribute('aria-describedby')).toContain('-tip');
    await chart.updateComplete;
    expect(texts(chart, '[role="status"]')[0]).toContain('Jan');
  });

  it('BARC-A09-F24 opens and closes from code with events', async () => {
    const chart = await mount();
    const shown = events(chart, 'war-tooltip-show');
    const hidden = events(chart, 'war-tooltip-hide');
    expect(chart.showTooltip('Feb')).toBe(true);
    await chart.updateComplete;
    expect(chart.getTooltipState().key).toBe('Feb|Value');
    chart.hideTooltip();
    await chart.updateComplete;
    expect([shown.length, hidden.length]).toEqual([1, 1]);
  });

  it('BARC-A09-F25 truncates rows and F26 omits nulls', async () => {
    const chart = await mount({
      data: [{ month: 'Jan', sales: 1, costs: null, tax: 3 }],
      series: [...two, { key: 'tax' }],
      tooltipMode: 'shared',
      tooltipOptions: { maxRows: 1, nullDisplay: 'omit' },
    });
    await enter(chart);
    expect(texts(chart, '.tooltip-more')).toEqual(['+1 more']);
  });
});

describe('war-bar-chart interaction', () => {
  it('BARC-A10-F12 selects a range with Shift', async () => {
    const chart = await mount({
      selectionMode: 'multiple',
      interaction: { rangeSelect: true },
    });
    await click(chart, 0);
    await click(chart, 2, { shiftKey: true });
    expect(chart.selectedKeys).toHaveLength(3);
  });

  it('BARC-A10-F14 only reports in controlled mode', async () => {
    const chart = await mount({
      selectionMode: 'single',
      interaction: { controlledSelection: true },
    });
    const seen = events(chart, 'war-selection-change');
    await click(chart);
    expect(chart.selectedKeys).toEqual([]);
    expect(seen).toEqual([{ keys: ['Jan|Value'] }]);
  });

  it('BARC-A10-F16 prunes keys that leave the data', async () => {
    const chart = await mount({
      selectionMode: 'single',
      selectedKeys: ['Mar|Value'],
      interaction: { pruneSelection: true },
    });
    chart.data = data.slice(0, 2);
    await chart.updateComplete;
    await chart.updateComplete;
    expect(chart.selectedKeys).toEqual([]);
  });

  it('BARC-A10-F17 applies limits and the before hook', () => {
    expect(
      constrainSelection(['a', 'b'], ['a'], { maxSelection: 1 }),
    ).toBeUndefined();
    expect(
      constrainSelection(['a', 'b'], ['a'], {
        maxSelection: 1,
        onLimit: 'replaceOldest',
      }),
    ).toEqual(['b']);
    expect(
      constrainSelection(['a'], [], { beforeChange: () => false }),
    ).toBeUndefined();
  });

  it('BARC-A10-F21 reports stack segments', async () => {
    const chart = await mount({ series: two, stacked: true });
    const seen = events(chart, 'war-bar-click');
    await click(chart, 1);
    expect(seen[0]).toMatchObject({
      stack: { start: 40, end: 60, total: 60 },
    });
  });

  it('BARC-A10-F22 lets the click be cancelled', async () => {
    const chart = await mount({ selectionMode: 'single' });
    chart.addEventListener('war-bar-click', (e) => e.preventDefault());
    await click(chart);
    expect(chart.selectedKeys).toEqual([]);
  });

  it('BARC-A10-F23 highlights from outside', async () => {
    const chart = await mount();
    chart.highlight('Feb');
    await chart.updateComplete;
    expect(all(chart, '.bar.dim')).toHaveLength(2);
    chart.clearHighlight();
    await chart.updateComplete;
    expect(all(chart, '.bar.dim')).toHaveLength(0);
  });

  it('BARC-A10-F24 emits cross filters and F26 receives them', async () => {
    const chart = await mount({
      selectionMode: 'single',
      interaction: { crossFilter: {} },
    });
    const seen = events(chart, 'war-cross-filter');
    await click(chart);
    expect(seen).toEqual([{ field: 'month', values: ['Jan'] }]);
    chart.interaction = {
      externalFilter: { categories: ['Feb'], mode: 'hide' },
    };
    await chart.updateComplete;
    expect(all(chart, '.bar')).toHaveLength(1);
  });

  it('BARC-A10-F25 shares selection in a link group', async () => {
    const one = await mount({ selectionMode: 'single', linkGroup: 'g' });
    const other = await mount({ selectionMode: 'single', linkGroup: 'g' });
    await click(one);
    expect(other.selectedKeys).toEqual(['Jan|Value']);
  });

  it('BARC-A10-F20 adds column hit areas', async () => {
    const chart = await mount({ interaction: { hit: 'column' } });
    expect(all(chart, '.hit-column')).toHaveLength(3);
  });
});

describe('war-bar-chart legend options', () => {
  const legend = (options: object, props: object = {}) =>
    mount({ series: two, legend: options, ...props });

  it('BARC-A08-F15 pages the entries', async () => {
    const chart = await legend({ overflow: 'paginate', pageSize: 1 });
    expect(texts(chart, '.legend-text')).toEqual(['Sales']);
    await fire(chart, all(chart, '.pager')[1]!, new Event('click'));
    expect(texts(chart, '.legend-text')).toEqual(['costs']);
  });

  it('BARC-A08-F17 moves focus with the arrows', async () => {
    const chart = await legend({});
    const [first, second] = all(chart, '.legend li > button');
    first!.focus();
    first!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    expect(chart.shadowRoot!.activeElement).toBe(second);
  });

  it('BARC-A08-F21 prints aggregates', async () => {
    const chart = await legend({ value: 'sum' });
    expect(texts(chart, '.legend-value')).toEqual(['180', '100']);
  });

  it('BARC-A08-F22 can cancel a toggle', async () => {
    const chart = await legend({});
    chart.addEventListener('war-legend-click', (e) => e.preventDefault());
    await fire(chart, all(chart, '.legend button')[0]!, new Event('click'));
    expect(chart.hiddenSeries).toEqual([]);
  });

  it('BARC-A08-F23 takes hidden series from the host', async () => {
    const chart = await legend(
      { controlled: true },
      { hiddenSeries: ['Sales'] },
    );
    expect(all(chart, '.bar')).toHaveLength(3);
  });

  it('BARC-A08-F24 offers an API for an own legend', async () => {
    const chart = await legend({});
    chart.isolateSeries('costs');
    expect(chart.getLegendItems().map((i) => i.visible)).toEqual([false, true]);
  });

  it('BARC-A08-F25 shares visibility in a link group', async () => {
    const one = await legend({}, { linkGroup: 'l' });
    const other = await legend({}, { linkGroup: 'l' });
    one.toggleSeries('Sales');
    expect(other.hiddenSeries).toEqual(['Sales']);
  });
});
