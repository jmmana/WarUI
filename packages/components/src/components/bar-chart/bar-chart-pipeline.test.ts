import { describe, expect, it } from 'vitest';
import { pivot, runTransforms, unpivot } from './bar-chart-pipeline.js';

const long = [
  { q: 'Q1', product: 'A', n: 1 },
  { q: 'Q1', product: 'B', n: 2 },
  { q: 'Q1', product: 'B', n: 3 },
  { q: 'Q2', product: 'A', n: 4 },
];

describe('pivot and unpivot', () => {
  it('pivots with a deterministic column order and fills missing cells', () => {
    const out = pivot(long, {
      type: 'pivot',
      rowField: 'q',
      columnField: 'product',
      valueField: 'n',
    });
    expect(out).toEqual([
      { q: 'Q1', A: 1, B: 5 },
      { q: 'Q2', A: 4, B: null },
    ]);
    expect(
      pivot(long, {
        type: 'pivot',
        rowField: 'q',
        columnField: 'product',
        valueField: 'n',
        fill: 0,
      })[1],
    ).toEqual({ q: 'Q2', A: 4, B: 0 });
  });
  it('round-trips back to long data apart from duplicate aggregation', () => {
    const wide = pivot(long, {
      type: 'pivot',
      rowField: 'q',
      columnField: 'product',
      valueField: 'n',
    });
    const back = unpivot(wide, {
      type: 'unpivot',
      fields: ['A', 'B'],
      as: ['product', 'n'],
    });
    expect(back).toContainEqual({ q: 'Q1', product: 'B', n: 5 });
    expect(back).toHaveLength(4);
  });
});

describe('transform pipeline', () => {
  const rows = [
    { k: 'a', v: 5 },
    { k: 'b', v: 9 },
    { k: 'c', v: 1 },
  ];
  it('runs strictly in order and skips disabled steps', () => {
    const a = runTransforms(rows, [
      { type: 'topN', n: 2, field: 'v' },
      { type: 'filter', field: 'v', op: 'lt', value: 9 },
    ]);
    const b = runTransforms(rows, [
      { type: 'filter', field: 'v', op: 'lt', value: 9 },
      { type: 'topN', n: 1, field: 'v' },
    ]);
    expect(a.data).toEqual([{ k: 'a', v: 5 }]);
    expect(b.data).toEqual([{ k: 'a', v: 5 }]);
    expect(a.stages.map((s) => s.length)).toEqual([3, 2, 1]);
    expect(
      runTransforms(rows, [{ type: 'topN', n: 1, field: 'v', enabled: false }])
        .data,
    ).toHaveLength(3);
  });
  it('reports a failing step and keeps the last good output', () => {
    const out = runTransforms(rows, [
      { type: 'sort', field: 'v' },
      { type: 'nope' } as never,
    ]);
    expect(out.error).toMatchObject({ stage: 1, type: 'nope' });
    expect(out.data.map((r) => r.v)).toEqual([1, 5, 9]);
  });
});

describe('component transforms', () => {
  it('chart renders the transformed data and exposes stages', async () => {
    const { mount, texts } = await import('./bar-chart-test-kit.js');
    const chart = await mount({
      transforms: [{ type: 'topN', n: 2, field: 'sales' }],
    });
    expect(texts(chart, '.category-tick')).toEqual(['Feb', 'Mar']);
    expect(chart.getProcessedData({ stage: 0 })).toHaveLength(3);
    expect(chart.getProcessedData({ stage: 1 })).toHaveLength(2);
    document.body.replaceChildren();
  });
});

describe('typed categories and validation', () => {
  it('sorts dates chronologically in UTC and reports invalid ones', async () => {
    const { typeCategories } = await import('./bar-chart-pipeline.js');
    const out = typeCategories(
      [
        { d: '2024-03-01', v: 1 },
        { d: '2024-01-15', v: 2 },
        { d: 'nope', v: 3 },
      ],
      'd',
      { categoryType: 'date', categoryFormat: 'MMM YYYY' },
    );
    expect(out.data.map((r) => r.d)).toEqual(['Jan 2024', 'Mar 2024']);
    expect(out.issues).toEqual([
      {
        rowIndex: 2,
        field: 'd',
        raw: 'nope',
        reason: 'invalid date',
        action: 'drop',
      },
    ]);
    expect(typeCategories([{ d: 'b' }, { d: 'a' }], 'd', {}).data[0]).toEqual({
      d: 'b',
    });
    expect(
      typeCategories([{ d: '2024-01-01' }], 'd', {
        categoryType: 'date',
        categoryParse: () => new Date(Date.UTC(2020, 5, 1)),
      }).data[0],
    ).toEqual({ d: '2020-06-01' });
  });
  it('validates against a schema and deduplicates', async () => {
    const { validateRows } = await import('./bar-chart-pipeline.js');
    const issues = validateRows(
      [{ k: 'a', v: 1 }, { k: 'a', v: '2' }, { k: 'b' }],
      { fields: { v: { type: 'number' } }, key: 'k' },
    );
    expect(issues.map((i) => `${i.rowIndex}:${i.reason}`).sort()).toEqual([
      '1:duplicate key',
      '1:wrong type',
      '2:missing field',
    ]);
  });
});

describe('component typed categories and validation', () => {
  it('sorts date categories and blocks strict rendering', async () => {
    const { mount, texts, all } = await import('./bar-chart-test-kit.js');
    const dates = await mount({
      data: [
        { month: '2024-03-01', sales: 1 },
        { month: '2024-01-01', sales: 2 },
      ],
      categoryType: 'date',
      categoryFormat: 'MMM',
    });
    expect(texts(dates, '.category-tick')).toEqual(['Jan', 'Mar']);
    const strict = await mount({
      data: [
        { month: 'a', sales: 1 },
        { month: 'a', sales: 'x' },
      ],
      schema: { fields: { sales: { type: 'number' } }, key: 'month' },
      validation: 'strict',
      debugPanel: true,
    });
    expect(
      strict
        .getDataIssues()
        .map((i) => i.reason)
        .sort(),
    ).toEqual(['duplicate key', 'wrong type']);
    expect(all(strict, '.bar')).toHaveLength(0);
    expect(all(strict, '.debug-panel h4')).toHaveLength(2);
    document.body.replaceChildren();
  });
});

describe('thinning', () => {
  it('keeps the global extremes under min-max and the peaks under max', async () => {
    const { thinRecords } = await import('./bar-chart-pipeline.js');
    const data = Array.from({ length: 1000 }, (_, i) => ({
      k: `c${i}`,
      v: ((i * 7919) % 997) - 400,
    }));
    const mm = thinRecords(data, 'k', 'v', 100, 1, 'min-max');
    expect(mm.length).toBeLessThanOrEqual(200);
    const vs = mm.map((r) => r.v as number);
    expect(Math.max(...vs)).toBe(Math.max(...data.map((r) => r.v)));
    expect(Math.min(...vs)).toBe(Math.min(...data.map((r) => r.v)));
    expect(thinRecords(data, 'k', 'v', 100, 1, 'max')).toHaveLength(100);
    expect(thinRecords(data.slice(0, 5), 'k', 'v', 100, 1)).toHaveLength(5);
    expect(thinRecords(data, 'k', 'v', 10, 1, 'average')).toHaveLength(10);
  });
});

describe('component thinning', () => {
  it('draws far fewer bars and reports the render', async () => {
    const { mount, all } = await import('./bar-chart-test-kit.js');
    const data = Array.from({ length: 2000 }, (_, i) => ({
      month: `c${i}`,
      sales: (i * 31) % 97,
    }));
    const seen: { duration: number; elements: number }[] = [];
    const chart = await mount({
      data,
      thinning: true,
      thinningStrategy: 'min-max',
      onRenderComplete: (s: { duration: number; elements: number }) =>
        seen.push(s),
    });
    expect(all(chart, '.bar').length).toBeLessThanOrEqual(1000);
    expect(seen.at(-1)!.elements).toBe(all(chart, '.bar').length);
    expect(seen.at(-1)!.duration).toBeGreaterThanOrEqual(0);
    document.body.replaceChildren();
  });
});
