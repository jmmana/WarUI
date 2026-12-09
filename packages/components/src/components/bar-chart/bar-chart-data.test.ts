import { describe, expect, it } from 'vitest';
import { processData, type PipelineInput } from './bar-chart-data.js';
import './war-bar-chart.js';

const rows = [
  { m: 'Jan', v: 40, c: 'a' },
  { m: 'Feb', v: 80, c: 'a' },
  { m: 'Mar', v: 60, c: 'a' },
];
const run = (extra: Partial<PipelineInput> = {}) =>
  processData({
    data: rows,
    categoryKey: 'm',
    valueKey: 'v',
    series: [],
    ...extra,
  });
const table = (extra?: Partial<PipelineInput>) =>
  run(extra).rows.map((r) => [r.category, ...r.values]);

describe('war-bar-chart data', () => {
  it('BARC-A03-F02 reads tuples by index', () => {
    expect(table({ data: [['a', 1]], categoryKey: 0, valueKey: 1 })).toEqual([
      ['a', 1],
    ]);
  });
  it('BARC-A03-F03 reads a record or a Map', () => {
    expect(table({ data: { a: 1, b: 2 } })).toEqual([
      ['a', 1],
      ['b', 2],
    ]);
    expect(table({ data: new Map([['x', 3]]) })).toEqual([['x', 3]]);
  });
  it('BARC-A03-F05 rebuilds rows from columns', () => {
    expect(table({ data: { m: ['a', 'b'], v: [1, 2] } })).toEqual([
      ['a', 1],
      ['b', 2],
    ]);
  });
  it('BARC-A03-F06 splits long data into series', () => {
    const data = [
      { m: 'Jan', v: 1, c: 'x' },
      { m: 'Jan', v: 2, c: 'y' },
    ];
    expect(table({ data, seriesField: 'c' })).toEqual([['Jan', 1, 2]]);
  });
  it('BARC-A03-F07 makes one series per value column', () => {
    expect(run({ valueFields: ['v', 'v'] }).rows[0]!.values).toEqual([40, 40]);
  });
  it('BARC-A03-F08 applies a category domain and order', () => {
    expect(table({ categories: ['Mar', 'May'] })).toEqual([
      ['Mar', 60],
      ['May', null],
    ]);
    expect(table({ categoryOrder: 'reverse' })[0]![0]).toBe('Mar');
  });
  it('BARC-A03-F09 applies the null policy', () => {
    const data = [{ m: 'a', v: null }];
    expect(table({ data })).toEqual([['a', null]]);
    expect(table({ data, nullPolicy: 'zero' })).toEqual([['a', 0]]);
    expect(table({ data, nullPolicy: 'drop' })).toEqual([]);
  });
  it('BARC-A03-F18 sorts by value', () => {
    expect(
      table({ sort: { by: 'value', direction: 'desc' } }).map((r) => r[0]),
    ).toEqual(['Feb', 'Mar', 'Jan']);
  });
  it('BARC-A03-F19 filters with rules or a predicate', () => {
    expect(
      table({ filter: [{ field: 'v', op: 'gt', value: 50 }] }),
    ).toHaveLength(2);
    expect(table({ filter: () => false })).toEqual([]);
  });
  it('BARC-A03-F20 groups the rest as Other', () => {
    expect(table({ topN: { count: 1 } })).toEqual([
      ['Feb', 80],
      ['Other', 100],
    ]);
  });
  it('BARC-A03-F21 aggregates records of a category', () => {
    const data = [
      { m: 'a', v: 2 },
      { m: 'a', v: 4 },
    ];
    expect(table({ data, aggregate: 'mean' })).toEqual([['a', 3]]);
  });
  it('BARC-A03-F23 normalises to percent of total', () => {
    expect(run({ normalize: 'percentOfTotal' }).rows[1]!.values[0]).toBeCloseTo(
      80 / 180,
    );
  });
  it('BARC-A03-F25 exposes processed data and a table', async () => {
    const chart = document.createElement('war-bar-chart');
    Object.assign(chart, {
      data: rows,
      categoryKey: 'm',
      valueKey: 'v',
      showDataTable: true,
    });
    document.body.append(chart);
    await chart.updateComplete;
    expect(chart.getProcessedData()).toHaveLength(3);
    expect(chart.shadowRoot!.querySelectorAll('tbody tr')).toHaveLength(3);
    chart.remove();
  });
  it('BARC-A03-F10 coerces and reports invalid values', () => {
    const data = [
      { m: 'a', v: '12' },
      { m: 'b', v: '1,200' },
      { m: 'c', v: 'N/A' },
      { m: 'd', v: Infinity },
      { m: 'e', v: NaN },
    ];
    const loose = run({ data });
    expect(loose.rows.map((r) => r.values[0])).toEqual([
      12,
      null,
      null,
      null,
      null,
    ]);
    expect(loose.diagnostics.map((d) => [d.rowIndex, d.reason])).toEqual([
      [1, 'not-numeric'],
      [2, 'not-numeric'],
      [3, 'infinite'],
      [4, 'not-a-number'],
    ]);
    const parsed = run({ data, coerce: 'number' });
    expect(parsed.rows[1]!.values[0]).toBe(1200);
    const strict = run({ data, coerce: 'strict' });
    expect(strict.rows[0]!.values[0]).toBeNull();
    expect(strict.diagnostics[0]!.reason).toBe('string-rejected');
    expect(run({ data, invalidValueMode: 'drop' }).rows).toHaveLength(1);
    expect(() => run({ data, invalidValueMode: 'throw' })).toThrow(/row 1/);
  });
});
