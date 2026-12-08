import { afterEach, describe, expect, it } from 'vitest';
import { all, fire, mount, texts, two } from './bar-chart-test-kit.js';
import type { WarBarChart } from './war-bar-chart.js';

afterEach(() => document.body.replaceChildren());

const legend = (options: object | boolean, props: object = {}) =>
  mount({ series: two, legend: options, ...props });
async function click(chart: WarBarChart, index: number) {
  all(chart, 'button')[index]!.dispatchEvent(new Event('click'));
  await chart.updateComplete;
}
const bars = (chart: WarBarChart) => all(chart, '.bar').length;
async function tooltip(options: object, props: object = {}) {
  const chart = await mount({
    series: two,
    tooltipMode: 'shared',
    tooltipOptions: options,
    ...props,
  });
  await fire(chart, all(chart, '.bar')[0]!, new Event('pointerenter'));
  return chart;
}

describe('war-bar-chart legend and tooltip', () => {
  it('BARC-A08-F02 positions the legend', async () => {
    expect((await legend({ position: 'right' })).dataset.legend).toBe('right');
  });
  it('BARC-A08-F03 aligns the legend', async () => {
    const chart = await legend({ align: 'end' });
    expect(all(chart, '.legend.end')).toHaveLength(1);
  });
  it('BARC-A08-F06 formats and truncates labels', async () => {
    const chart = await legend({
      formatter: (label: string) => label.toUpperCase(),
      maxLabelWidth: 30,
    });
    const [first] = all(chart, '.legend-text');
    expect(first!.textContent).toBe('SALES');
    expect(first!.getAttribute('style')).toContain('30px');
  });
  it('BARC-A08-F07 toggles a series', async () => {
    const chart = await legend(true);
    await click(chart, 0);
    expect(bars(chart)).toBe(3);
    await click(chart, 0);
    expect(bars(chart)).toBe(6);
  });
  it('BARC-A02-F21 recomputes the layout and reports it', async () => {
    const chart = await legend(true);
    const seen: unknown[] = [];
    chart.addEventListener('war-series-visibility', (e) =>
      seen.push((e as CustomEvent).detail),
    );
    const width = Number(all(chart, '.bar')[1]!.getAttribute('width'));
    chart.hideSeries('Sales');
    await chart.updateComplete;
    expect(Number(all(chart, '.bar')[0]!.getAttribute('width'))).toBeCloseTo(
      width * 2,
    );
    expect(seen).toEqual([{ series: 'Sales', visible: false }]);
  });
  it('BARC-A08-F08 isolates and never hides everything', async () => {
    const chart = await legend({ clickMode: 'isolate' });
    await click(chart, 0);
    expect(bars(chart)).toBe(3);
    await click(chart, 0);
    expect(bars(chart)).toBe(6);
    const guarded = await legend(true);
    await click(guarded, 0);
    await click(guarded, 1);
    expect(bars(guarded)).toBe(3);
  });
  it('BARC-A08-F09 highlights the hovered series', async () => {
    const chart = await legend(true);
    await fire(chart, all(chart, 'li')[0]!, new Event('pointerenter'));
    expect(all(chart, '.bar.dim')).toHaveLength(3);
  });
  it('BARC-A08-F11 draws marker shapes', async () => {
    const chart = await legend({ marker: 'circle' });
    expect(all(chart, '.swatch.circle')).toHaveLength(2);
  });
  it('BARC-A08-F14 titles and groups entries', async () => {
    const chart = await legend(
      { title: 'Money' },
      {
        series: [
          { key: 'sales', legendGroup: 'In' },
          { key: 'costs', legendGroup: 'Out' },
        ],
      },
    );
    expect(texts(chart, '.legend-title')).toEqual(['Money']);
    expect(texts(chart, '.legend-group')).toEqual(['In', 'Out']);
  });
  it('BARC-A09-F02 opens on click and closes outside', async () => {
    const chart = await tooltip({ trigger: 'click' });
    expect(all(chart, '.tooltip')).toHaveLength(0);
    await fire(chart, all(chart, '.bar')[0]!, new Event('click'));
    expect(all(chart, '.tooltip')).toHaveLength(1);
    await fire(chart, all(chart, 'svg')[0]!, new Event('click'));
    expect(all(chart, '.tooltip')).toHaveLength(0);
  });
  it('BARC-A09-F05 follows the legend and can list hidden series', async () => {
    const hidden = await tooltip({ showMarkers: false });
    hidden.hideSeries('costs');
    await fire(hidden, all(hidden, '.bar')[0]!, new Event('pointerenter'));
    expect(all(hidden, '.tooltip-row')).toHaveLength(1);
    expect(all(hidden, '.tooltip .swatch')).toHaveLength(0);
    hidden.tooltipOptions = { includeHidden: true };
    await hidden.updateComplete;
    expect(all(hidden, '.tooltip-row')).toHaveLength(2);
  });
  it('BARC-A09-F06 sorts the rows', async () => {
    const chart = await tooltip({ sort: 'asc' });
    expect(texts(chart, '.tooltip-row')[0]).toContain('costs');
  });
  it('BARC-A09-F14 adds total and percentages', async () => {
    const chart = await tooltip({ showTotal: true, showPercent: true });
    expect(texts(chart, '.tooltip-total')).toEqual(['Total: 60']);
    expect(texts(chart, '.tooltip-row')[0]).toContain('(67%)');
  });
  it('BARC-A02-F20 shares one stack-aware tooltip', async () => {
    const chart = await tooltip({ showTotal: true }, { stacked: true });
    expect(all(chart, '.tooltip-row')).toHaveLength(2);
    expect(texts(chart, '.tooltip-total')).toEqual(['Total: 60']);
  });
  it('BARC-A09-F15 shows signs', async () => {
    const chart = await tooltip({ signDisplay: 'always' });
    expect(texts(chart, '.tooltip-row')[0]).toContain('+40');
  });
  it('BARC-A09-F16 draws a crosshair', async () => {
    const chart = await tooltip({ crosshair: true });
    expect(all(chart, '.crosshair')).toHaveLength(1);
  });
});
