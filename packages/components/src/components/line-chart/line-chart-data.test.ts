import { afterEach, describe, expect, it } from 'vitest';
import type { WarLineChart } from './war-line-chart.js';
import './war-line-chart.js';
import {
  lineChartChanged,
  lineChartParseNumber,
  lineChartParseTime,
  lineChartShape,
  lineChartToCsv,
} from './line-chart-data.js';

async function mount(
  props: Record<string, unknown> = {},
): Promise<WarLineChart> {
  const chart = document.createElement('war-line-chart');
  Object.assign(chart, { width: 600, label: 'Test', ...props });
  document.body.append(chart);
  await chart.updateComplete;
  return chart;
}
const vals = (c: WarLineChart, i = 0) => c.getModel().series[i]!.values;
afterEach(() => (document.body.innerHTML = ''));

describe('line-chart data model', () => {
  it('LINE-A01-F01 flat numbers use the index as x', async () => {
    const c = await mount({ data: [5, 7, 9] });
    expect(c.categories).toEqual(['0', '1', '2']);
    expect(vals(c)).toEqual([5, 7, 9]);
  });
  it('LINE-A01-F02 tuples carry x and y', async () => {
    const c = await mount({
      data: [
        [10, 1],
        [20, 4],
        [35, 2],
      ],
    });
    expect(c.categories).toEqual(['10', '20', '35']);
    expect(vals(c)).toEqual([1, 4, 2]);
  });
  it('LINE-A01-F05 dotted paths and accessor-free nested values', async () => {
    const data = [
      { d: 'a', m: { lat: 3 } },
      { d: 'b', m: { lat: 8 } },
    ];
    const c = await mount({
      data,
      categoryKey: 'd',
      series: [{ yField: 'm.lat' }],
    });
    expect(vals(c)).toEqual([3, 8]);
  });
  it('LINE-A01-F06 number parsing rules', () => {
    expect(lineChartParseNumber('1,234', 'strict')).toBeNull();
    expect(lineChartParseNumber('1,234.5', 'loose')).toBe(1234.5);
    expect(lineChartParseNumber('1.234,5', { locale: 'de' })).toBe(1234.5);
    expect(lineChartParseNumber(true, { booleans: true })).toBe(1);
    expect(lineChartParseNumber(true, 'strict')).toBeNull();
  });
  it('LINE-A01-F07 times from ISO, epoch ms, epoch s and Date', () => {
    const day = '2024-03-01';
    expect(lineChartParseTime('2024-03-01T10:00:00Z')).toBe(day);
    expect(lineChartParseTime(Date.UTC(2024, 2, 1))).toBe(day);
    expect(lineChartParseTime(Date.UTC(2024, 2, 1) / 1000)).toBe(day);
    expect(lineChartParseTime(new Date(Date.UTC(2024, 2, 1)))).toBe(day);
    expect(lineChartParseTime('nope')).toBeUndefined();
  });
  it('LINE-A01-F09 reports NaN, Infinity and unparseable text', () => {
    const s = lineChartShape({
      data: [
        { x: 'a', y: Number.NaN },
        { x: 'b', y: 'abc' },
      ],
      series: [],
      categoryKey: 'x',
      valueKey: 'y',
    });
    expect(s.issues.map((i) => i.code).sort()).toEqual([
      'non-finite',
      'unparseable',
    ]);
  });
  it('LINE-A01-F10 unsorted x: sort, keep or reject', () => {
    const base = { series: [], categoryKey: 'x', valueKey: 'y' };
    const data = [
      { x: 3, y: 1 },
      { x: 1, y: 2 },
      { x: 3, y: 5 },
    ];
    expect(
      lineChartShape({ ...base, data }, { xOrder: 'sort' }).data.map(
        (r) => (r as { x: number }).x,
      ),
    ).toEqual([1, 3, 3]);
    expect(
      lineChartShape({ ...base, data }, { xOrder: 'input' }).data,
    ).toHaveLength(3);
    const rej = lineChartShape({ ...base, data }, { xOrder: 'reject' });
    expect(rej.data).toHaveLength(0);
    expect(rej.issues.map((i) => i.code)).toContain('unsorted-x');
    expect(rej.issues.map((i) => i.code)).toContain('duplicate-x');
  });
  it('LINE-A01-F11 column objects', async () => {
    const c = await mount({
      data: { time: ['a', 'b'], cpu: [1, 2], mem: [3, 4] },
    });
    expect(c.categories).toEqual(['a', 'b']);
    expect(c.getModel().series.map((s) => s.id)).toEqual(['cpu', 'mem']);
    expect(vals(c, 1)).toEqual([3, 4]);
  });
  it('LINE-A01-F12 typed arrays as columns and as a flat series', async () => {
    const c = await mount({
      data: { t: new Float64Array([1, 2, 3]), v: new Int32Array([4, 5, 6]) },
    });
    expect(vals(c)).toEqual([4, 5, 6]);
    const flat = await mount({ data: new Float32Array([1.5, 2.5]) });
    expect(vals(flat)).toEqual([1.5, 2.5]);
  });
  it('LINE-A01-F13 one series per group value', async () => {
    const data = [
      { d: 'Jan', r: 'N', s: 1 },
      { d: 'Jan', r: 'S', s: 2 },
      { d: 'Feb', r: 'N', s: 3 },
      { d: 'Feb', r: 'S', s: 4 },
    ];
    const c = await mount({
      data,
      dataOptions: { groupBy: { by: 'r', x: 'd', y: 's' } },
    });
    expect(c.getModel().series.map((s) => s.name)).toEqual(['N', 'S']);
    expect(vals(c, 1)).toEqual([2, 4]);
  });
  it('LINE-A01-F14 never mutates the caller data and reacts to a new reference', async () => {
    const data = [
      { x: 'a', y: 3 },
      { x: 'b', y: 1 },
    ];
    const snapshot = JSON.stringify(data);
    const c = await mount({
      data,
      categoryKey: 'x',
      valueKey: 'y',
      dataOptions: {
        xOrder: 'sort',
        transforms: [{ type: 'cumulative', field: 'y' }],
      },
    });
    expect(JSON.stringify(data)).toBe(snapshot);
    c.data = [...data, { x: 'c', y: 2 }];
    await c.updateComplete;
    expect(c.categories).toHaveLength(3);
  });
  it('LINE-A01-F15 change detection strategies', () => {
    const a = [1, 2];
    expect(lineChartChanged({ data: a }, { data: [1, 2] })).toBe(true);
    expect(lineChartChanged({ data: a }, { data: [1, 2] }, 'shallow')).toBe(
      false,
    );
    expect(
      lineChartChanged(
        { data: a, version: 1 },
        { data: a, version: 2 },
        'version',
      ),
    ).toBe(true);
    expect(lineChartChanged({ data: a }, { data: [9] }, 'manual')).toBe(false);
  });
  it('LINE-A01-F15 manual invalidation re-reads mutable data', async () => {
    const data = [{ x: 'a', y: 1 }];
    const c = await mount({
      data,
      categoryKey: 'x',
      valueKey: 'y',
      dataOptions: { changeDetection: 'manual' },
    });
    data.push({ x: 'b', y: 2 });
    c.invalidate();
    await c.updateComplete;
    expect(c.categories).toEqual(['a', 'b']);
  });
  it('LINE-A01-F16 records are found by key', async () => {
    const c = await mount({
      data: [
        { id: 'p1', x: 'a', y: 1 },
        { id: 'p2', x: 'b', y: 2 },
      ],
      categoryKey: 'x',
      valueKey: 'y',
      dataOptions: { pointKey: 'id' },
    });
    expect((c.findByKey('p2') as { y: number }).y).toBe(2);
  });
  it('LINE-A01-F17 append, prepend and cap', async () => {
    const c = await mount({
      data: [{ x: 'b', y: 2 }],
      categoryKey: 'x',
      valueKey: 'y',
      dataOptions: { maxPoints: 3 },
    });
    c.appendPoints([
      { x: 'c', y: 3 },
      { x: 'd', y: 4 },
    ]);
    c.prependPoints([{ x: 'a', y: 1 }]);
    await c.updateComplete;
    expect(c.categories).toEqual(['a', 'b', 'c']);
  });
  it('LINE-A01-F18 promise data with loading, error and retry', async () => {
    let fail = true;
    const c = await mount({
      categoryKey: 'x',
      valueKey: 'y',
      source: () =>
        fail
          ? Promise.reject(new Error('x'))
          : Promise.resolve([{ x: 'a', y: 1 }]),
    });
    await new Promise((r) => setTimeout(r, 0));
    await c.updateComplete;
    expect(c.shadowRoot!.querySelector('[role=alert]')).not.toBeNull();
    fail = false;
    await c.reload();
    await c.updateComplete;
    expect(c.shadowRoot!.querySelector('[role=alert]')).toBeNull();
    expect(c.categories).toEqual(['a']);
  });
  it('LINE-A01-F19 the loader gets the resolution', async () => {
    let seen = 0;
    await mount({
      categoryKey: 'x',
      valueKey: 'y',
      source: (c: { resolution: number }) => {
        seen = c.resolution;
        return [];
      },
    });
    expect(seen).toBe(600);
  });
  it('LINE-A01-F20 subscribable and async iterable sources append', async () => {
    let emit: (v: unknown) => void = () => undefined;
    const c = await mount({
      categoryKey: 'x',
      valueKey: 'y',
      dataOptions: { sourceMode: 'append' },
      source: {
        subscribe: (cb: (v: unknown) => void) => {
          emit = cb;
          return () => undefined;
        },
      },
    });
    await new Promise((r) => setTimeout(r, 0));
    emit({ x: 'a', y: 1 });
    emit([{ x: 'b', y: 2 }]);
    await c.updateComplete;
    expect(c.categories).toEqual(['a', 'b']);
    async function* gen() {
      await Promise.resolve();
      yield [{ x: 'q', y: 1 }];
    }
    const d = await mount({ categoryKey: 'x', valueKey: 'y', source: gen() });
    await new Promise((r) => setTimeout(r, 5));
    await d.updateComplete;
    expect(d.categories).toEqual(['q']);
  });
  it('LINE-A01-F21 batches bursts into one update', async () => {
    const c = await mount({ data: [], categoryKey: 'x', valueKey: 'y' });
    const before = c.data;
    for (let i = 0; i < 50; i++) c.pushBatched([{ x: `p${i}`, y: i }], 10);
    expect(c.data).toBe(before);
    await new Promise((r) => setTimeout(r, 30));
    expect(c.data).toHaveLength(50);
  });
  it('LINE-A01-F22 points keep the source datum', async () => {
    const row = { x: 'a', y: 1, extra: 'hello' };
    const c = await mount({ data: [row], categoryKey: 'x', valueKey: 'y' });
    expect(c.getPoint('y', 0)?.datum).toBe(row);
  });
  it('LINE-A01-F23 transform pipeline', () => {
    const s = lineChartShape(
      {
        data: [
          { x: 'a', y: 1 },
          { x: 'b', y: 2 },
          { x: 'c', y: 3 },
          { x: 'd', y: 4 },
        ],
        series: [],
        categoryKey: 'x',
        valueKey: 'y',
      },
      {
        transforms: [
          { type: 'filter', fn: (r) => r.x !== 'a' },
          { type: 'cumulative', field: 'y' },
        ],
      },
    );
    expect(s.data.map((r) => (r as { y: number }).y)).toEqual([2, 5, 9]);
    const ma = lineChartShape(
      {
        data: [{ y: 2 }, { y: 4 }, { y: 6 }],
        series: [],
        categoryKey: 'x',
        valueKey: 'y',
      },
      {
        transforms: [
          { type: 'movingAverage', field: 'y', window: 2 },
          { type: 'normalize', field: 'y' },
        ],
      },
    );
    expect(ma.data.map((r) => (r as { y: number }).y)).toEqual([0, 1 / 3, 1]);
  });
  it('LINE-A01-F24 schema validation', () => {
    const s = lineChartShape(
      {
        data: [{ x: 'a', y: 150 }, { x: 'b' }],
        series: [],
        categoryKey: 'x',
        valueKey: 'y',
      },
      { schema: { y: { type: 'number', required: true, max: 100 } } },
    );
    expect(s.issues.map((i) => i.code).sort()).toEqual([
      'schema-range',
      'schema-required',
    ]);
  });
  it('LINE-A01-F25 ordinal x with explicit order', async () => {
    const c = await mount({
      data: [
        { x: 'S2', y: 2 },
        { x: 'S1', y: 1 },
      ],
      categoryKey: 'x',
      valueKey: 'y',
      xAxis: { categoryOrder: ['S1', 'S2', 'S3'] },
    });
    expect(c.categories).toEqual(['S1', 'S2', 'S3']);
    expect(vals(c)).toEqual([1, 2, null]);
  });
  it('LINE-A01-F26 bigint values are rebased', async () => {
    const base = 1700000000000000000n;
    const c = await mount({
      data: [
        { x: 'a', y: base },
        { x: 'b', y: base + 5n },
      ],
      categoryKey: 'x',
      valueKey: 'y',
      dataOptions: { rebase: true },
    });
    expect(vals(c)).toEqual([0, 5]);
    expect(c.getModel().offsets['y']).toBe(String(base));
  });
  it('LINE-A01-F27 model snapshot as JSON and CSV', async () => {
    const c = await mount({
      data: [
        { x: 'a', y: 1 },
        { x: 'b,c', y: 2 },
      ],
      categoryKey: 'x',
      valueKey: 'y',
    });
    expect(
      (JSON.parse(c.toJSON()) as { categories: string[] }).categories,
    ).toEqual(['a', 'b,c']);
    expect(c.toCsv().split('\n')[2]).toBe('"b,c",2');
    expect(lineChartToCsv(['a'], [[null]])).toBe('a\n');
  });
});
