/* eslint-disable @typescript-eslint/require-await */
import { afterEach, expect, test, vi } from 'vitest';
import {
  createPivotEngine,
  benchmarkPivot,
  pivotResultCell,
  type WarPivotGridLayout,
} from './pivot-engine.js';
import {
  PivotLoader,
  PivotStream,
  PivotWorkerClient,
  PivotProviderSession,
  createRestProvider,
  cubeFields,
  resolveCubeFormat,
  handlePivotWorkerMessage,
  registerPivotWorkerModule,
  runProviderConformance,
  streamToChanges,
  validatePivotPayload,
  type CubeProvider,
  type PivotProvider,
  type PivotWorkerLike,
} from './pivot-sources.js';
import { isoWeek } from './pivot-schema.js';
import type { WarPivotGridStreamMessage } from './pivot-sources.js';
import {
  deepFreeze,
  delay,
  until,
  layout,
  make,
  record,
  rowLabels,
  sales,
} from './pivot-grid-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const total = (
  rows: ReturnType<typeof sales>,
  f: (s: (typeof rows)[number]) => unknown = (s) => s.revenue,
) => rows.reduce((a, s) => a + (f(s) as number), 0);

function engineOf(
  data: unknown[],
  config = {},
  lay: WarPivotGridLayout = layout,
) {
  const e = createPivotEngine(config);
  e.setData(data as never);
  e.setLayout(lay);
  return e;
}

test('PIVO-A01-F01 binds a static array, never mutates it, matches a reference aggregation', async () => {
  const data = deepFreeze(sales(500));
  const snapshot = JSON.stringify(data);
  const el = document.createElement('war-pivot-grid');
  const loaded = record(el, 'war-data-loaded');
  Object.assign(el, { data, ...layout });
  document.body.append(el);
  await el.updateComplete;
  expect(loaded).toHaveLength(1);
  expect(loaded[0]?.detail).toEqual({ count: 500 });
  for (const region of ['North', 'South', 'East', 'West'])
    for (const category of ['Books', 'Games', 'Toys']) {
      const ref = total(
        data.filter((s) => s.region === region && s.category === category),
      );
      expect(el.getCellValue([region], [category])).toBe(ref);
    }
  expect(el.getCellValue([], [])).toBe(total(data));
  // swapping axes transposes without touching the data
  el.rows = ['category'];
  el.columns = ['region'];
  await el.updateComplete;
  expect(el.getCellValue(['Books'], ['North'])).toBe(
    total(data.filter((s) => s.region === 'North' && s.category === 'Books')),
  );
  expect(JSON.stringify(el.getDataSource())).toBe(snapshot);
  // empty array: empty state, no error
  const empty = await make({}, []);
  expect(empty.shadowRoot?.querySelector('[role="status"]')).not.toBeNull();
  // one record, inconsistent keys, dots and spaces, extra properties, no warning
  const warn = vi.spyOn(console, 'warn');
  const odd = engineOf(
    [{ 'a.b c': 'x', n: 3, extra: 1 }, { 'a.b c': 'y' }, { n: 4 }],
    {},
    { rows: ['a.b c'], columns: [], values: [{ field: 'n' }] },
  );
  expect(odd.getCellValue(['x'], [])).toBe(3);
  expect(odd.getCellValue([], [])).toBe(7);
  expect(warn).not.toHaveBeenCalled();
});

test('PIVO-A01-F02 infers types deterministically; explicit types win; mixed columns fall back', async () => {
  const data = [
    { d: '2024-01-05', n: '1,200.5', b: 'true', t: 'hello', mixed: '1' },
    { d: '2024-02-05', n: '3', b: 'false', t: 'world', mixed: 'x' },
    { d: '2024-03-05', n: '4', b: 'true', t: 'again', mixed: 'y' },
  ];
  const e = createPivotEngine();
  const order: string[] = [];
  e.on('schemaInferred', () => order.push('schema'));
  e.on('computed', () => order.push('computed'));
  e.setData(data);
  e.compute();
  expect(order).toEqual(['schema', 'computed']);
  const s = e.getInferredSchema();
  expect([s['d']?.type, s['n']?.type, s['b']?.type, s['t']?.type]).toEqual([
    'date',
    'number',
    'boolean',
    'string',
  ]);
  expect(s['n']).toMatchObject({ source: 'inferred', ratio: 1 });
  expect(s['mixed']?.type).toBe('string');
  expect(
    e
      .getDataQualityReport()
      .diagnostics.some((d) => d.code === 'mixed-types' && d.field === 'mixed'),
  ).toBe(true);
  const again = createPivotEngine();
  again.setData(data);
  expect(again.getInferredSchema()).toEqual(s);
  // explicit override
  const x = createPivotEngine({ fields: [{ name: 'n', dataType: 'string' }] });
  x.setData(data);
  expect(x.getInferredSchema()['n']).toMatchObject({
    type: 'string',
    source: 'explicit',
  });
  // all-null, ambiguous dates, unsafe integers, Y/N
  const edge = createPivotEngine();
  edge.setData([
    { a: null, amb: '03/04/2024', big: 9007199254740993, yn: 'Y' },
    { a: null, amb: '05/06/2024', big: 9007199254740995, yn: 'N' },
  ]);
  const es = edge.getInferredSchema();
  expect(es['a']?.type).toBe('string');
  expect(es['amb']?.type).toBe('string');
  expect(es['big']?.type).toBe('string');
  expect(es['yn']?.type).toBe('string');
  const us = createPivotEngine({ inferTypes: { dateFormats: ['us'] } });
  us.setData([{ amb: '03/04/2024' }]);
  expect(us.getInferredSchema()['amb']?.type).toBe('date');
  // off: everything is a string, values fall back to count
  const off = engineOf(
    [
      { g: 'a', n: 1 },
      { g: 'a', n: 2 },
    ],
    { inferTypes: false },
    {
      rows: ['g'],
      columns: [],
      values: [{ field: 'n' }],
    },
  );
  expect(off.getCellValue(['a'], [])).toBe(2);
});

test('PIVO-A01-F03 calculated fields, hidden fields, allowed areas, errors, cycles', async () => {
  const data = [
    { id: 1, rev: 100, cost: 60, price: 5 },
    { id: 2, rev: 50, cost: 20, price: 25 },
    { id: 3, rev: 30, cost: 40, price: 55 },
  ];
  const fields = [
    { name: 'id', visible: false },
    {
      name: 'margin',
      caption: 'Margin',
      calculate: (r: Record<string, unknown>) =>
        (r['rev'] as number) - (r['cost'] as number),
      dependsOn: ['rev', 'cost'],
    },
    {
      name: 'band',
      calculate: (r: Record<string, unknown>) =>
        (r['price'] as number) < 20
          ? 'low'
          : (r['price'] as number) < 50
            ? 'mid'
            : 'high',
      dependsOn: ['price'],
    },
    {
      name: 'half',
      calculate: (r: Record<string, unknown>) => (r['margin'] as number) / 2,
      dependsOn: ['margin'],
    },
    { name: 'cost', allowedAreas: ['values'] as const },
  ];
  const e = engineOf(
    data,
    { fields, recordKey: 'id' },
    {
      rows: ['band'],
      columns: [],
      values: [{ field: 'margin' }],
    },
  );
  expect(e.getCellValue(['low'], [])).toBe(40);
  expect(e.getCellValue(['high'], [])).toBe(-10);
  expect(e.getFieldList().some((f) => f.name === 'id')).toBe(false);
  expect(e.getFieldList().find((f) => f.name === 'margin')?.caption).toBe(
    'Margin',
  );
  e.setLayout({ rows: ['band'], columns: [], values: [{ field: 'half' }] });
  expect(e.getCellValue([], [])).toBe((100 - 60 + (50 - 20) + (30 - 40)) / 2);
  // dependency scoped recomputation
  const before = e.calculateRuns;
  e.applyChanges({ update: [{ id: 1, rev: 100, cost: 60, price: 6 }] });
  expect(e.calculateRuns - before).toBe(1); // only band; margin and half depend on rev/cost
  // allowedAreas
  const rejected = vi.fn();
  e.on('layoutRejected', rejected);
  const res = e.setLayout({
    rows: ['cost'],
    columns: [],
    values: [{ field: 'margin' }],
  });
  expect(res.rejected[0]?.reason).toContain('not allowed');
  expect(rejected).toHaveBeenCalledTimes(1);
  // exception and cycle
  const bad = createPivotEngine({
    fields: [
      {
        name: 'boom',
        calculate: () => {
          throw new Error('x');
        },
      },
      { name: 'a', calculate: () => 1, dependsOn: ['b'] },
      { name: 'b', calculate: () => 2, dependsOn: ['a'] },
    ],
  });
  bad.setData([{ q: 1 }]);
  bad.setLayout({ rows: [], columns: [], values: [{ field: 'boom' }] });
  expect(bad.getCellValue([], [])).toBeNull();
  const codes = bad.getDataQualityReport().diagnostics.map((d) => d.code);
  expect(codes).toContain('calculate-error');
  expect(codes).toContain('circular-dependency');
});

test('PIVO-A01-F04 built-in aggregators match references; totals come from leaf records', async () => {
  const data = sales(60);
  const revs = data.map((s) => s.revenue);
  const mean = total(data) / data.length;
  const run = (aggregate: string, rows = data as unknown[]) =>
    engineOf(
      rows,
      {},
      { rows: [], columns: [], values: [{ field: 'revenue', aggregate }] },
    ).getCellValue([], []);
  expect(run('sum')).toBe(total(data));
  expect(run('count')).toBe(60);
  expect(run('countNonEmpty')).toBe(60);
  expect(run('average')).toBeCloseTo(mean, 9);
  expect(run('min')).toBe(Math.min(...revs));
  expect(run('max')).toBe(Math.max(...revs));
  const sorted = [...revs].sort((a, b) => a - b);
  expect(run('median')).toBe(
    ((sorted[29] as number) + (sorted[30] as number)) / 2,
  );
  const variance = revs.reduce((a, b) => a + (b - mean) ** 2, 0) / 59;
  expect(run('variance')).toBeCloseTo(variance, 9);
  expect(run('stdev')).toBeCloseTo(Math.sqrt(variance), 9);
  const distinct = engineOf(
    data,
    {},
    {
      rows: [],
      columns: [],
      values: [{ field: 'customerId', aggregate: 'distinctCount' }],
    },
  );
  expect(distinct.getCellValue([], [])).toBe(7);
  // non-additive grand total is not a sum of subtotals
  const avg = engineOf(
    data,
    {},
    {
      rows: ['region'],
      columns: [],
      values: [{ field: 'revenue', aggregate: 'average' }],
    },
  );
  const parts = ['North', 'South', 'East', 'West'].map(
    (r) => avg.getCellValue([r], []) as number,
  );
  expect(avg.getCellValue([], [])).toBeCloseTo(mean, 9);
  expect(avg.getCellValue([], [])).not.toBeCloseTo(
    parts.reduce((a, b) => a + b, 0),
    3,
  );
  // nulls
  const nulls = [{ v: 10 }, { v: null }, { v: 20 }];
  const lay = (ignoreNulls: boolean): WarPivotGridLayout => ({
    rows: [],
    columns: [],
    values: [{ field: 'v', aggregate: 'average', ignoreNulls }],
  });
  expect(
    engineOf(
      nulls,
      { fields: [{ name: 'v', dataType: 'number' }] },
      lay(true),
    ).getCellValue([], []),
  ).toBe(15);
  expect(
    engineOf(
      nulls,
      { fields: [{ name: 'v', dataType: 'number' }] },
      lay(false),
    ).getCellValue([], []),
  ).toBe(10);
  expect(
    engineOf(
      [{ v: null }],
      { fields: [{ name: 'v', dataType: 'number' }] },
      { rows: [], columns: [], values: [{ field: 'v', aggregate: 'sum' }] },
    ).getCellValue([], []),
  ).toBeNull();
  expect(
    engineOf(
      [{ v: 5 }],
      {},
      {
        rows: [],
        columns: [],
        values: [{ field: 'v', aggregate: 'variance' }],
      },
    ).getCellValue([], []),
  ).toBeNull();
  // min and max on strings and dates
  expect(
    engineOf(
      [{ s: 'pear' }, { s: 'apple' }],
      {},
      { rows: [], columns: [], values: [{ field: 's', aggregate: 'min' }] },
    ).getCellValue([], []),
  ).toBe('apple');
  const dmax = engineOf(
    data,
    {},
    {
      rows: [],
      columns: [],
      values: [{ field: 'orderDate', aggregate: 'max' }],
    },
  ).getCellValue([], []) as Date;
  expect(dmax.getTime()).toBe(
    Math.max(...data.map((s) => s.orderDate.getTime())),
  );
  // compensated summation
  const floats = Array.from({ length: 1000 }, () => ({ v: 0.1 }));
  expect(
    engineOf(
      floats,
      {},
      { rows: [], columns: [], values: [{ field: 'v' }] },
    ).getCellValue([], []),
  ).toBeCloseTo(100, 12);
});

test('PIVO-A01-F05 date hierarchies: chronological, fiscal, ISO weeks, time zones, expand and collapse', async () => {
  const data = sales(90);
  const lay: WarPivotGridLayout = {
    rows: [],
    columns: ['orderDate'],
    values: [{ field: 'revenue' }],
  };
  const hier = { levels: ['year', 'quarter', 'month'] as const };
  const e = engineOf(
    data,
    { fields: [{ name: 'orderDate', dateHierarchy: hier }] },
    lay,
  );
  const r = e.getResult();
  expect(r.colTree.children.map((c) => c.key)).toEqual([
    '2023',
    '2024',
    '2025',
  ]);
  for (const y of r.colTree.children) {
    const months = y.children.flatMap((q) => q.children.map((m) => m.label));
    expect(months).toEqual(
      [...months].sort(
        (a, b) =>
          'JanFebMarAprMayJunJulAugSepOctNovDec'.indexOf(a) -
          'JanFebMarAprMayJunJulAugSepOctNovDec'.indexOf(b),
      ),
    );
    expect(e.getCellValue([], [y.key])).toBe(
      total(data.filter((s) => String(s.orderDate.getUTCFullYear()) === y.key)),
    );
  }
  // every record in exactly one member per level
  expect(
    r.colTree.children.reduce(
      (n, y) => n + e.getCellRecords([], [y.key]).length,
      0,
    ),
  ).toBe(90);
  // fiscal year starting in April: March belongs to the previous fiscal year
  const fiscal = engineOf(
    [
      { orderDate: new Date(Date.UTC(2024, 2, 15)), revenue: 1 },
      { orderDate: new Date(Date.UTC(2024, 3, 15)), revenue: 2 },
    ],
    {
      fields: [
        {
          name: 'orderDate',
          dateHierarchy: {
            levels: ['year', 'quarter'],
            fiscalYearStartMonth: 4,
          },
        },
      ],
    },
    lay,
  ).getResult();
  expect(
    fiscal.colTree.children.map((c) => [c.key, c.children.map((q) => q.key)]),
  ).toEqual([
    ['2023', ['Q4']],
    ['2024', ['Q1']],
  ]);
  // ISO week 53
  expect(isoWeek(2020, 12, 31)).toEqual({ week: 53, weekYear: 2020 });
  expect(isoWeek(2021, 1, 3)).toEqual({ week: 53, weekYear: 2020 });
  expect(isoWeek(2021, 1, 4)).toEqual({ week: 1, weekYear: 2021 });
  // time zone moves a boundary record
  const edge = [
    { orderDate: new Date(Date.UTC(2024, 11, 31, 23, 30)), revenue: 1 },
  ];
  const years = (timeZone: string) =>
    engineOf(
      edge,
      {
        fields: [
          { name: 'orderDate', dateHierarchy: { levels: ['year'], timeZone } },
        ],
      },
      lay,
    )
      .getResult()
      .colTree.children.map((c) => c.key);
  expect(years('UTC')).toEqual(['2024']);
  expect(years('Asia/Tokyo')).toEqual(['2025']);
  // the element expands and collapses members
  const el = await make(
    {
      fields: [{ name: 'orderDate', dateHierarchy: hier }],
      rows: ['region'],
      columns: ['orderDate'],
      defaultExpandDepth: 1,
    },
    sales(30),
  );
  const heads = () =>
    [...el.shadowRoot!.querySelectorAll('thead th')].map((t) =>
      t.textContent?.replace(/[+−]/g, '').trim(),
    );
  expect(heads()).not.toContain('Q1');
  el.expandMember(['2023']);
  await el.updateComplete;
  expect(heads()).toContain('Q1');
  el.collapseMember(['2023']);
  await el.updateComplete;
  expect(heads()).not.toContain('Q1');
});

test('PIVO-A01-F06 custom hierarchies: levels, parent-child, cycles, orphans, conflicts', async () => {
  const data = [
    { country: 'US', state: 'CA', city: 'LA', v: 1 },
    { country: 'US', state: 'CA', city: 'SF', v: 2 },
    { country: 'US', state: 'NY', city: 'NYC', v: 4 },
    { country: 'FR', state: 'IDF', city: 'Paris', v: 8 },
  ];
  const e = engineOf(
    data,
    { hierarchies: [{ name: 'Geo', levels: ['country', 'state', 'city'] }] },
    {
      rows: ['Geo'],
      columns: [],
      values: [{ field: 'v' }],
    },
  );
  expect(e.getCellValue(['US'], [])).toBe(7);
  expect(e.getCellValue(['US', 'CA'], [])).toBe(3);
  expect(e.getCellValue(['US', 'CA', 'LA'], [])).toBe(1);
  expect(e.getHierarchyMembers('Geo', ['US']).map((m) => m.key)).toEqual([
    'CA',
    'NY',
  ]);
  expect(e.getHierarchyMembers('Geo').map((m) => m.key)).toEqual(['FR', 'US']);
  // parent-child with a cycle and an orphan
  const pc = [
    { id: 'a', parent: null, v: 1 },
    { id: 'b', parent: 'a', v: 2 },
    { id: 'c', parent: 'b', v: 4 },
    { id: 'x', parent: 'y', v: 8 },
    { id: 'y', parent: 'x', v: 16 },
    { id: 'o', parent: 'missing', v: 32 },
  ];
  const lay: WarPivotGridLayout = {
    rows: ['Org'],
    columns: [],
    values: [{ field: 'v' }],
  };
  const p = engineOf(
    pc,
    { hierarchies: [{ name: 'Org', parentKey: 'parent', childKey: 'id' }] },
    lay,
  );
  expect(p.getCellValue(['a'], [])).toBe(7);
  expect(p.getCellValue(['a', 'b', 'c'], [])).toBe(4);
  expect(
    p
      .getDataQualityReport()
      .diagnostics.some((d) => d.code === 'hierarchy-cycle'),
  ).toBe(true);
  expect(p.getCellValue(['o'], [])).toBe(32); // orphan becomes a root
  const drop = engineOf(
    pc,
    {
      hierarchies: [
        {
          name: 'Org',
          parentKey: 'parent',
          childKey: 'id',
          orphanPolicy: 'drop',
        },
      ],
    },
    lay,
  );
  expect(drop.getCellValue(['o'], [])).toBeUndefined();
  // a field cannot be both standalone and in a hierarchy on one axis
  const res = e.setLayout({
    rows: ['Geo', 'country'],
    columns: [],
    values: [{ field: 'v' }],
  });
  expect(res.rejected[0]?.reason).toContain('hierarchy');
});

test('PIVO-A01-F07 blank members, policies and the data quality report', async () => {
  const data = [
    { g: 'a', v: 1 },
    { g: null, v: 2 },
    { g: '', v: 4 },
    { g: 'b', v: '8' },
    { g: 'b', v: 'oops' },
  ];
  const lay: WarPivotGridLayout = {
    rows: ['g'],
    columns: [],
    values: [{ field: 'v' }],
  };
  const fields = [{ name: 'v', dataType: 'number' as const }];
  const first = engineOf(
    data,
    { fields, blankMember: { caption: 'None', position: 'first' } },
    lay,
  );
  expect(first.getResult().rowTree.children.map((c) => c.label)).toEqual([
    'None',
    'a',
    'b',
  ]);
  expect(first.getCellValue([], [])).toBe(15);
  const hidden = engineOf(data, { fields, blankMember: { hidden: true } }, lay);
  expect(hidden.getResult().rowTree.children.map((c) => c.label)).toEqual([
    'a',
    'b',
  ]);
  expect(hidden.getCellValue([], [])).toBe(15); // blank records still count
  const excluded = engineOf(
    data,
    { fields, blankMember: { policy: 'exclude' } },
    lay,
  );
  expect(excluded.getCellValue([], [])).toBe(9);
  const q = first.getDataQualityReport();
  expect(q.fields['g']?.nulls).toBe(2);
  expect(q.fields['v']).toMatchObject({ invalid: 1, coerced: 1 });
  const e = createPivotEngine({ fields });
  const seen = vi.fn();
  e.on('dataQualityIssues', seen);
  e.setData(data);
  expect(seen).toHaveBeenCalledTimes(1);
  // sorted last regardless of direction
  const desc = engineOf(
    data,
    { fields: [{ name: 'g', sortOrder: 'desc' }, ...fields] },
    lay,
  );
  expect(desc.getResult().rowTree.children.map((c) => c.label)).toEqual([
    'b',
    'a',
    '(blank)',
  ]);
  const strict = engineOf(data, { fields, invalidValuePolicy: 'exclude' }, lay);
  expect(strict.getCellValue([], [])).toBe(15 - 0); // the invalid record is dropped
  expect(strict.getResult().recordCount).toBe(4);
});

test('PIVO-A01-F08 member sort keys, custom order, comparators and the element', async () => {
  const data = ['item10', 'item2', 'item1', 'Item3'].map((k, i) => ({
    k,
    v: i + 1,
  }));
  const lay: WarPivotGridLayout = {
    rows: ['k'],
    columns: [],
    values: [{ field: 'v' }],
  };
  const keys = (cfg: object) =>
    engineOf(data, cfg, lay)
      .getResult()
      .rowTree.children.map((c) => c.key);
  expect(keys({})).toEqual(['item1', 'item2', 'Item3', 'item10']);
  expect(keys({ fields: [{ name: 'k', sortOrder: 'desc' }] })).toEqual([
    'item10',
    'Item3',
    'item2',
    'item1',
  ]);
  expect(
    keys({
      fields: [
        { name: 'k', sortBy: 'custom', customOrder: ['item2', 'item1'] },
      ],
    }),
  ).toEqual(['item2', 'item1', 'Item3', 'item10']);
  const calls: string[] = [];
  expect(
    keys({
      fields: [
        {
          name: 'k',
          compare: (a: { key: string }, b: { key: string }) => (
            calls.push(a.key),
            b.key.localeCompare(a.key)
          ),
        },
      ],
    }),
  ).toEqual(['Item3', 'item2', 'item10', 'item1']);
  expect(calls.length).toBeGreaterThan(0);
  const sv = engineOf(
    [
      { k: 'z', v: 1 },
      { k: 'ä', v: 1 },
      { k: 'a', v: 1 },
    ],
    { fields: [{ name: 'k', sortBy: 'caption', sortLocale: 'sv' }] },
    lay,
  );
  expect(sv.getResult().rowTree.children.map((c) => c.key)).toEqual([
    'a',
    'z',
    'ä',
  ]);
  // engine order equals rendered order
  const fields = [
    { name: 'k', sortBy: 'custom' as const, customOrder: ['item2'] },
  ];
  const el = await make(
    { fields, rows: ['k'], columns: [], values: [{ field: 'v' }] },
    data,
  );
  expect(rowLabels(el).slice(0, -1)).toEqual(
    engineOf(data, { fields }, lay)
      .getResult()
      .rowTree.children.map((c) => c.label),
  );
});

test('PIVO-A01-F09 async loader: latest wins, abort, errors, aria-busy, reload', async () => {
  const calls: {
    params: unknown;
    resolve: (v: unknown[]) => void;
    signal: AbortSignal;
  }[] = [];
  const load = (signal: AbortSignal, params: unknown) =>
    new Promise<never[]>((resolve) =>
      calls.push({ params, resolve: resolve as never, signal }),
    );
  const el = document.createElement('war-pivot-grid');
  const ends = record(el, 'war-load-end');
  const errors = record(el, 'war-data-error');
  const started = record(el, 'war-load-start');
  Object.assign(el, { ...layout, dataSource: { load, params: { page: 1 } } });
  document.body.append(el);
  await el.updateComplete;
  expect(started).toHaveLength(1);
  expect(el.getAttribute('aria-busy')).toBe('true');
  void el.reload(); // second load supersedes the first
  await delay();
  expect(calls[0]?.signal.aborted).toBe(true);
  calls[1]?.resolve(sales(8));
  calls[0]?.resolve(sales(3)); // late result of the first call is ignored
  await delay();
  await el.updateComplete;
  expect(el.result?.recordCount).toBe(8);
  expect(el.getAttribute('aria-busy')).toBe('false');
  expect(calls[1]?.params).toEqual({ page: 1 }); // reload reuses parameters
  // abort fires load-end 'aborted', not data-error
  void el.reload();
  await delay();
  el.cancelLoad();
  await delay();
  expect(ends.at(-1)?.detail).toEqual({ reason: 'aborted' });
  expect(errors).toHaveLength(0);
  // a rejection keeps the previous data
  const failing = new PivotLoader({
    load: () => Promise.reject(new Error('boom')),
    onLoaded: () => {
      throw new Error('should not load');
    },
    onError: (e) => errors.push(new CustomEvent('x', { detail: e })),
  });
  await failing.load();
  expect((errors.at(-1)?.detail as Error).message).toBe('boom');
  expect(el.result?.recordCount).toBe(8);
});

test('PIVO-A01-F10 setData keeps expansion, filters and scroll anchor and reports what was dropped', async () => {
  const data = sales(40).map((s) => ({ ...s, extra: 1 }));
  const el = await make(
    {
      rows: ['region', 'category'],
      columns: [],
      preserveState: { expansion: true, filters: true },
    },
    data,
  );
  el.collapseMember(['North']);
  el.collapseMember(['South']);
  el.filters = {
    region: { include: ['North', 'South'] },
    extra: { include: [1] },
  };
  await el.updateComplete;
  const reconciled = record(el, 'war-state-reconciled');
  const next = data
    .filter((s) => s.region !== 'South')
    .map((s) =>
      Object.fromEntries(Object.entries(s).filter(([k]) => k !== 'extra')),
    );
  el.setData(next);
  await el.updateComplete;
  expect(el.isExpanded('rows', ['North'])).toBe(false);
  expect(
    (reconciled[0]?.detail as { droppedExpansion: string[] }).droppedExpansion,
  ).toEqual(['rows:/South']);
  expect(
    (reconciled[0]?.detail as { droppedFilters: string[] }).droppedFilters,
  ).toEqual(['extra']);
  expect(el.filters).toEqual({ region: { include: ['North', 'South'] } });
  // without preserveState nothing is kept
  const plain = await make({ rows: ['region', 'category'], columns: [] });
  plain.collapseMember(['North']);
  plain.setData(sales(10), {});
  expect(plain.isExpanded('rows', ['North'])).toBe(true);
});

test('PIVO-A01-F11 custom aggregators: brute force, no remove, validation, state isolation', async () => {
  const product = {
    init: () => ({ p: 1, n: 0 }),
    add: (s: { p: number; n: number }, v: unknown) =>
      typeof v === 'number' ? ((s.p *= v), (s.n += 1), s) : s,
    result: (s: { p: number; n: number }) => (s.n ? s.p : null),
  };
  const data = [
    { g: 'a', v: 2 },
    { g: 'a', v: 3 },
    { g: 'b', v: 5 },
  ];
  const e = createPivotEngine({ recordKey: 'k' });
  e.registerAggregator('product', product);
  e.setData(data.map((r, i) => ({ ...r, k: i })));
  e.setLayout({
    rows: ['g'],
    columns: [],
    values: [{ field: 'v', aggregate: 'product' }],
  });
  expect(e.getCellValue(['a'], [])).toBe(6);
  expect(e.getCellValue([], [])).toBe(30);
  expect(e.aggregators).toContain('product');
  // no remove capability: updates rebuild the cell
  e.applyChanges({ update: [{ g: 'a', v: 4, k: 0 }], remove: [2] });
  expect(e.getCellValue(['a'], [])).toBe(12);
  expect(e.getCellValue(['b'], [])).toBeUndefined();
  // validation
  expect(() =>
    e.registerAggregator('bad', {
      ...product,
      capabilities: { remove: true },
    }),
  ).toThrow(/remove/);
  expect(() =>
    e.registerAggregator('bad2', { init: product.init } as never),
  ).toThrow(/add/);
  expect(() => e.registerAggregator('sum', product as never)).toThrow(
    /built-in/,
  );
  // remove-capable aggregator keeps working through updates
  const sumsq = {
    init: () => ({ t: 0 }),
    add: (s: { t: number }, v: unknown) => ((s.t += (v as number) ** 2), s),
    remove: (s: { t: number }, v: unknown) => ((s.t -= (v as number) ** 2), s),
    result: (s: { t: number }) => s.t,
    capabilities: { remove: true },
  };
  e.registerAggregator('sumsq', sumsq);
  e.setLayout({
    rows: ['g'],
    columns: [],
    values: [{ field: 'v', aggregate: 'sumsq' }],
  });
  e.applyChanges({ add: [{ g: 'a', v: 1, k: 9 }] });
  expect(e.getCellValue(['a'], [])).toBe(26);
  // state objects are not shared between cells
  e.setLayout({
    rows: ['g'],
    columns: [],
    values: [{ field: 'v', aggregate: 'product' }],
  });
  expect(e.getCellValue(['a'], [])).toBe(12);
});

test('PIVO-A01-F12 incremental recalculation equals full recalculation and is atomic', async () => {
  const data = sales(60).map((s) => ({ ...s, id: s.id }));
  const lay: WarPivotGridLayout = {
    rows: ['region'],
    columns: ['category'],
    values: [{ field: 'revenue', aggregate: 'average' }],
  };
  const changes = {
    add: [{ ...data[0]!, id: 1000, region: 'Mars', revenue: 77 }],
    update: [
      { ...data[1]!, region: 'North', revenue: 5 },
      { ...data[2]!, revenue: 999 },
    ],
    remove: [data[3]!.id, data[4]!.id],
  };
  const inc = engineOf(data, { recordKey: 'id' }, lay);
  const full = engineOf(data, { recordKey: 'id', recalcStrategy: 'full' }, lay);
  const events = vi.fn();
  inc.on('changesApplied', events);
  const res = inc.applyChanges(changes);
  full.applyChanges(changes);
  expect(res.applied).toBe(true);
  expect(res.affectedCells).toBeGreaterThan(0);
  expect(events).toHaveBeenCalledTimes(1);
  expect(inc.getResult().cells).toEqual(full.getResult().cells);
  expect(inc.getResult().rowTree).toEqual(full.getResult().rowTree);
  expect(inc.getResult().rowTree.children.map((c) => c.key)).toContain('Mars');
  // the dimension update moved the record
  expect(
    inc.getCellRecords(['North'], []).some((r) => r['id'] === data[1]!.id),
  ).toBe(true);
  expect(
    inc.getCellRecords(['South'], []).some((r) => r['id'] === data[1]!.id),
  ).toBe(false);
  // unknown keys are reported and nothing is applied
  const before = JSON.stringify(inc.getResult().cells);
  const bad = inc.applyChanges({
    add: [{ ...data[0]!, id: 2000 }],
    update: [{ id: 424242 }],
    remove: [313131],
  });
  expect(bad.applied).toBe(false);
  expect(bad.issues).toHaveLength(2);
  expect(JSON.stringify(inc.getResult().cells)).toBe(before);
  expect(inc.hasKey(2000)).toBe(false);
});

test('PIVO-A01-F13 streaming batches and coalesces, reports status, keeps last good state on errors', async () => {
  vi.useFakeTimers();
  const flushed: number[] = [];
  let status = { buffered: 0, dropped: 0, lag: 0, paused: false };
  const stream = new PivotStream({
    recordKey: 'id',
    flushInterval: 100,
    maxBatchSize: 3,
    apply: (b) => flushed.push(b.length),
    onStatus: (s) => (status = s),
  });
  for (let i = 0; i < 50; i += 1)
    stream.push({ type: 'upsert', record: { id: i % 5, v: i } });
  await vi.advanceTimersByTimeAsync(100);
  expect(flushed).toEqual([3]);
  await vi.advanceTimersByTimeAsync(100);
  expect(flushed).toEqual([3, 2]); // coalesced to 5 keys, at most 10 renders per second
  expect(status.buffered).toBe(0);
  // coalesced final state equals in-order application
  const apply = (msgs: ReturnType<typeof streamToChanges>[]) => {
    const e = createPivotEngine({ recordKey: 'id' });
    e.setData([{ id: 0, v: 0 }]);
    e.setLayout({ rows: [], columns: [], values: [{ field: 'v' }] });
    for (const c of msgs) e.applyChanges(c);
    return e.getCellValue([], []);
  };
  const messages: WarPivotGridStreamMessage[] = [0, 1, 2, 3, 4, 5].map((i) => ({
    type: 'upsert' as const,
    record: { id: i % 3, v: i },
  }));
  messages.push({ type: 'remove', key: 1 });
  const seq: ReturnType<typeof streamToChanges>[] = [];
  const known = new Set<unknown>([0]);
  for (const m of messages) {
    seq.push(streamToChanges([m], 'id', (k) => known.has(k)));
    if (m.type === 'upsert') known.add(m.record.id);
    else known.delete(m.key);
  }
  const once = [
    streamToChanges(
      [
        ...new Map(
          messages.map((m) => [m.type === 'upsert' ? m.record.id : m.key, m]),
        ).values(),
      ],
      'id',
      (k) => k === 0,
    ),
  ];
  expect(apply(once)).toBe(apply(seq));
  // overflow policy and pause
  const drops = new PivotStream({
    recordKey: 'id',
    maxBuffer: 2,
    overflowPolicy: 'drop-oldest',
    apply: () => undefined,
    onStatus: (s) => (status = s),
  });
  for (let i = 0; i < 5; i += 1)
    drops.push({ type: 'upsert', record: { id: i } });
  expect(drops.status().dropped).toBe(3);
  drops.pause();
  expect(status.paused).toBe(true);
  // the element: stream errors keep the last good state
  vi.useRealTimers();
  let push: (m: {
    type: 'upsert';
    record: Record<string, unknown>;
  }) => void = () => undefined;
  const el = await make({
    recordKey: 'id',
    dataSource: {
      data: sales(8),
      stream: {
        subscribe: (h: typeof push) => ((push = h), () => undefined),
        flushInterval: 5,
      },
    },
  });
  const errors = record(el, 'war-data-error');
  push({ type: 'upsert', record: { ...sales(1)[0], id: 500, revenue: 1000 } });
  await until(() => el.getCellValue([], []) === total(sales(8)) + 1000);
  expect(el.getCellValue([], [])).toBe(total(sales(8)) + 1000);
  push({ type: 'upsert', record: { revenue: 1 } }); // no key: rejected
  await until(() => errors.length > 0);
  expect(errors).toHaveLength(1);
  expect(el.getCellValue([], [])).toBe(total(sales(8)) + 1000);
});

test('PIVO-A01-F14 the headless engine has no DOM, matches the grid, is versioned and disposable', async () => {
  const sources = import.meta.glob<string>(
    ['./pivot-engine.ts', './pivot-aggregators.ts', './pivot-schema.ts'],
    { query: '?raw', import: 'default', eager: true },
  );
  expect(Object.keys(sources)).toHaveLength(3);
  for (const src of Object.values(sources)) {
    expect(src).not.toMatch(/(document|window|HTMLElement|customElements)/);
    expect(src).not.toMatch(/from 'lit/);
  }
  const data = sales(50);
  const e = engineOf(data, {}, layout);
  const el = await make({}, data);
  expect(e.getResult().schemaVersion).toBe(1);
  for (const r of ['North', 'East'])
    for (const c of ['Books', 'Toys'])
      expect(el.getCellValue([r], [c])).toBe(e.getCellValue([r], [c]));
  expect(JSON.parse(JSON.stringify(e.getResult()))).toEqual(e.getResult()); // plain data
  e.dispose();
  expect(() => e.getResult()).toThrow(/disposed/);
  expect(() => e.setData([])).toThrow(/disposed/);
});

test('PIVO-A01-F15 drill-through returns the records behind a cell, with paging', async () => {
  const data = sales(60);
  const e = engineOf(data, {}, layout);
  const cell = e.getCellRecords(['North'], ['Books']);
  expect(cell.reduce((a, r) => a + (r['revenue'] as number), 0)).toBe(
    e.getCellValue(['North'], ['Books']),
  );
  const rowTotal = e.getCellRecords(['North'], []);
  expect(rowTotal.length).toBe(data.filter((s) => s.region === 'North').length);
  expect(e.getCellRecords([], []).length).toBe(60);
  const p1 = e
    .getCellRecords([], [], { skip: 0, take: 10 })
    .map((r) => r['id']);
  const p2 = e
    .getCellRecords([], [], { skip: 10, take: 10 })
    .map((r) => r['id']);
  expect([...p1, ...p2]).toEqual(
    e.getCellRecords([], [], { take: 20 }).map((r) => r['id']),
  );
  expect(e.getCellRecords([], [], { fields: ['id'], take: 1 })[0]).toEqual({
    id: 1,
  });
  e.setLayout({ ...layout, filters: { region: { include: ['North'] } } });
  expect(e.getCellRecords([], []).every((r) => r['region'] === 'North')).toBe(
    true,
  );
  const el = await make({}, data);
  const drilled = record(el, 'war-cell-drill-through');
  expect(el.getCellRecords(['West'], ['Toys'])).toHaveLength(
    drilled[0] ? (drilled[0].detail as { count: number }).count : -1,
  );
  expect(drilled).toHaveLength(1);
});

class FakeWorker implements PivotWorkerLike {
  onmessage: PivotWorkerLike['onmessage'] = null;
  onerror: PivotWorkerLike['onerror'] = null;
  terminated = false;
  postMessage(message: unknown): void {
    setTimeout(() =>
      handlePivotWorkerMessage(message as never, (data) =>
        this.onmessage?.({ data }),
      ),
    );
  }
  terminate(): void {
    this.terminated = true;
  }
}

test('PIVO-A01-F16 worker mode equals main thread mode and falls back when unavailable', async () => {
  const data = sales(70);
  const main = engineOf(data, {}, layout).getResult();
  const status = vi.fn();
  const progress = vi.fn();
  const client = new PivotWorkerClient({
    factory: () => new FakeWorker(),
    onStatus: status,
    onProgress: progress,
  });
  const local = vi.fn();
  const viaWorker = await client.compute({}, data, layout, local);
  expect(local).not.toHaveBeenCalled();
  expect(viaWorker).toEqual(main);
  expect(progress).toHaveBeenCalledWith('start');
  expect(status).toHaveBeenCalledWith({ state: 'ready' });
  // the unavailable worker (for example blocked by CSP)
  const blocked = vi.fn();
  const broken = new PivotWorkerClient({
    factory: () => {
      throw new Error('CSP');
    },
    onStatus: blocked,
  });
  expect(await broken.compute({}, data, layout, () => main)).toBe(main);
  expect(blocked).toHaveBeenCalledWith({
    state: 'fallback',
    reason: 'unavailable',
  });
  // registered modules supply calculate functions and aggregators
  registerPivotWorkerModule('demo', {
    calculators: { double: (r) => (r['revenue'] as number) * 2 },
    aggregators: {
      last: {
        init: () => ({ v: null as unknown }),
        add: (s: { v: unknown }, v: unknown) => ((s.v = v), s),
        result: (s: { v: unknown }) => s.v,
      },
    },
  });
  const lay: WarPivotGridLayout = {
    rows: [],
    columns: [],
    values: [{ field: 'double' }, { field: 'revenue', aggregate: 'last' }],
  };
  const r = await client.compute(
    { module: 'demo', fields: [{ name: 'double' }] },
    data,
    lay,
    () => main,
  );
  expect(pivotResultCell(r, [], [], 0)).toBe(total(data) * 2);
  // the element reports the worker state
  const el = document.createElement('war-pivot-grid');
  const states = record(el, 'war-worker-status');
  Object.assign(el, {
    data,
    ...layout,
    worker: {
      enabled: true,
      factory: () => {
        throw new Error('no');
      },
    },
  });
  document.body.append(el);
  await el.updateComplete;
  await delay(10);
  expect(states[0]?.detail).toEqual({
    state: 'fallback',
    reason: 'unavailable',
  });
  expect(el.getCellValue([], [])).toBe(total(data));
});

const makeProvider = (caps: object, log: string[]): PivotProvider => ({
  getCapabilities: () => ({ contractVersion: 1, ...caps }),
  getMembers: async (r) => (
    log.push('members'),
    {
      members: r.parentPath.length
        ? []
        : [{ key: 'a' }, { key: 'b', label: 'Bee' }],
    }
  ),
  getCells: async (r) => (
    log.push('cells'),
    {
      cells: r.rows.flatMap((row) =>
        r.columns.map((column) => ({
          row,
          column,
          values: [row.length + column.length],
        })),
      ),
    }
  ),
  getRecords: async () => (log.push('records'), { records: [{ x: 1 }] }),
});

test('PIVO-A01-F17 provider contract: declared capabilities only, validation, versions, conformance', async () => {
  const log: string[] = [];
  const session = new PivotProviderSession(
    makeProvider({ members: true }, log),
  );
  await session.connect();
  await expect(
    session.cells({ rows: [], columns: [], values: [] }),
  ).rejects.toThrow(/capability/);
  expect(log).toEqual([]);
  await session.members({ axis: 'rows', field: 'x', parentPath: [] });
  expect(log).toEqual(['members']);
  await expect(
    new PivotProviderSession({
      getCapabilities: () => ({ contractVersion: 9 }),
    }).connect(),
  ).rejects.toThrow(/version 9/);
  expect(() =>
    validatePivotPayload('members', { members: [{ key: 1 }] }),
  ).toThrow(/string "key"/);
  expect(() => validatePivotPayload('cells', { cells: [{ row: [] }] })).toThrow(
    /Invalid cells/,
  );
  const report = await runProviderConformance(
    makeProvider({ members: true, cells: true, records: true }, []),
    {
      field: 'x',
      values: [{ field: 'v' }],
    },
  );
  expect(report.every((r) => r.passed)).toBe(true);
  const failing = await runProviderConformance(
    {
      ...makeProvider({ members: true }, []),
      getMembers: async () => ({ members: [{ key: 5 }] }) as never,
    },
    { field: 'x', values: [] },
  );
  expect(failing.some((r) => !r.passed)).toBe(true);
  // the grid renders a provider and calls nothing undeclared
  const calls: string[] = [];
  const el = document.createElement('war-pivot-grid');
  Object.assign(el, {
    rows: ['x'],
    columns: [],
    values: [{ field: 'v' }],
    dataSource: {
      provider: makeProvider({ members: true, cells: true }, calls),
    },
  });
  document.body.append(el);
  await el.updateComplete;
  await until(() => calls.includes('cells'));
  expect(calls).toContain('cells');
  expect(calls).not.toContain('records');
  expect(rowLabels(el)).toContain('Bee');
});

test('PIVO-A01-F18 REST provider: visible requests only, dedup, cache invalidation, mapping', async () => {
  const bodies: unknown[] = [];
  const respond = (op: string) =>
    op === 'capabilities'
      ? { contractVersion: 1, members: true, cells: true }
      : op === 'members'
        ? { members: [{ key: 'a' }, { key: 'b' }] }
        : { cells: [{ row: [], column: [], values: [3] }] };
  const fetcher = vi.fn(async (_url: string, init: RequestInit) => {
    const body = JSON.parse(init.body as string) as { op: string };
    bodies.push(body);
    return {
      ok: true,
      status: 200,
      json: async () => respond(body.op),
    } as Response;
  });
  const rest = createRestProvider({
    endpoint: '/pivot',
    fetch: fetcher as never,
    headers: { 'x-test': '1' },
  });
  const [m1, m2] = await Promise.all([
    rest.getMembers!({ axis: 'rows', field: 'f', parentPath: [] }),
    rest.getMembers!({ axis: 'rows', field: 'f', parentPath: [] }),
  ]);
  expect(m1).toBe(m2);
  expect(fetcher).toHaveBeenCalledTimes(1);
  expect(fetcher.mock.calls[0]?.[1].headers).toMatchObject({ 'x-test': '1' });
  await rest.getMembers!({ axis: 'rows', field: 'f', parentPath: [] });
  expect(rest.requests).toBe(1); // cached
  rest.invalidate();
  await rest.getMembers!({ axis: 'rows', field: 'f', parentPath: [] });
  expect(rest.requests).toBe(2);
  // only visible members are requested: one members call per visible level
  const el = document.createElement('war-pivot-grid');
  const rest2 = createRestProvider({
    endpoint: '/pivot',
    fetch: fetcher as never,
  });
  bodies.length = 0;
  Object.assign(el, {
    rows: ['f', 'g'],
    columns: [],
    values: [{ field: 'v' }],
    defaultExpandDepth: 1,
    dataSource: { provider: rest2 },
  });
  document.body.append(el);
  await el.updateComplete;
  await delay(20);
  const memberCalls = (bodies as { op: string; field: string }[]).filter(
    (b) => b.op === 'members',
  );
  expect(memberCalls.map((b) => b.field)).toEqual(['f']);
  await el.reload();
  expect(rest2.requests).toBeGreaterThan(0);
  // mapRequest and mapResponse adapt the protocol
  const mapped = createRestProvider({
    endpoint: '/x',
    fetch: fetcher as never,
    mapRequest: (op) => ({ url: `/custom/${op}` }),
    mapResponse: (op, json) =>
      op === 'schema' ? { fields: (json as { cols: unknown[] }).cols } : json,
  });
  await mapped.getCapabilities();
  expect(fetcher.mock.calls.at(-1)?.[0]).toBe('/custom/capabilities');
  const conformance = await runProviderConformance(
    createRestProvider({ endpoint: '/pivot', fetch: fetcher as never }),
    {
      field: 'f',
      values: [{ field: 'v' }],
    },
  );
  expect(conformance.filter((c) => !c.passed)).toEqual([]);
});

test('PIVO-A01-F19 cube provider: metadata field list, scoped members, formats, cube switching', async () => {
  const meta = {
    Sales: {
      dimensions: [
        {
          name: 'Time',
          caption: 'Calendar',
          levels: [{ name: 'Year' }, { name: 'Month', caption: 'Mon' }],
        },
      ],
      measures: [{ name: 'Amount', format: { style: 'currency' } }],
    },
    Stock: {
      dimensions: [{ name: 'Item', levels: [{ name: 'SKU' }] }],
      measures: [],
    },
  };
  const requests: unknown[] = [];
  const cube: CubeProvider = {
    ...makeProvider({ members: true, cells: true, cube: true }, []),
    getCubes: async () => Object.keys(meta),
    getCubeMetadata: async (c) => meta[c as keyof typeof meta],
    getLevelMembers: async (r) => (
      requests.push(r),
      { members: [{ key: '2024' }] }
    ),
  };
  const tree = cubeFields(meta.Sales);
  expect(tree).toEqual([
    {
      name: 'Time',
      caption: 'Calendar',
      kind: 'dimension',
      children: [
        { name: 'Time.Year', caption: 'Year', kind: 'level' },
        { name: 'Time.Month', caption: 'Mon', kind: 'level' },
      ],
    },
    {
      name: 'Amount',
      caption: 'Amount',
      kind: 'measure',
      format: { style: 'currency' },
    },
  ]);
  expect(resolveCubeFormat(meta.Sales.measures[0]!)).toEqual({
    style: 'currency',
  });
  expect(
    resolveCubeFormat(meta.Sales.measures[0]!, { style: 'percent' }),
  ).toEqual({ style: 'percent' });
  await cube.getLevelMembers({
    cube: 'Sales',
    dimension: 'Time',
    level: 'Year',
    parentPath: [],
  });
  expect(requests).toEqual([
    { cube: 'Sales', dimension: 'Time', level: 'Year', parentPath: [] },
  ]);
  const el = document.createElement('war-pivot-grid');
  const reconciled = record(el, 'war-state-reconciled');
  Object.assign(el, {
    rows: ['Time.Year'],
    columns: [],
    values: [{ field: 'Amount' }],
    dataSource: { provider: cube, cube: 'Sales' },
  });
  document.body.append(el);
  await el.updateComplete;
  await until(() => el.cubeFieldList.length > 0);
  expect(el.cubeFieldList).toEqual(tree);
  el.dataSource = { provider: cube, cube: 'Stock' };
  await el.updateComplete;
  await until(() => reconciled.length > 0);
  expect(reconciled.at(-1)?.detail).toMatchObject({
    reason: 'cube-changed',
    from: 'Sales',
    to: 'Stock',
  });
  expect(el.rows).toEqual([]);
  expect(el.cubeFieldList.map((f) => f.name)).toEqual(['Item']);
});

test('PIVO-A01-F20 instrumentation: per-stage durations, counts, no network, benchmark percentiles', async () => {
  const fetcher = vi.fn();
  vi.stubGlobal('fetch', fetcher);
  const data = sales(300);
  const on = engineOf(data, { instrumentation: { enabled: true } }, layout);
  on.getResult();
  const report = on.getPerformanceReport();
  expect(Object.keys(report.stages).sort()).toEqual([
    'aggregate',
    'normalize',
    'snapshot',
    'sort',
  ]);
  expect(report.records).toBe(300);
  expect(report.cache.hits + report.cache.misses).toBeGreaterThan(0);
  expect(report.cache.hits).toBeGreaterThan(report.cache.misses);
  const off = engineOf(data, {}, layout);
  off.getResult();
  expect(off.getPerformanceReport().stages).toEqual({});
  on.clearCaches();
  expect(on.getPerformanceReport().cache).toEqual({ hits: 0, misses: 0 });
  const bench = benchmarkPivot(data, {}, 7);
  expect(bench.iterations).toBe(7);
  expect(bench.median).toBeLessThanOrEqual(bench.p95);
  expect(bench.samples).toHaveLength(7);
  const el = document.createElement('war-pivot-grid');
  const reports = record(el, 'war-performance-report');
  Object.assign(el, { data, ...layout, instrumentation: { enabled: true } });
  document.body.append(el);
  await el.updateComplete;
  expect(reports).toHaveLength(1);
  expect(fetcher).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});
