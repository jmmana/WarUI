import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarLineChart } from './war-line-chart.js';
import './war-line-chart.js';
import { contrastRatio, themes } from '@warlockcode/warui-themes';
import {
  assignSlots,
  monotonePath,
  niceDomain,
  readField,
  toNumber,
} from './line-chart-core.js';

const sales = [
  { month: 'Jan', net: 40, cost: 20 },
  { month: 'Feb', net: 80, cost: null },
  { month: 'Mar', net: 60, cost: 50 },
  { month: 'Apr', net: 90, cost: 35 },
];
const two = [
  { yField: 'net', name: 'Net' },
  { yField: 'cost', name: 'Cost' },
];

async function mount(props: Partial<WarLineChart> = {}): Promise<WarLineChart> {
  const chart = document.createElement('war-line-chart');
  Object.assign(chart, {
    data: sales,
    categoryKey: 'month',
    valueKey: 'net',
    width: 600,
    label: 'Net sales',
    ...props,
  });
  document.body.append(chart);
  await chart.updateComplete;
  return chart;
}
const q = (c: WarLineChart, sel: string) => [
  ...c.shadowRoot!.querySelectorAll<SVGElement>(sel),
];

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('LINE-A26-F06 web component', () => {
  it('registers once and renders in a shadow root', async () => {
    const chart = await mount();
    expect(customElements.get('war-line-chart')).toBeDefined();
    expect(chart.shadowRoot!.querySelector('svg')).not.toBeNull();
    expect(() =>
      customElements.define('war-line-chart', class extends HTMLElement {}),
    ).toThrow();
  });
  it('reflects attribute and property changes', async () => {
    const chart = await mount({ series: [] });
    chart.setAttribute('series', JSON.stringify(two));
    await chart.updateComplete;
    expect(q(chart, '.series')).toHaveLength(2);
    chart.series = [two[0]!];
    await chart.updateComplete;
    expect(q(chart, '.series')).toHaveLength(1);
  });
  it('exposes documented parts', async () => {
    const chart = await mount();
    for (const part of ['svg', 'line', 'axis', 'legend'])
      expect(
        chart.shadowRoot!.querySelector(`[part~="${part}"]`),
        part,
      ).not.toBeNull();
    chart.dispatchEvent(new Event('x'));
    chart.setActive(1);
  });
  it('releases the resize observer when disconnected', async () => {
    const disconnect = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect = disconnect;
      },
    );
    const chart = await mount();
    chart.remove();
    expect(disconnect).toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});

describe('data and series (A01)', () => {
  it('F03 binds string field names; a missing field is missing, not 0', async () => {
    const chart = await mount({
      data: [{ d: 'a', v: 1 }, { d: 'b' }, { d: 'c', v: 3 }],
      categoryKey: 'd',
      valueKey: 'v',
    });
    expect(q(chart, '.marker')).toHaveLength(2);
    expect(q(chart, 'path.line')[0]!.getAttribute('d')).toMatch(/M[^M]+M/);
  });
  it('F03 switching fields keeps the data reference', async () => {
    const data = [...sales];
    const chart = await mount({ data });
    chart.valueKey = 'cost';
    await chart.updateComplete;
    expect(chart.data).toBe(data);
    expect(q(chart, '.marker')).toHaveLength(3);
  });
  it('F03 a field present on no record raises an issue', async () => {
    const chart = await mount({ valueKey: 'nope' });
    expect(chart.issues.some((i) => i.code === 'missing-field')).toBe(true);
  });
  it('F03 readField resolves own properties only', () => {
    expect(readField({ a: { b: 2 } }, 'a.b')).toBe(2);
    expect(readField({}, 'toString')).toBeUndefined();
  });
  it('F04 series without data inherit; own data overrides that series only', async () => {
    const chart = await mount({
      series: [
        { yField: 'net' },
        {
          id: 'own',
          yField: 'v',
          data: [
            { month: 'Jan', v: 5 },
            { month: 'Feb', v: 6 },
          ],
        },
      ],
    });
    expect(q(chart, '[data-series="net"] .marker')).toHaveLength(4);
    expect(q(chart, '[data-series="own"] .marker')).toHaveLength(2);
  });
  it('F04 shared data is parsed once for all series', async () => {
    const chart = await mount({
      series: [{ yField: 'net' }, { yField: 'cost' }],
    });
    expect(chart.parseCount).toBe(1);
    chart.setActive(2);
    await chart.updateComplete;
    expect(chart.parseCount).toBe(1);
  });
  it('F04 a duplicate id raises a diagnostic', async () => {
    const chart = await mount({
      series: [
        { id: 'a', yField: 'net' },
        { id: 'a', yField: 'cost' },
      ],
    });
    expect(chart.issues.some((i) => i.code === 'duplicate-id')).toBe(true);
  });
  it('F04 accepts the bar-chart series shape (key, label)', async () => {
    const chart = await mount({
      series: [
        { key: 'net', label: 'Net' },
        { key: 'cost', label: 'Cost' },
      ],
    });
    expect(q(chart, '.legend li').map((l) => l.textContent.trim())).toEqual([
      'Net',
      'Cost',
    ]);
  });
  it('F08 gap breaks the line, connect bridges it, zero drops it', async () => {
    const s = [{ yField: 'cost' }];
    const gap = await mount({ series: s });
    expect(q(gap, 'path.line')[0]!.getAttribute('d')!.match(/M/g)).toHaveLength(
      2,
    );
    const connect = await mount({ series: s, missing: 'connect' });
    expect(
      q(connect, 'path.line').at(-1)!.getAttribute('d')!.match(/M/g),
    ).toHaveLength(1);
    const zero = await mount({ series: s, missing: 'zero' });
    expect(zero.getAxis('y').getDomain()[0]).toBe(0);
    expect(q(zero, '.marker')).toHaveLength(3);
  });
  it('F08 missing points leave the y domain unless zero', async () => {
    const chart = await mount({
      data: [
        { month: 'a', net: 50 },
        { month: 'b', net: null },
        { month: 'c', net: 70 },
      ],
    });
    const [lo, hi] = chart.getAxis('y').getDomain() as [number, number];
    expect(lo).toBeGreaterThan(0);
    expect(hi).toBeGreaterThanOrEqual(70);
  });
  it('F08 treats undefined, absent, NaN and text as missing', () => {
    for (const v of [null, undefined, NaN, Infinity, 'abc', ''])
      expect(toNumber(v)).toBeNull();
    expect(toNumber('12')).toBe(12);
  });
  it('F08 a record with no category is skipped with an issue', async () => {
    const chart = await mount({ data: [{ month: 'a', net: 1 }, { net: 2 }] });
    expect(chart.categories).toEqual(['a']);
    expect(chart.issues.some((i) => i.code === 'missing-category')).toBe(true);
  });
});

describe('color (A02-F04)', () => {
  it('an explicit color overrides the palette', async () => {
    const chart = await mount({
      series: [
        { yField: 'net', color: 'var(--war-color-danger)' },
        { yField: 'cost' },
      ],
    });
    expect(q(chart, 'path.line')[0]!.getAttribute('stroke')).toBe(
      'var(--war-color-danger)',
    );
    expect(q(chart, 'path.line')[1]!.getAttribute('stroke')).toBe(
      'var(--war-linechart-series-1)',
    );
  });
  it('skips palette colors claimed by an explicit series', () => {
    expect(
      assignSlots(
        ['a', 'b'],
        ['var(--war-color-primary)', undefined],
        'default',
        'byIndex',
      ),
    ).toEqual([null, 1]);
  });
  it('byId is stable when other series come and go', () => {
    const one = assignSlots(['x'], [undefined], 'default', 'byId')[0];
    const many = assignSlots(
      ['q', 'x', 'z'],
      [undefined, undefined, undefined],
      'default',
      'byId',
    )[1];
    expect(many).toBe(one);
  });
  it('cycles when there are more series than colors', () => {
    const slots = assignSlots(
      Array.from({ length: 10 }, (_, i) => `s${i}`),
      Array(10).fill(undefined),
      'default',
      'byIndex',
    );
    expect(slots[8]).toBe(slots[0]);
  });
});

describe('rendering', () => {
  it('A03-F04 monotone stays within adjacent values and hits every point', () => {
    const pts = [0, 10, 11, 50, 50, 0].map((y, i) => ({ x: i * 20, y }));
    const d = monotonePath(pts);
    const nums = d.replace(/[MC]/g, ' ').trim().split(/\s+/).map(Number);
    // segments: first M x y, then 6 numbers per C
    for (let i = 0; i < pts.length - 1; i++) {
      const [, y1, , y2, x, y] = nums.slice(2 + i * 6, 8 + i * 6) as [
        number,
        number,
        number,
        number,
        number,
        number,
      ];
      const lo = Math.min(pts[i]!.y, pts[i + 1]!.y);
      const hi = Math.max(pts[i]!.y, pts[i + 1]!.y);
      expect(x).toBe(pts[i + 1]!.x);
      expect(y).toBe(pts[i + 1]!.y);
      expect(y1).toBeGreaterThanOrEqual(lo);
      expect(y1).toBeLessThanOrEqual(hi);
      expect(y2).toBeGreaterThanOrEqual(lo);
      expect(y2).toBeLessThanOrEqual(hi);
    }
  });
  it('A03-F04 two points equal a straight segment', async () => {
    const chart = await mount({ data: sales.slice(0, 2), curve: 'monotoneX' });
    expect(q(chart, 'path.line')[0]!.getAttribute('d')).not.toContain('C');
  });
  it('A03-F04 curve option draws cubic segments', async () => {
    const chart = await mount({ curve: 'monotoneX' });
    expect(q(chart, 'path.line')[0]!.getAttribute('d')).toContain('C');
  });
  it('A05-F01 markers: count, hide, per-series override, no geometry change, circle default', async () => {
    const chart = await mount({
      series: [
        { yField: 'net', id: 'n' },
        { yField: 'cost', id: 'c' },
      ],
    });
    expect(q(chart, '.marker:not(.active-marker)')).toHaveLength(7);
    expect(q(chart, '.marker')[0]!.tagName.toLowerCase()).toBe('circle');
    const d = q(chart, 'path.line')[0]!.getAttribute('d');
    chart.markers = { visible: false };
    await chart.updateComplete;
    expect(q(chart, '.marker')).toHaveLength(0);
    expect(q(chart, 'path.line')[0]!.getAttribute('d')).toBe(d);
    chart.series = [
      { yField: 'net', id: 'n', markers: { visible: true } },
      { yField: 'cost', id: 'c' },
    ];
    await chart.updateComplete;
    expect(q(chart, '[data-series="n"] .marker')).toHaveLength(4);
    expect(q(chart, '[data-series="c"] .marker')).toHaveLength(0);
  });
  it('A17-F02 animation false and enabled:false are identical and still fire events with duration 0', async () => {
    for (const animation of [false, { enabled: false }] as const) {
      const chart = document.createElement('war-line-chart');
      const events: number[] = [];
      chart.addEventListener('war-animation-start', (e) =>
        events.push((e as CustomEvent<{ duration: number }>).detail.duration),
      );
      chart.addEventListener('war-animation-end', (e) =>
        events.push((e as CustomEvent<{ duration: number }>).detail.duration),
      );
      Object.assign(chart, {
        data: sales,
        categoryKey: 'month',
        valueKey: 'net',
        animation,
        width: 600,
      });
      document.body.append(chart);
      await chart.updateComplete;
      expect(events).toEqual([0, 0]);
      expect(q(chart, 'path.line.draw')).toHaveLength(0);
    }
  });
  it('A17-F02 animation on draws the line and toggling keeps the data', async () => {
    const raf = vi.spyOn(globalThis, 'requestAnimationFrame');
    const chart = await mount();
    expect(q(chart, 'path.line.draw')).toHaveLength(1);
    chart.animation = false;
    await chart.updateComplete;
    expect(q(chart, 'path.line.draw')).toHaveLength(0);
    expect(chart.categories).toHaveLength(4);
    expect(raf).not.toHaveBeenCalled();
  });
});

describe('axes (A06, A07)', () => {
  it('A06-F01 domain covers every finite value and is non-zero for equal values', () => {
    const d = niceDomain([120, 980, NaN, Infinity]);
    expect(d.min).toBeLessThanOrEqual(120);
    expect(d.max).toBeGreaterThanOrEqual(980);
    const flat = niceDomain([5, 5, 5]);
    expect(flat.max).toBeGreaterThan(flat.min);
    expect(niceDomain([-5, -2]).max).toBeGreaterThanOrEqual(-2);
  });
  it('A06-F01 getAxis("y").getDomain matches the rendered extent; hidden series are excluded', async () => {
    const chart = await mount({
      series: [
        { yField: 'net', id: 'n' },
        {
          yField: 'big',
          id: 'b',
          data: [{ month: 'Jan', big: 5000 }],
          visible: false,
        },
      ],
    });
    const [lo, hi] = chart.getAxis('y').getDomain() as [number, number];
    expect(hi).toBeLessThan(5000);
    const ticks = q(chart, '.axis-y text').map((t) =>
      Number(t.textContent.replace(/,/g, '')),
    );
    expect(ticks[0]).toBe(lo);
    expect(ticks.at(-1)).toBe(hi);
  });
  it('A06-F01 min and max are honoured exactly', async () => {
    const chart = await mount({ yAxis: { min: 0, max: 200 } });
    expect(chart.getAxis('y').getDomain()).toEqual([0, 200]);
  });
  it('A06-F06 category order follows the setting and explicit empty slots leave a gap', async () => {
    const chart = await mount({ xAxis: { categoryOrder: 'desc' } });
    expect(chart.categories).toEqual(['Mar', 'Jan', 'Feb', 'Apr']);
    chart.xAxis = { categoryOrder: ['Jan', 'Feb', 'Extra', 'Mar'] };
    await chart.updateComplete;
    expect(chart.categories).toEqual(['Jan', 'Feb', 'Extra', 'Mar']);
    expect(
      q(chart, 'path.line')[0]!.getAttribute('d')!.match(/M/g)!.length,
    ).toBeGreaterThan(1);
  });
  it('A06-F06 duplicate categories merge with an issue', async () => {
    const chart = await mount({
      data: [
        { month: 'a', net: 1 },
        { month: 'a', net: 2 },
      ],
    });
    expect(chart.categories).toEqual(['a']);
    expect(chart.issues.some((i) => i.code === 'duplicate-category')).toBe(
      true,
    );
  });
  it('A06-F06 edge placement puts the first point at the left and the last at the right', async () => {
    const chart = await mount({ xAxis: { placement: 'edge' } });
    const marks = q(chart, '.marker');
    const xs = marks.map((m) => Number(m.getAttribute('cx')));
    const axis = chart.shadowRoot!.querySelector('.axis-x .axis-line')!;
    expect(xs[0]).toBe(Number(axis.getAttribute('x1')));
    expect(xs.at(-1)).toBe(Number(axis.getAttribute('x2')));
    chart.xAxis = { placement: 'between' };
    await chart.updateComplete;
    expect(Number(q(chart, '.marker')[0]!.getAttribute('cx'))).toBeGreaterThan(
      xs[0]!,
    );
  });
  it('A07-F05 tick formatter gets (value, index, ticks), keeps positions, falls back on errors', async () => {
    const chart = await mount();
    const before = q(chart, '.axis-y text').map((t) => t.getAttribute('y'));
    const formatter = vi.fn<
      (v: number, index: number, ticks: readonly number[]) => string
    >((v) => `$${v}`);
    chart.yAxis = { labels: { formatter } };
    await chart.updateComplete;
    expect(q(chart, '.axis-y text')[0]!.textContent).toMatch(/^\$/);
    expect(formatter.mock.calls[0]).toHaveLength(3);
    expect(Array.isArray(formatter.mock.calls[0]![2])).toBe(true);
    expect(q(chart, '.axis-y text').map((t) => t.getAttribute('y'))).toEqual(
      before,
    );
    chart.yAxis = {
      labels: {
        formatter: () => {
          throw new Error('x');
        },
      },
    };
    await chart.updateComplete;
    expect(q(chart, '.axis-y text')[0]!.textContent).toMatch(/^\d/);
    chart.yAxis = { labels: { formatter: () => 5 } };
    await chart.updateComplete;
    expect(q(chart, '.axis-y text')[0]!.textContent).toBe('5');
  });
  it('A07-F05 prefix, suffix and locale apply', async () => {
    const chart = await mount({
      data: [
        { month: 'a', net: 1000 },
        { month: 'b', net: 3000 },
      ],
      locale: 'de',
      yAxis: { labels: { suffix: ' €' } },
    });
    expect(
      q(chart, '.axis-y text').some((t) => /\d\.\d{3} €/.test(t.textContent)),
    ).toBe(true);
  });
  it('A07-F09 rotation anchors the label end at the tick and grows the margin', async () => {
    const flat = await mount();
    const flatBottom = Number(
      flat.shadowRoot!.querySelector('.axis-x .axis-line')!.getAttribute('y1'),
    );
    const chart = await mount({ xAxis: { labels: { rotation: -45 } } });
    const label = q(chart, '.axis-x text')[0]!;
    expect(label.getAttribute('text-anchor')).toBe('end');
    expect(label.getAttribute('transform')).toBe(
      `rotate(-45 ${label.getAttribute('x')} ${label.getAttribute('y')})`,
    );
    expect(
      Number(
        chart
          .shadowRoot!.querySelector('.axis-x .axis-line')!
          .getAttribute('y1'),
      ),
    ).toBeLessThan(flatBottom);
    expect(
      q(
        await mount({ xAxis: { labels: { rotation: 0 } } }),
        '.axis-x text',
      )[0]!.getAttribute('text-anchor'),
    ).toBe('middle');
    expect(
      q(
        await mount({ xAxis: { labels: { rotation: 90 } } }),
        '.axis-x text',
      )[0]!.getAttribute('text-anchor'),
    ).toBe('start');
  });
  it('A07-F15 horizontal dashed gridlines sit on the ticks; vertical are off; themable; above layer ignores pointer', async () => {
    const chart = await mount();
    const grid = q(chart, '[data-grid="y"] line');
    const ticks = q(chart, '.axis-y text');
    expect(grid).toHaveLength(ticks.length);
    expect(q(chart, '[data-grid="x"]')).toHaveLength(0);
    grid.forEach((g, i) =>
      expect(
        Math.abs(
          Number(g.getAttribute('y1')) - Number(ticks[i]!.getAttribute('y')),
        ),
      ).toBeLessThanOrEqual(0.5),
    );
    expect(grid[0]!.getAttribute('stroke-dasharray')).toBe('4 4');
    expect(Number(grid[0]!.getAttribute('y1')) % 1).toBe(0.5);
    chart.yAxis = { grid: { visible: false } };
    chart.xAxis = {
      grid: { visible: true, dash: '1 2', layer: 'above', opacity: 0.5 },
    };
    await chart.updateComplete;
    expect(q(chart, '[data-grid="y"]')).toHaveLength(0);
    expect(q(chart, '[data-grid="x"].grid-above')).toHaveLength(1);
    expect(q(chart, '[data-grid="x"] line')[0]!.getAttribute('opacity')).toBe(
      '0.5',
    );
  });
});

describe('tooltip (A08)', () => {
  const hover = async (chart: WarLineChart, index = 1) => {
    chart.setActive(index);
    await chart.updateComplete;
  };
  it('F04 shared tooltip: header once, one row per visible series, hidden excluded, no-data placeholder', async () => {
    const chart = await mount({
      series: [
        { yField: 'net', name: 'Net' },
        { yField: 'cost', name: 'Cost' },
        { yField: 'net', id: 'h', name: 'Hid', visible: false },
      ],
    });
    await hover(chart, 1);
    const tip = chart.shadowRoot!.querySelector('.tooltip')!;
    expect(tip.querySelectorAll('b')).toHaveLength(1);
    expect(tip.querySelector('b')!.textContent).toBe('Feb');
    const rows = [...tip.querySelectorAll('.row')];
    expect(rows).toHaveLength(2);
    expect(rows[1]!.querySelector('.value')!.textContent).toBe('—');
  });
  it('F04 pointer move over the plot shows the nearest category; leaving hides it', async () => {
    const chart = await mount();
    const svgEl = chart.shadowRoot!.querySelector('svg')!;
    svgEl.getBoundingClientRect = () => ({
      left: 0,
      top: 0,
      width: 600,
      height: 320,
      right: 600,
      bottom: 320,
      x: 0,
      y: 0,
      toJSON() {},
    });
    svgEl.dispatchEvent(new MouseEvent('pointermove', { clientX: 580 }));
    await chart.updateComplete;
    expect(chart.shadowRoot!.querySelector('.tooltip b')!.textContent).toBe(
      'Apr',
    );
    svgEl.dispatchEvent(new Event('pointerleave'));
    await chart.updateComplete;
    expect(chart.shadowRoot!.querySelector('.tooltip')).toBeNull();
  });
  it('F04 mode none shows no tooltip', async () => {
    const chart = await mount({ tooltip: { mode: 'none' } });
    await hover(chart);
    expect(chart.shadowRoot!.querySelector('.tooltip')).toBeNull();
  });
  it('F05 uses the axis formatters by default and the overrides when set; null uses the placeholder', async () => {
    const chart = await mount({
      series: [
        { yField: 'net', name: 'Net' },
        { yField: 'cost', name: 'Cost' },
      ],
      yAxis: { labels: { prefix: '$' } },
    });
    await hover(chart, 0);
    expect(
      chart.shadowRoot!.querySelector('.tooltip .value')!.textContent,
    ).toBe('$40');
    const fmt = vi.fn(
      (v: number, p: unknown, s: { name: string }) =>
        `${v} units ${s.name} ${(p as { category: string }).category}`,
    );
    chart.tooltip = {
      valueFormatter: fmt,
      xFormatter: (c) => `Month ${c}`,
      placeholder: 'n/a',
    };
    await hover(chart, 1);
    const tip = chart.shadowRoot!.querySelector('.tooltip')!;
    expect(tip.querySelector('b')!.textContent).toBe('Month Feb');
    expect(tip.querySelector('.value')!.textContent).toBe('80 units Net Feb');
    expect(tip.querySelectorAll('.value')[1]!.textContent).toBe('n/a');
    expect(tip.textContent).not.toContain('NaN');
  });
  it('F05 a locale change reformats without new data', async () => {
    const chart = await mount({
      data: [{ month: 'a', net: 1234.5 }],
      yAxis: { labels: { decimals: 1 } },
    });
    await hover(chart, 0);
    expect(
      chart.shadowRoot!.querySelector('.tooltip .value')!.textContent,
    ).toBe('1,234.5');
    chart.locale = 'de';
    await chart.updateComplete;
    expect(
      chart.shadowRoot!.querySelector('.tooltip .value')!.textContent,
    ).toBe('1.234,5');
  });
});

describe('legend (A09-F01)', () => {
  it('one entry per series with the resolved color; falls back to Series N', async () => {
    const chart = await mount({
      series: [
        { yField: 'net', color: 'var(--war-color-danger)' },
        { yField: 'cost' },
      ],
    });
    const items = q(chart, '.legend li');
    expect(items).toHaveLength(2);
    expect(items.map((i) => i.textContent.trim())).toEqual([
      'Series 1',
      'Series 2',
    ]);
    expect(
      items[0]!.querySelector<HTMLElement>('.swatch')!.style.background,
    ).toBe('var(--war-color-danger)');
  });
  it('hiding the legend removes it and gives the plot the space', async () => {
    const chart = await mount({ series: two, height: 300 });
    const h = Number(
      chart.shadowRoot!.querySelector('svg')!.getAttribute('height'),
    );
    chart.legend = false;
    await chart.updateComplete;
    expect(chart.shadowRoot!.querySelector('.legend')).toBeNull();
    expect(
      Number(chart.shadowRoot!.querySelector('svg')!.getAttribute('height')),
    ).toBeGreaterThan(h);
  });
  it('legend.visible false also hides it', async () => {
    const chart = await mount({ series: two, legend: { visible: false } });
    expect(chart.shadowRoot!.querySelector('.legend')).toBeNull();
  });
});

describe('layout (A18)', () => {
  let callback: ResizeObserverCallback;
  const stub = () =>
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(cb: ResizeObserverCallback) {
          callback = cb;
        }
        observe() {}
        disconnect() {
          callback = () => {};
        }
      },
    );
  const resize = (chart: WarLineChart, width: number, height = 200) =>
    callback(
      [{ contentRect: { width, height } } as ResizeObserverEntry],
      {} as ResizeObserver,
    );
  afterEach(() => vi.unstubAllGlobals());

  it('F02/F03 fills the parent content box and reports old and new size', async () => {
    stub();
    const chart = await mount({ width: 'auto' });
    const onResize = vi.fn<(detail: unknown) => void>();
    chart.addEventListener('war-resize', (e) =>
      onResize((e as CustomEvent<unknown>).detail),
    );
    resize(chart, 480);
    await chart.updateComplete;
    expect(chart.shadowRoot!.querySelector('svg')!.getAttribute('width')).toBe(
      '480',
    );
    expect(onResize).toHaveBeenCalledWith({
      oldSize: { width: 0, height: 0 },
      size: { width: 480, height: 200 },
    });
    resize(chart, 480);
    expect(onResize).toHaveBeenCalledTimes(1);
  });
  it('F02 height 100% follows the parent; auto uses the default, never 0', async () => {
    stub();
    const chart = await mount({ width: '100%', height: '100%' });
    resize(chart, 400, 250);
    await chart.updateComplete;
    expect(chart.hasAttribute('data-fill-height')).toBe(true);
    expect(
      Number(chart.shadowRoot!.querySelector('svg')!.getAttribute('height')) +
        28,
    ).toBe(250);
    chart.height = 'auto';
    await chart.updateComplete;
    expect(
      Number(chart.shadowRoot!.querySelector('svg')!.getAttribute('height')),
    ).toBeGreaterThan(100);
  });
  it('F03 no callbacks after removal; autoResize false stops observing', async () => {
    stub();
    const chart = await mount({ width: 'auto' });
    chart.autoResize = false;
    await chart.updateComplete;
    resize(chart, 123);
    await chart.updateComplete;
    expect(
      chart.shadowRoot!.querySelector('svg')!.getAttribute('width'),
    ).not.toBe('123');
  });
  it('F03 a fixed width ignores the parent', async () => {
    stub();
    const chart = await mount({ width: 300 });
    resize(chart, 900);
    await chart.updateComplete;
    expect(chart.shadowRoot!.querySelector('svg')!.getAttribute('width')).toBe(
      '300',
    );
  });
});

describe('theme (A19-F03)', () => {
  it('accepts light and dark, drives the shared theme attribute and keeps the layout', async () => {
    const chart = await mount({ theme: 'light' });
    expect(chart.getAttribute('data-war-theme')).toBe('light');
    const layout = () =>
      chart
        .shadowRoot!.querySelector('svg')!
        .innerHTML.replace(/stroke="[^"]*"/g, '');
    const before = layout();
    chart.theme = 'dark';
    await chart.updateComplete;
    expect(chart.getAttribute('theme')).toBe('dark');
    expect(chart.getAttribute('data-war-theme')).toBe('dark');
    expect(layout()).toBe(before);
    chart.theme = 'auto';
    await chart.updateComplete;
    expect(chart.hasAttribute('data-war-theme')).toBe(false);
  });
  it('draws only with theme tokens, never color literals', async () => {
    const { LINE_PALETTES } = await import('./line-chart-core.js');
    for (const colors of Object.values(LINE_PALETTES)) {
      expect(colors.length).toBeGreaterThanOrEqual(8);
      for (const c of colors) expect(c).toMatch(/var\(--war-color-/);
    }
    const { lineChartThemeCss } = await import('./line-chart-styles.js');
    expect(lineChartThemeCss).toContain('--war-linechart-series-8');
  });
  it('text meets 4.5:1 and series colors 3:1 against the surface in both themes', () => {
    for (const name of ['light', 'dark'] as const) {
      const t = themes[name] as Record<string, string>;
      const ratio = (k: string) => contrastRatio(t[k]!, t.surface!) ?? 0;
      expect(ratio('on-surface'), `${name} text`).toBeGreaterThanOrEqual(4.5);
      expect(ratio('border'), `${name} axis`).toBeGreaterThanOrEqual(3);
      for (const k of [
        'primary',
        'secondary',
        'success',
        'warning',
        'danger',
        'info',
      ])
        expect(ratio(k), `${name} ${k}`).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('accessibility (A20-F01)', () => {
  it('names the chart from label; role img when not interactive, group otherwise', async () => {
    const chart = await mount({ tooltip: { mode: 'none' } });
    const el = chart.shadowRoot!.querySelector('svg')!;
    expect(el.getAttribute('aria-label')).toBe('Net sales');
    expect(el.getAttribute('role')).toBe('img');
    expect(el.hasAttribute('tabindex')).toBe(false);
    chart.tooltip = undefined;
    await chart.updateComplete;
    expect(el.getAttribute('role')).toBe('group');
    expect(el.getAttribute('tabindex')).toBe('0');
    chart.accessibility = { role: 'figure' };
    await chart.updateComplete;
    expect(el.getAttribute('role')).toBe('figure');
  });
  it('label precedence: accessibility.label, then labelledBy, then title/label', async () => {
    const heading = document.createElement('h2');
    heading.id = 'h';
    heading.textContent = 'From heading';
    document.body.append(heading);
    const chart = await mount({
      label: 'Plain',
      accessibility: { labelledBy: 'h' },
    });
    const el = () =>
      chart.shadowRoot!.querySelector('svg')!.getAttribute('aria-label');
    expect(el()).toBe('From heading');
    chart.accessibility = { labelledBy: 'h', label: 'Explicit' };
    await chart.updateComplete;
    expect(el()).toBe('Explicit');
    chart.accessibility = undefined;
    chart.setAttribute('title', 'Titled');
    await chart.updateComplete;
    expect(el()).toBe('Titled');
  });
  it('warns with missing-name when nothing names it', async () => {
    const chart = document.createElement('war-line-chart');
    const warn = vi.fn<(detail: unknown) => void>();
    chart.addEventListener('war-a11y-warning', (e) =>
      warn((e as CustomEvent<unknown>).detail),
    );
    Object.assign(chart, {
      data: sales,
      categoryKey: 'month',
      valueKey: 'net',
      width: 600,
    });
    document.body.append(chart);
    await chart.updateComplete;
    expect(warn).toHaveBeenCalledWith({ code: 'missing-name' });
    expect(
      chart.shadowRoot!.querySelector('svg')!.getAttribute('aria-label'),
    ).toBeTruthy();
  });
  it('decorative primitives are aria-hidden and a data table is available', async () => {
    const chart = await mount({ series: two });
    for (const sel of ['.grid', '.axis-x', '.series'])
      q(chart, sel).forEach((n) =>
        expect(n.getAttribute('aria-hidden')).toBe('true'),
      );
    q(chart, '.axis-y').forEach((n) =>
      expect(n.getAttribute('role')).toBe('img'),
    );
    const rows = chart.shadowRoot!.querySelectorAll('table tbody tr');
    expect(rows).toHaveLength(4);
    expect(rows[1]!.textContent).toContain('—');
  });
  it('keyboard: arrows move the tooltip, a live region announces, Escape closes; one tab stop', async () => {
    const chart = await mount({ series: two });
    const el = chart.shadowRoot!.querySelector('svg')!;
    const key = async (k: string) => {
      el.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: k,
          bubbles: true,
          cancelable: true,
        }),
      );
      await chart.updateComplete;
    };
    await key('ArrowRight');
    expect(chart.shadowRoot!.querySelector('.tooltip b')!.textContent).toBe(
      'Jan',
    );
    await key('End');
    expect(chart.shadowRoot!.querySelector('.tooltip b')!.textContent).toBe(
      'Apr',
    );
    await key('ArrowLeft');
    expect(chart.shadowRoot!.querySelector('.tooltip b')!.textContent).toBe(
      'Mar',
    );
    expect(
      chart.shadowRoot!.querySelector('[role="status"]')!.textContent,
    ).toContain('Mar');
    await key('Home');
    expect(chart.shadowRoot!.querySelector('.tooltip b')!.textContent).toBe(
      'Jan',
    );
    await key('Escape');
    expect(chart.shadowRoot!.querySelector('.tooltip')).toBeNull();
    expect(chart.shadowRoot!.querySelectorAll('[tabindex="0"]')).toHaveLength(
      1,
    );
  });
  it('accessibility.enabled false hides the chart from assistive technology', async () => {
    const chart = await mount({ accessibility: { enabled: false } });
    expect(
      chart.shadowRoot!.querySelector('svg')!.getAttribute('aria-hidden'),
    ).toBe('true');
  });
});
