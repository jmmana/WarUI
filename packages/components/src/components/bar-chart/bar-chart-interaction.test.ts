import { afterEach, describe, expect, it, vi } from 'vitest';
import { all, fire, mount, num, texts, two } from './bar-chart-test-kit.js';
import type { WarBarChart } from './war-bar-chart.js';

afterEach(() => document.body.replaceChildren());

const bar = (chart: WarBarChart, i = 0) => all(chart, '.bar')[i]!;
const listen = (chart: WarBarChart, name: string) => {
  const spy = vi.fn();
  chart.addEventListener(name, (e) => {
    spy((e as CustomEvent<unknown>).detail);
  });
  return spy;
};
const hovered = async (hover: object) => {
  const chart = await mount({ series: two, hover });
  await fire(chart, bar(chart), new Event('pointerenter'));
  return chart;
};

describe('war-bar-chart interaction, access, layout and color', () => {
  it('BARC-A10-F02 dims others, or not', async () => {
    const dimmed = await hovered({ dimOpacity: 0.2 });
    expect(all(dimmed, '.bar.dim')).toHaveLength(5);
    expect(all(dimmed, 'svg')[0]!.getAttribute('style')).toContain('0.2');
    expect(all(await hovered({ dimOthers: false }), '.dim')).toHaveLength(0);
  });
  it('BARC-A10-F03 scopes the hover', async () => {
    expect(all(await hovered({ scope: 'series' }), '.dim')).toHaveLength(3);
    expect(all(await hovered({ scope: 'category' }), '.dim')).toHaveLength(4);
  });
  it.each([
    ['BARC-A10-F05', 'click', 'war-bar-click'],
    ['BARC-A10-F06', 'dblclick', 'war-bar-dblclick'],
    ['BARC-A10-F07', 'contextmenu', 'war-bar-contextmenu'],
    ['BARC-A10-F08', 'pointerenter', 'war-bar-hover-start'],
    ['BARC-A10-F08', 'pointerleave', 'war-bar-hover-end'],
  ])('%s turns %s into %s', async (_, type, name) => {
    const chart = await mount();
    const spy = listen(chart, name);
    await fire(chart, bar(chart), new Event(type));
    expect(spy).toHaveBeenCalledWith(
      expect.objectContaining({ key: 'Jan|Value', value: 40 }),
    );
  });
  it('BARC-A10-F09 selects one bar and toggles it off', async () => {
    const chart = await mount({ selectionMode: 'single' });
    await fire(chart, bar(chart), new MouseEvent('click'));
    await fire(chart, bar(chart, 1), new MouseEvent('click'));
    expect(chart.selectedKeys).toEqual(['Feb|Value']);
    await fire(chart, bar(chart, 1), new MouseEvent('click'));
    expect(chart.selectedKeys).toEqual([]);
  });
  it('BARC-A10-F11 adds with a modifier', async () => {
    const chart = await mount({ selectionMode: 'multiple' });
    await fire(chart, bar(chart), new MouseEvent('click'));
    await fire(
      chart,
      bar(chart, 1),
      new MouseEvent('click', { metaKey: true }),
    );
    expect(all(chart, '.bar.selected')).toHaveLength(2);
  });
  it('BARC-A10-F15 selects from code', async () => {
    const chart = await mount({ selectionMode: 'multiple' });
    const spy = listen(chart, 'war-selection-change');
    chart.select(['Jan|Value', 'Mar|Value']);
    chart.deselect('Jan|Value');
    chart.clearSelection();
    expect(spy).toHaveBeenCalledTimes(3);
  });
  it('BARC-A17-F07 names bars with a formatter', async () => {
    const chart = await mount({
      barLabelFormatter: (b: { category: string }) => `${b.category} sales`,
    });
    expect(bar(chart).getAttribute('aria-label')).toBe('Jan sales');
  });
  it('BARC-A17-F12 toggles a data table', async () => {
    const chart = await mount({ tableToggle: true });
    await fire(chart, all(chart, '.table-toggle')[0]!, new Event('click'));
    expect(all(chart, 'tbody tr')).toHaveLength(3);
  });
  it('BARC-A17-F13 totals stacks and sorts the table', async () => {
    const chart = await mount({
      series: two,
      stacked: true,
      showDataTable: true,
    });
    expect(texts(chart, 'thead th').at(-1)).toBe('Total');
    const total = all(chart, 'th button')[3]!;
    await fire(chart, total, new Event('click'));
    await fire(chart, total, new Event('click'));
    expect(texts(chart, 'tbody th')[0]).toBe('Feb');
  });
  it('BARC-A17-F15 draws patterns', async () => {
    const chart = await mount({
      series: [two[0], { ...two[1], pattern: 'dots' }],
    });
    expect(all(chart, 'pattern')).toHaveLength(1);
    expect(bar(chart, 1).getAttribute('style')).toContain('url(#');
  });
  it('BARC-A19-F01 reports the measured width', async () => {
    let report: (entries: unknown[]) => void = () => {};
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: typeof report) {
          report = callback;
        }
        observe() {}
        disconnect() {}
      },
    );
    const chart = await mount({ width: undefined });
    const spy = listen(chart, 'war-resize');
    report([{ contentRect: { width: 320 } }]);
    await chart.updateComplete;
    expect(spy).toHaveBeenCalledWith({ width: 320 });
    expect(all(chart, 'svg')[0]!.getAttribute('width')).toBe('320');
    vi.unstubAllGlobals();
  });
  it('BARC-A19-F02 clamps the height', async () => {
    const chart = await mount({ aspectRatio: 10, minHeight: 200 });
    expect(all(chart, 'svg')[0]!.getAttribute('height')).toBe('200');
  });
  it('BARC-A19-F05 turns horizontal below a breakpoint', async () => {
    const chart = await mount({
      width: 300,
      breakpoints: [{ maxWidth: 400, orientation: 'horizontal' }],
    });
    expect(num(bar(chart), 'width')).toBeGreaterThan(num(bar(chart), 'x') / 2);
    expect(num(bar(chart), 'x')).toBe(num(bar(chart, 1), 'x'));
  });
  it('BARC-A19-F10 compacts numbers in narrow charts', async () => {
    const chart = await mount({
      data: [{ month: 'a', sales: 12000 }],
      width: 300,
      compactBelow: 400,
      showValues: true,
    });
    expect(texts(chart, '.value-label')).toEqual(['12K']);
  });
  it('BARC-A15-F02 reads host tokens', async () => {
    const chart = await mount();
    expect(bar(chart).getAttribute('style')).toContain(
      '--war-barchart-bar-fill',
    );
  });
  it('BARC-A15-F06 switches palettes', async () => {
    const chart = await mount({ series: two, palette: 'status' });
    expect(bar(chart, 1).getAttribute('style')).toContain('warning');
  });
  it('BARC-A15-F10 colors by rule', async () => {
    const chart = await mount({
      colorRules: [
        { op: 'between', value: [70, 90], color: 'var(--war-color-info)' },
      ],
    });
    expect(bar(chart, 1).getAttribute('style')).toContain('info');
    expect(bar(chart).getAttribute('style')).not.toContain('info');
  });
  it('BARC-A15-F12 has a negative fill token', async () => {
    const chart = await mount({ data: [{ month: 'a', sales: -1 }] });
    expect(bar(chart).getAttribute('style')).toContain(
      '--war-barchart-bar-fill-negative',
    );
  });
});
