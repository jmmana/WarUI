import { afterEach, expect, test, vi } from 'vitest';
import { PivotEngine } from './pivot-engine.js';
import { parseExpression, getExpressionValidation } from './pivot-expression.js';
import { make, q, qa, record, sales, key } from './pivot-grid-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const rec = (r: Record<string, unknown>[]) => r;
const eng = (
  data: Record<string, unknown>[],
  layout: Record<string, unknown>,
  config: Record<string, unknown> = {},
) => {
  const e = new PivotEngine(config);
  e.setData(data);
  e.setLayout({ rows: ['g'], columns: [], values: [], ...layout });
  return e;
};
const g = (n: number, v: unknown, extra: Record<string, unknown> = {}) => ({
  g: n % 2 ? 'a' : 'b',
  v,
  ...extra,
});
const cell = (e: PivotEngine, row: string[] = [], vi = 0) =>
  e.getCellValue(row, [], vi);

test('PIVO-A03-F01 sum is the default and the grand total is unrounded', async () => {
  const el = await make({ values: [{ field: 'revenue' }] });
  const total = sales().reduce((a, r) => a + r.revenue, 0);
  const events = record(el, 'war-aggregation-complete');
  expect(el.getCellValue([], [])).toBe(total);
  expect(el.getCellValue(['Nowhere'], ['Toys'])).toBeUndefined();
  const e = eng([g(1, 0.1), g(2, 0.2), g(3, 0.3)], {
    values: [{ field: 'v' }],
  });
  expect(cell(e)).toBeCloseTo(0.6, 12);
  el.values = [{ field: 'units' }];
  await el.updateComplete;
  expect(events).toHaveLength(1);
  expect(typeof (events[0]?.detail as { durationMs: number }).durationMs).toBe(
    'number',
  );
  expect(el.getCellValue([], [])).toBe(
    sales().reduce((a, r) => a + r.units, 0),
  );
});

test('PIVO-A03-F02 count, countRows and distinctCount are not additive', () => {
  const data = rec([
    g(1, 1, { c: 'x' }),
    g(1, null, { c: 'x' }),
    g(2, 3, { c: 'Acme' }),
    g(2, 4, { c: 'ACME' }),
    g(3, 5, { c: 'x' }),
  ]);
  const e = eng(data, {
    values: [
      { field: 'v', aggregate: 'count' },
      { field: 'v', aggregate: 'countRows' },
      { field: 'c', aggregate: 'distinctCount' },
      { field: 'c', aggregate: 'distinctCount', caseSensitive: false },
    ],
  });
  expect(cell(e, [], 0)).toBe(4);
  expect(cell(e, [], 1)).toBe(5);
  expect(cell(e, [], 2)).toBe(3);
  expect(cell(e, [], 3)).toBe(2);
  expect(cell(e, ['a'], 2)).toBe(1);
});

test('PIVO-A03-F03 average is true, min and max take dates', () => {
  const data = [
    g(1, 1, { d: new Date(Date.UTC(2024, 0, 5)) }),
    g(3, 1, { d: new Date(Date.UTC(2024, 0, 9)) }),
    g(3, 4, { d: new Date(Date.UTC(2024, 0, 1)) }),
    g(2, null, { d: null }),
  ];
  const e = eng(data, {
    rows: [],
    values: [
      { field: 'v', aggregate: 'average' },
      { field: 'd', aggregate: 'max' },
      { field: 'v', aggregate: 'min' },
    ],
  });
  expect(cell(e, [], 0)).toBe(2);
  expect(cell(e, [], 1)).toEqual(new Date(Date.UTC(2024, 0, 9)));
  expect(cell(e, [], 2)).toBe(1);
  const only = eng([g(1, null)], {
    rows: [],
    values: [{ field: 'v', aggregate: 'average' }],
  });
  expect(cell(only)).toBeNull();
});

test('PIVO-A03-F04 median and sample versus population statistics', () => {
  const e = eng([g(1, 1), g(1, 2), g(1, 3), g(1, 10)], {
    rows: [],
    values: [
      { field: 'v', aggregate: 'median' },
      { field: 'v', aggregate: 'median', medianMode: 'lower' },
      { field: 'v', aggregate: 'variance' },
      { field: 'v', aggregate: 'varp' },
      { field: 'v', aggregate: 'stdev' },
    ],
  });
  expect(cell(e, [], 0)).toBe(2.5);
  expect(cell(e, [], 1)).toBe(2);
  expect(cell(e, [], 2)).toBeCloseTo(50 / 3, 9);
  expect(cell(e, [], 3)).toBeCloseTo(12.5, 9);
  expect(cell(e, [], 4)).toBeCloseTo(Math.sqrt(50 / 3), 9);
  const one = eng([g(1, 5)], {
    rows: [],
    values: [{ field: 'v', aggregate: 'variance' }],
  });
  expect(cell(one)).toBeNull();
});

test('PIVO-A03-F05 first and last follow orderBy, not source order', () => {
  const data = [
    g(1, 'late', { t: 3 }),
    g(1, 'early', { t: 1 }),
    g(1, 'mid', { t: 2 }),
  ];
  const vals = [
    { field: 'v', aggregate: 'first', orderBy: 't' },
    { field: 'v', aggregate: 'last', orderBy: 't' },
  ];
  expect(cell(eng(data, { rows: [], values: vals }), [], 0)).toBe('early');
  expect(cell(eng(data, { rows: [], values: vals }), [], 1)).toBe('late');
  expect(
    cell(eng([...data].reverse(), { rows: [], values: vals }), [], 1),
  ).toBe('late');
  const nulls = eng([g(1, null, { t: 1 }), g(1, 'x', { t: 2 })], {
    rows: [],
    values: [{ field: 'v', aggregate: 'first', orderBy: 't', skipNulls: true }],
  });
  expect(cell(nulls)).toBe('x');
});

test('PIVO-A03-F06 values placement moves the value level without re-aggregating', async () => {
  const el = await make({
    values: [
      { field: 'revenue', aggregate: 'sum' },
      { field: 'units', aggregate: 'sum', id: 'u' },
      { field: 'revenue', aggregate: 'average' },
    ],
  });
  const runs = record(el, 'war-aggregation-complete');
  expect(el.getCellValue([], [], 'revenue#2')).toBeDefined();
  expect(el.getCellValue([], [], 'u')).toBe(
    sales().reduce((a, r) => a + r.units, 0),
  );
  const header = qa(el, 'thead th').map((t) => t.textContent?.trim());
  expect(header.some((t) => t?.includes('units'))).toBe(true);
  const changes = record(el, 'war-values-placement-change');
  el.setValuesPlacement('rows');
  await el.updateComplete;
  expect(runs).toHaveLength(0);
  expect(changes).toHaveLength(1);
  expect(qa(el, 'tbody .value-header').length).toBeGreaterThan(0);
  el.setValuesPlacement('columns', 0);
  await el.updateComplete;
  const first = qa(el, 'thead tr')[0]?.textContent ?? '';
  expect(first.indexOf('revenue')).toBeGreaterThanOrEqual(-1);
  expect(runs).toHaveLength(0);
  el.values = [];
  await el.updateComplete;
  expect(q(el, 'table')).not.toBeNull();
});

test('PIVO-A03-F07 null handling rules and cell errors', async () => {
  const data = [
    g(1, 10),
    g(1, ''),
    g(1, 'N/A'),
    g(1, 'abc'),
    g(1, '20'),
    g(1, null),
  ];
  const run = (nh: Record<string, unknown>) =>
    eng(data, {
      rows: [],
      nullHandling: nh,
      values: [
        { field: 'v', aggregate: 'average' },
        { field: 'v', aggregate: 'count' },
      ],
    });
  const ign = run({ treatAs: 'ignore', nullTokens: ['N/A'] });
  expect(cell(ign, [], 0)).toBe(10);
  const coerce = run({ treatAs: 'ignore', coerceNumericStrings: true });
  expect(cell(coerce, [], 0)).toBe(15);
  const zero = run({
    treatAs: 'zero',
    nullTokens: ['N/A'],
    coerceNumericStrings: true,
  });
  expect(cell(zero, [], 0)).toBeLessThan(cell(coerce, [], 0) as number);
  expect(cell(zero, [], 1)).toBeGreaterThan(cell(ign, [], 1) as number);
  const err = run({ treatAs: 'error' });
  const errors: unknown[] = [];
  err.on('cellError', (d) => errors.push(d));
  const r = err.compute();
  expect(Object.keys(r.errors ?? {}).length).toBeGreaterThan(0);
  expect(errors.length).toBeGreaterThan(0);
  expect(cell(err, [], 0)).toBeUndefined();
  const el = await make({
    data,
    rows: ['g'],
    columns: [],
    values: [{ field: 'v', aggregate: 'sum' }],
    nullHandling: { treatAs: 'error' },
    errorCellText: 'ERR!',
  });
  const bad = q(el, 'td[aria-invalid="true"]');
  expect(bad?.textContent?.trim()).toBe('ERR!');
  expect(q(el, 'td[data-state="error"]')).not.toBeNull();
});

test('PIVO-A03-F08 total modes recompute, roll up or blank', () => {
  const data = [
    { g: 'a', s: 's1', v: 1 },
    { g: 'a', s: 's1', v: 3 },
    { g: 'a', s: 's2', v: 10 },
  ];
  const mk = (totalMode: string) =>
    eng(data, {
      rows: ['g', 's'],
      values: [
        { field: 'v', aggregate: 'average', totalMode, rollupAggregate: 'sum' },
      ],
    });
  expect(cell(mk('recompute'), ['a'])).toBeCloseTo(14 / 3, 9);
  expect(cell(mk('rollup'), ['a'])).toBe(12);
  const none = mk('none');
  expect(cell(none, ['a'])).toBeUndefined();
  expect(cell(none, ['a', 's1'])).toBe(2);
  expect(none.getCellValue([], [])).toBeUndefined();
});

test('PIVO-A03-F09 weighted average and configuration errors', () => {
  const data = [g(1, 10, { w: 1 }), g(1, 20, { w: 3 }), g(1, 50, { w: null })];
  const e = eng(data, {
    rows: [],
    values: [
      { field: 'v', aggregate: 'weightedAvg', weightField: 'w' },
      { field: 'v', aggregate: 'average' },
    ],
  });
  expect(cell(e, [], 0)).toBe(17.5);
  expect(cell(e, [], 1)).not.toBe(17.5);
  const zero = eng([g(1, 5, { w: 0 })], {
    rows: [],
    values: [
      {
        field: 'v',
        aggregate: 'weightedAvg',
        weightField: 'w',
        zeroWeightResult: 'zero',
      },
    ],
  });
  expect(cell(zero)).toBe(0);
  const neg = eng([g(1, 10, { w: -1 }), g(1, 20, { w: 1 })], {
    rows: [],
    values: [
      {
        field: 'v',
        aggregate: 'weightedAvg',
        weightField: 'w',
        excludeNegativeWeights: true,
      },
    ],
  });
  expect(cell(neg)).toBe(20);
  const bad = new PivotEngine();
  bad.setData(data);
  const res = bad.setLayout({
    rows: [],
    columns: [],
    values: [{ field: 'v', aggregate: 'weightedAvg' }],
  });
  expect(res.rejected[0]?.reason).toMatch(/weightField/);
});

test('PIVO-A03-F10 custom aggregates register, isolate errors and unregister', async () => {
  const el = await make({ values: [{ field: 'revenue' }] });
  const registered = record(el, 'war-aggregate-registered');
  const range = {
    init: () => ({ lo: Infinity, hi: -Infinity }),
    add: (s: { lo: number; hi: number }, v: unknown) => {
      if (typeof v === 'number') {
        s.lo = Math.min(s.lo, v);
        s.hi = Math.max(s.hi, v);
      }
      return s;
    },
    merge: (a: { lo: number; hi: number }, b: { lo: number; hi: number }) => ({
      lo: Math.min(a.lo, b.lo),
      hi: Math.max(a.hi, b.hi),
    }),
    result: (s: { lo: number; hi: number }) => s.hi - s.lo,
    capabilities: { merge: true },
    label: 'Range',
  };
  expect(() => el.registerAggregate('sum', range)).toThrow(/built-in/);
  el.registerAggregate('range', range);
  expect(registered).toHaveLength(1);
  el.values = [{ field: 'revenue', aggregate: 'range' }];
  await el.updateComplete;
  const rev = sales().map((r) => r.revenue);
  expect(el.getCellValue([], [])).toBe(Math.max(...rev) - Math.min(...rev));
  el.registerAggregate('boom', {
    init: () => 0,
    add: (s: number) => s,
    result: () => {
      throw new Error('x');
    },
  });
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  el.values = [{ field: 'revenue', aggregate: 'boom' }];
  await el.updateComplete;
  expect(q(el, 'td[data-state="error"]')).not.toBeNull();
  el.values = [{ field: 'revenue', aggregate: 'range' }];
  await el.updateComplete;
  expect(el.unregisterAggregate('range')).toBe(true);
  await el.updateComplete;
  expect(typeof el.getCellValue([], [])).toBe('number');
});

test('PIVO-A03-F11 calculated fields: row and measure scope, no eval', async () => {
  const el = await make({
    data: sales().map((r) => ({ ...r, cost: r.revenue / 2 })),
    values: [{ field: 'Margin', aggregate: 'sum' }, { field: 'Margin %' }],
    calculatedFields: [
      { name: 'Margin', expression: 'revenue - cost', scope: 'row' },
      {
        name: 'Margin %',
        expression: 'Sum(Margin) / Sum(revenue)',
        scope: 'measure',
      },
    ],
  });
  const rev = sales().reduce((a, r) => a + r.revenue, 0);
  expect(el.getCellValue([], [], 0)).toBeCloseTo(rev / 2, 6);
  expect(el.getCellValue([], [], 1)).toBeCloseTo(0.5, 9);
  expect(parseExpression('[Unit Price] * 2 ^ 2').type).toBe('bin');
  const bad = el.addCalculatedField({ name: 'X', expression: 'nope + 1' });
  expect(bad.valid).toBe(false);
  expect(bad.diagnostics[0]?.code).toBe('EXPR_UNKNOWN_FIELD');
  const ok = el.addCalculatedField({ name: 'Dbl', expression: 'revenue * 2' });
  expect(ok.valid).toBe(true);
  const fn = vi.spyOn(globalThis, 'Function');
  el.removeCalculatedField('Dbl');
  await el.updateComplete;
  expect(fn).not.toHaveBeenCalled();
  const div = eng([g(1, 4)], { rows: [], values: [{ field: 'v' }] });
  expect(div.getCellValue([], [])).toBe(4);
});

test('PIVO-A03-F12 expression functions, diagnostics and limits', () => {
  expect(
    getExpressionValidation('IF(ISBLANK([Discount]), 0, [Discount]) * [Units]')
      .valid,
  ).toBe(true);
  const typo = getExpressionValidation('IFF(1, 2, 3)');
  expect(typo.diagnostics[0]?.code).toBe('EXPR_UNKNOWN_FUNCTION');
  expect(typo.diagnostics[0]?.range.end).toBeGreaterThan(0);
  const deep = getExpressionValidation('('.repeat(1000) + '1' + ')'.repeat(1000));
  expect(deep.valid).toBe(false);
  const long = getExpressionValidation('1+'.repeat(2000) + '1', {
    limits: { maxLength: 100 },
  });
  expect(long.diagnostics[0]?.code).toBeDefined();
  const el = document.createElement('war-pivot-grid');
  expect(el.validateExpression('a +').valid).toBe(false);
  const cyc = el.validateExpression('1');
  expect(cyc.references).toEqual([]);
});

test('PIVO-A03-F13 calculated items add a marked member', async () => {
  const el = await make({
    rows: ['region'],
    columns: [],
    calculatedItems: [
      { field: 'region', name: 'Coastal', expression: '[East] + [West]' },
    ],
  });
  const r = el.getResult()!;
  const coastal = r.rowTree.children.find((c) => c.label === 'Coastal');
  expect(coastal?.calculated).toBe(true);
  const east = el.getCellValue(['East'], []) as number;
  const west = el.getCellValue(['West'], []) as number;
  expect(el.getCellValue(['Coastal'], [])).toBe(east + west);
  const grand = sales().reduce((a, x) => a + x.revenue, 0);
  expect(el.getCellValue([], [])).toBe(grand);
  expect(q(el, '.calc-mark')).not.toBeNull();
  expect(
    el.addCalculatedItem({
      field: 'region',
      name: 'North',
      expression: '[East]',
    }),
  ).toBe(true);
  await el.updateComplete;
  expect(el.getResult()?.diagnostics?.some((d) => /collides/.test(d))).toBe(
    true,
  );
});

test('PIVO-A03-F14 percent of grand, row and column total', async () => {
  const el = await make({
    values: [{ field: 'revenue', showValuesAs: { mode: 'percentOfRowTotal' } }],
  });
  const cats = ['Books', 'Games', 'Toys'];
  const sum = cats.reduce(
    (a, c) => a + ((el.getCellValue(['North'], [c]) as number) ?? 0),
    0,
  );
  expect(sum).toBeCloseTo(1, 9);
  expect(el.getCellValue(['North'], [])).toBe(1);
  const runs = record(el, 'war-aggregation-complete');
  const changes = record(el, 'war-show-values-as-change');
  el.setValueField('revenue', {
    showValuesAs: { mode: 'percentOfColumnTotal' },
  });
  await el.updateComplete;
  expect(runs).toHaveLength(0);
  expect(changes).toHaveLength(1);
  const col = ['North', 'South', 'East', 'West'].reduce(
    (a, r) => a + ((el.getCellValue([r], ['Books']) as number) ?? 0),
    0,
  );
  expect(col).toBeCloseTo(1, 9);
  const raw = el.getCellValue([], [], 0, { raw: true }) as number;
  expect(raw).toBe(sales().reduce((a, r) => a + r.revenue, 0));
  expect(qa(el, 'td')[0]?.textContent).toMatch(/%/);
});

test('PIVO-A03-F15 percent of parent total with baseField', () => {
  const data = [
    { c: 'A', p: 'p1', v: 10 },
    { c: 'A', p: 'p2', v: 30 },
    { c: 'B', p: 'p3', v: 60 },
  ];
  const mk = (showValuesAs: Record<string, unknown>) =>
    eng(data, {
      rows: ['c', 'p'],
      values: [{ field: 'v', showValuesAs }],
    });
  const e = mk({ mode: 'percentOfParentRowTotal' });
  expect(cell(e, ['A', 'p1'])).toBeCloseTo(0.25, 9);
  expect(cell(e, ['A'])).toBeCloseTo(0.4, 9);
  const base = mk({ mode: 'percentOfParentRowTotal', baseField: 'c' });
  expect(cell(base, ['A', 'p2'])).toBeCloseTo(0.75, 9);
  const zero = eng([{ c: 'A', p: 'x', v: 0 }], {
    rows: ['c', 'p'],
    values: [{ field: 'v', showValuesAs: { mode: 'percentOfParentRowTotal' } }],
  });
  expect(cell(zero, ['A', 'x'])).toBeUndefined();
});

const months = ['m1', 'm2', 'm3'];
const series: { r: string; m: string; v: number | null }[] = months.map(
  (m, i) => ({ r: 'x', m, v: [10, 25, 15][i] as number }),
);
const byMonth = (showValuesAs: Record<string, unknown>, data = series) =>
  eng(data, {
    rows: ['r'],
    columns: ['m'],
    values: [{ field: 'v', showValuesAs }],
  });
const at = (e: PivotEngine, m: string[]) => e.getCellValue(['x'], m, 0);

test('PIVO-A03-F16 difference from previous and a fixed base', () => {
  const d = byMonth({
    mode: 'differenceFrom',
    baseField: 'm',
    baseItem: '(previous)',
  });
  expect(at(d, ['m1'])).toBeUndefined();
  expect(at(d, ['m2'])).toBe(15);
  expect(at(d, ['m3'])).toBe(-10);
  expect(at(d, [])).toBeUndefined();
  const p = byMonth({
    mode: 'percentDifferenceFrom',
    baseField: 'm',
    baseItem: 'm1',
  });
  expect(at(p, ['m2'])).toBeCloseTo(1.5, 9);
  expect(at(p, ['m1'])).toBe(0);
  const missing = byMonth({
    mode: 'differenceFrom',
    baseField: 'm',
    baseItem: 'nope',
    missingBase: 'zero',
  });
  expect(at(missing, ['m2'])).toBe(25);
  const zeroBase = byMonth(
    { mode: 'percentDifferenceFrom', baseField: 'm', baseItem: 'm1' },
    [
      { r: 'x', m: 'm1', v: 0 },
      { r: 'x', m: 'm2', v: 5 },
    ],
  );
  expect(at(zeroBase, ['m2'])).toBeUndefined();
  const diag = byMonth({ mode: 'differenceFrom', baseField: 'zzz' });
  expect(diag.compute().diagnostics?.[0]).toMatch(/not on an axis/);
});

test('PIVO-A03-F17 running total, percent and reset on parent', () => {
  const run = byMonth({ mode: 'runningTotal', baseField: 'm' });
  expect([at(run, ['m1']), at(run, ['m2']), at(run, ['m3'])]).toEqual([
    10, 35, 50,
  ]);
  const pct = byMonth({ mode: 'percentRunningTotal', baseField: 'm' });
  expect(at(pct, ['m3'])).toBe(1);
  const nested = eng(
    [
      { y: '1', m: 'a', v: 1 },
      { y: '1', m: 'b', v: 2 },
      { y: '2', m: 'a', v: 4 },
      { y: '2', m: 'b', v: 8 },
    ],
    {
      rows: [],
      columns: ['y', 'm'],
      values: [
        {
          field: 'v',
          showValuesAs: {
            mode: 'runningTotal',
            baseField: 'm',
            resetOnParent: true,
          },
        },
      ],
    },
  );
  expect(nested.getCellValue([], ['2', 'b'])).toBe(12);
  expect(nested.getCellValue([], ['2', 'a'])).toBe(4);
  const carry = byMonth({ mode: 'runningTotal', baseField: 'm' }, [
    { r: 'x', m: 'm1', v: 5 },
    { r: 'x', m: 'm2', v: null },
    { r: 'x', m: 'm3', v: 1 },
  ]);
  expect(at(carry, ['m3'])).toBe(6);
});

test('PIVO-A03-F18 rank with tie methods', () => {
  const data = [10, 10, 5].map((v, i) => ({ r: 'x', m: `s${i}`, v }));
  const rank = (tieMethod: string, mode = 'rankDescending') =>
    ['s0', 's1', 's2'].map((m) =>
      at(byMonth({ mode, baseField: 'm', tieMethod }, data), [m]),
    );
  expect(rank('competition')).toEqual([1, 1, 3]);
  expect(rank('dense')).toEqual([1, 1, 2]);
  expect(rank('ordinal')).toEqual([1, 2, 3]);
  expect(rank('competition', 'rankAscending')).toEqual([2, 2, 1]);
  expect(
    at(byMonth({ mode: 'rankDescending', baseField: 'm' }, data), []),
  ).toBeUndefined();
});

test('PIVO-A03-F19 index and its guards', () => {
  const data = [
    { r: 'a', c: 'x', v: 10 },
    { r: 'a', c: 'y', v: 30 },
    { r: 'b', c: 'x', v: 20 },
    { r: 'b', c: 'y', v: 40 },
  ];
  const e = eng(data, {
    rows: ['r'],
    columns: ['c'],
    values: [{ field: 'v', showValuesAs: { mode: 'index' } }],
  });
  expect(e.getCellValue(['a'], ['x'])).toBeCloseTo((10 * 100) / (40 * 30), 9);
  expect(e.getCellValue([], [])).toBe(1);
  const nonAdd = eng(data, {
    rows: ['r'],
    columns: ['c'],
    values: [
      { field: 'v', aggregate: 'average', showValuesAs: { mode: 'index' } },
    ],
  });
  expect(nonAdd.getCellValue(['a'], ['x'])).toBeUndefined();
  expect(nonAdd.compute().diagnostics?.[0]).toMatch(/additive/);
  const neg = eng([{ r: 'a', c: 'x', v: -5 }], {
    rows: ['r'],
    columns: ['c'],
    values: [{ field: 'v', showValuesAs: { mode: 'index' } }],
  });
  expect(neg.getCellValue(['a'], ['x'])).toBeUndefined();
});

test('PIVO-A03-F20 value field dialog, cancellable changes and config round trip', async () => {
  const el = await make({
    allowValueFieldConfig: true,
    allowedAggregates: ['sum', 'average', 'count'],
    values: [{ field: 'revenue', aggregate: 'sum' }],
  });
  const changing = record(el, 'war-value-field-changing');
  const changed = record(el, 'war-value-field-changed');
  const th = q(el, 'th[data-value-id]') ?? q(el, 'thead th');
  el.openValueFieldDialog('revenue', th);
  await el.updateComplete;
  const dialog = q(el, '[role="dialog"]');
  expect(dialog?.getAttribute('aria-modal')).toBe('true');
  const options = qa(el, '[data-field="aggregate"] option').map((o) =>
    o.getAttribute('value'),
  );
  expect(options.sort()).toEqual(['average', 'count', 'sum']);
  await key(el, dialog, 'Escape');
  expect(q(el, '[role="dialog"]')).toBeNull();
  expect(el.setValueField('revenue', { aggregate: 'median' })).toBe(false);
  el.addEventListener('war-value-field-changing', (e) => e.preventDefault(), {
    once: true,
  });
  expect(el.setValueField('revenue', { aggregate: 'average' })).toBe(false);
  expect(
    el.setValueField('revenue', { aggregate: 'average', caption: 'Avg' }),
  ).toBe(true);
  expect(changing).toHaveLength(2);
  expect(changed).toHaveLength(1);
  await el.updateComplete;
  const cfg = el.getPivotConfig();
  const before = JSON.stringify(el.getResult()?.cells);
  el.setPivotConfig(JSON.parse(JSON.stringify(cfg)) as typeof cfg);
  await el.updateComplete;
  expect(JSON.stringify(el.getResult()?.cells)).toBe(before);
  el.setValueField('revenue', {
    aggregate: 'sum',
    showValuesAs: { mode: 'index' },
  });
  el.setValueField('revenue', { aggregate: 'average' });
  expect(el.getValueField('revenue')?.showValuesAs?.mode).toBe('none');
});

test('PIVO-A03-F21 compensated sums, decimal mode and precision warnings', async () => {
  const data = Array.from({ length: 2000 }, (_, i) => g(i, 0.1));
  const sumOf = (numericMode?: string, decimalScale?: number) =>
    cell(
      eng(data, {
        rows: [],
        ...(numericMode ? { numericMode } : {}),
        ...(decimalScale === undefined ? {} : { decimalScale }),
        values: [{ field: 'v' }],
      }),
    ) as number;
  expect(sumOf()).toBe(200);
  expect(sumOf('decimal', 2)).toBe(200);
  expect(sumOf('float')).not.toBe(200);
  const e = eng([g(1, 2 ** 53 + 2), g(1, 1)], {
    rows: [],
    values: [{ field: 'v' }],
  });
  const warns: unknown[] = [];
  e.on('precisionWarning', (d) => warns.push(d));
  e.compute();
  expect(warns).toHaveLength(1);
  const el = await make({ numericMode: 'decimal', decimalScale: 2 });
  expect(el.numericMode).toBe('decimal');
});

test('PIVO-A03-F21 the element shows a precision status region and clears it', async () => {
  const big = [
    { g: 'a', v: 2 ** 53 + 2 },
    { g: 'a', v: 1 },
  ];
  const el = await make(
    { rows: ['g'], columns: [], values: [{ field: 'v' }] },
    big,
  );
  await el.updateComplete;
  const note = q(el, '[data-precision-warning]');
  expect(note?.getAttribute('role')).toBe('status');
  expect(note?.textContent).toMatch(/Precision warning/);
  el.data = [{ g: 'a', v: 1 }];
  await el.updateComplete;
  await el.updateComplete;
  expect(q(el, '[data-precision-warning]')).toBeNull();
});

test('PIVO-A03-F13 show values as goes through the element property', async () => {
  const el = await make({
    rows: ['region'],
    columns: [],
    values: [{ field: 'revenue', showValuesAs: { mode: 'percentOfGrandTotal' } }],
  });
  const total = el.getCellValue([], []);
  expect(total).toBe(1);
  el.values = [{ field: 'revenue', showValuesAs: { mode: 'none' } }];
  await el.updateComplete;
  expect(el.getCellValue([], [])).toBeGreaterThan(1);
});
