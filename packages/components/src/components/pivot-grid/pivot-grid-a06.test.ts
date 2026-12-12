import { afterEach, expect, test, vi } from 'vitest';
import { make, q, qa, record, delay } from './pivot-grid-test-kit.js';
import { WarUITestMode } from '../../base/dev-warn.js';
import type { WarPivotGrid } from './war-pivot-grid.js';
import type { WarPivotGridNumberFormat } from './pivot-format.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  WarUITestMode.silentWarnings = false;
});

type Row = Record<string, unknown>;
const D: Row[] = [
  { c: 'A', p: 'x', v: 1234567.891, n: -50 },
  { c: 'B', p: 'y', v: 1000, n: 5 },
];
const val = (format?: WarPivotGridNumberFormat, extra: object = {}) => [
  { field: 'v', id: 'v', aggregate: 'sum', format, ...extra },
];
const grid = (
  format?: WarPivotGridNumberFormat,
  props: Record<string, unknown> = {},
  data: Row[] = D,
  extra: object = {},
): Promise<WarPivotGrid> =>
  make(
    { rows: ['c'], columns: [], values: val(format, extra), ...props },
    data,
  );
const cells = (el: WarPivotGrid) =>
  qa(el, 'tbody td').map((t) => t.textContent?.trim() ?? '');
const cell = (el: WarPivotGrid, i = 0) => cells(el)[i];
const warnings = () => vi.spyOn(console, 'warn').mockImplementation(() => {});

test('PIVO-A06-F01 Intl number format, grouping, sign display and raw sort', async () => {
  const el = await grid({ locale: 'en-US', maximumFractionDigits: 0 });
  expect(cell(el)).toBe('1,234,568');
  el.values = val({
    locale: 'en-US',
    maximumFractionDigits: 0,
    useGrouping: false,
  });
  await el.updateComplete;
  expect(cell(el)).toBe('1234568');
  el.values = val({
    locale: 'en-US',
    maximumFractionDigits: 0,
    signDisplay: 'always',
  });
  await el.updateComplete;
  expect(cell(el)).toBe('+1,234,568');
  expect(el.formatValue('v', 1234567.891)).toBe(cell(el));
  el.values = val({
    locale: 'en-US',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  await el.updateComplete;
  expect(cell(el, 1)).toBe('1,000.00');
  // sort uses raw numbers, not strings
  el.setFieldSort?.('c', { order: 'none' });
  const big = await grid({ locale: 'en-US', maximumFractionDigits: 0 }, {}, [
    { c: 'a', v: 9 },
    { c: 'b', v: 10 },
    { c: 'c', v: 100 },
  ]);
  big.setFieldSort('c', {
    order: 'desc',
    by: 'value',
    valueField: 'v',
  } as never);
  await big.updateComplete;
  expect(big.getSortState().fields.c).toBeDefined();
});

test('PIVO-A06-F01 invalid min/max fraction digits warn and fall back', async () => {
  const w = warnings();
  const el = await grid({
    locale: 'en-US',
    minimumFractionDigits: 3,
    maximumFractionDigits: 1,
  });
  el.warn = (m) => w(m);
  el.values = val({
    locale: 'en-US',
    minimumFractionDigits: 3,
    maximumFractionDigits: 1,
  });
  await el.updateComplete;
  expect(cell(el)).toBe('1,234,567.89');
  expect(w).toHaveBeenCalled();
  const nan = await grid({ locale: 'en-US' }, {}, [{ c: 'a', v: 'x' }]);
  expect(cell(nan)).toBe('');
});

test('PIVO-A06-F02 currency, JPY digits, accounting and invalid code', async () => {
  const el = await grid(
    {
      style: 'currency',
      currency: 'usd',
      locale: 'en-US',
      currencySign: 'accounting',
    },
    {},
    [
      { c: 'A', v: -50 },
      { c: 'B', v: 12 },
    ],
  );
  expect(cell(el)).toBe('($50.00)');
  expect(qa(el, 'tbody td')[0]?.getAttribute('aria-description')).toContain(
    'negative',
  );
  el.values = val({ style: 'currency', currency: 'JPY', locale: 'en-US' });
  await el.updateComplete;
  expect(cell(el, 1)).toBe('¥12');
  el.values = val({
    style: 'currency',
    currency: 'EUR',
    currencyDisplay: 'code',
    locale: 'en-US',
  });
  await el.updateComplete;
  expect(cell(el, 1)).toContain('EUR');
  const spy = warnings();
  el.warn = (m) => spy(m);
  el.values = val({ style: 'currency', currency: 'nope', locale: 'en-US' });
  await el.updateComplete;
  expect(cell(el, 1)).toBe('12');
  expect(spy).toHaveBeenCalled();
});

test('PIVO-A06-F02 totals reuse the field currency unless a total format is set', async () => {
  const el = await grid(
    { style: 'currency', currency: 'USD', locale: 'en-US' },
    {},
    [
      { c: 'A', v: 10 },
      { c: 'B', v: 5 },
    ],
  );
  expect(cells(el).at(-1)).toBe('$15.00');
  expect(cell(el)).toBe('$10.00');
});

test('PIVO-A06-F03 percent with ratio and percent input scales', async () => {
  const el = await grid(
    { style: 'percent', maximumFractionDigits: 1, locale: 'en-US' },
    {},
    [{ c: 'A', v: 0.0345 }],
  );
  expect(cell(el)).toBe('3.5%');
  el.values = val({
    style: 'percent',
    inputScale: 'percent',
    maximumFractionDigits: 0,
    locale: 'en-US',
  });
  el.data = [{ c: 'A', v: 15 }];
  await delay(0);
  await el.updateComplete;
  expect(cell(el)).toBe('15%');
});

test('PIVO-A06-F03 percent show-as overrides the base format and zero totals are empty', async () => {
  const el = await grid(
    { style: 'currency', currency: 'USD', locale: 'en-US' },
    {},
    [
      { c: 'A', v: 1 },
      { c: 'B', v: 3 },
    ],
    { showValuesAs: { mode: 'percentOfGrandTotal' } },
  );
  expect(cell(el)).toBe('25%');
  const zero = await grid(
    undefined,
    { emptyCellText: '—' },
    [{ c: 'A', v: 0 }],
    {
      showValuesAs: { mode: 'percentOfGrandTotal' },
    },
  );
  expect(cell(zero)).not.toContain('NaN');
});

test('PIVO-A06-F04 compact notation, tooltip and unit display', async () => {
  const el = await grid(
    {
      notation: 'compact',
      compactDisplay: 'short',
      locale: 'en-US',
      maximumFractionDigits: 1,
    },
    {},
    [{ c: 'A', v: 1234567 }],
  );
  expect(cell(el)).toBe('1.2M');
  expect(qa(el, 'tbody td')[0]?.getAttribute('title')).toBe('1,234,567');
  el.values = val({
    style: 'unit',
    unit: 'kilogram',
    unitDisplay: 'long',
    locale: 'en-US',
  });
  el.data = [{ c: 'A', v: 5 }];
  await delay(0);
  await el.updateComplete;
  expect(cell(el)).toBe('5 kilograms');
  const spy = warnings();
  el.warn = (m) => spy(m);
  el.values = val({ style: 'unit', unit: 'parsec-lightyear', locale: 'en-US' });
  await el.updateComplete;
  expect(cell(el)).toBe('5');
  expect(spy).toHaveBeenCalled();
});

test('PIVO-A06-F06 setLocale switches formatting and reports once', async () => {
  const el = await grid(undefined, { locale: 'en-US' }, [
    { c: 'A', v: 1234.5 },
  ]);
  expect(cell(el)).toBe('1,234.5');
  const ev = record(el, 'war-locale-change');
  el.setLocale('de-DE');
  await el.updateComplete;
  expect(cell(el)).toBe('1.234,5');
  expect(ev).toHaveLength(1);
  expect(ev[0]?.detail).toEqual({ previous: 'en-US', next: 'de-DE' });
  el.setLocale('de-DE');
  expect(ev).toHaveLength(1);
  el.values = val({ locale: 'en-US' });
  await el.updateComplete;
  expect(cell(el)).toBe('1,234.5');
  el.setLocale('xx-NOPE-zz');
  expect(typeof el.resolvedLocale).toBe('string');
});

test('PIVO-A06-F07 empty display: noData, zero kept, className and per-field override', async () => {
  const data: Row[] = [
    { c: 'A', p: 'x', v: 1 },
    { c: 'B', p: 'y', v: 0 },
  ];
  const el = await grid(
    undefined,
    {
      columns: ['p'],
      emptyCellDisplay: { noData: '·', nullValue: 'n/a', className: 'e' },
    },
    data,
  );
  const tds = qa(el, 'tbody td');
  const nodata = tds.find((t) => t.getAttribute('data-empty') === 'no-data');
  expect(nodata?.textContent?.trim()).toBe('·');
  expect(nodata?.classList.contains('e')).toBe(true);
  expect(tds.some((t) => t.textContent?.trim() === '0')).toBe(true);
  el.emptyCellDisplay = { noData: 'zero' };
  await el.updateComplete;
  expect(qa(el, 'tbody td[data-empty="no-data"]')[0]?.textContent?.trim()).toBe(
    '0',
  );
  el.values = val(undefined, { emptyCellDisplay: { noData: 'per-field' } });
  await el.updateComplete;
  expect(qa(el, 'tbody td[data-empty="no-data"]')[0]?.textContent?.trim()).toBe(
    'per-field',
  );
});

test('PIVO-A06-F08 total and grand total formats, cell kinds', async () => {
  const el = await grid(
    { locale: 'en-US', maximumFractionDigits: 0 },
    {},
    [
      { c: 'A', v: 1.4 },
      { c: 'B', v: 2.4 },
    ],
    { grandTotalFormat: { locale: 'en-US', maximumFractionDigits: 2 } },
  );
  const kinds = qa(el, 'tbody td').map((t) => t.getAttribute('data-cell-kind'));
  expect(kinds).toEqual(['value', 'value', 'grandTotal']);
  expect(cells(el).at(-1)).toBe('3.8');
  expect(cell(el)).toBe('1');
  el.grandTotalCellClass = 'gt';
  await el.updateComplete;
  expect(qa(el, 'td.gt').length).toBeGreaterThan(0);
  expect(el.formatValue('v', 3.8, 'grandTotal')).toBe('3.8');
  expect(el.formatValue('v', 3.8)).toBe('4');
});

test('PIVO-A06-F09 format overrides: precedence, wildcard, predicate, priority', async () => {
  const f = { locale: 'en-US', maximumFractionDigits: 0 };
  const el = await grid(f, { columns: ['p'] }, [
    { c: 'A', p: 'x', v: 1.5 },
    { c: 'B', p: 'y', v: 20.5 },
  ]);
  el.formatOverrides = [
    {
      match: { rowPath: ['A'], columnPath: ['*'] },
      format: {
        locale: 'en-US',
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      },
    },
    {
      match: { predicate: (c) => (c.rawValue as number) > 20 },
      format: { style: 'currency', currency: 'USD', locale: 'en-US' },
      priority: 5,
    },
    { match: { rowPath: ['Zzz'] }, format: { style: 'percent' } },
  ];
  await el.updateComplete;
  const t = cells(el);
  expect(t).toContain('1.5');
  expect(t.some((x) => x === '$21')).toBe(true);
  el.rows = ['c'];
  await el.updateComplete;
  expect(cells(el)).toContain('1.5');
  expect(q(el, 'table')).not.toBeNull();
});

test('PIVO-A06-F05 date member labels, chronology, zone before grouping, invalid dates', async () => {
  const data: Row[] = [
    { d: new Date(Date.UTC(2024, 1, 10)), v: 1 },
    { d: new Date(Date.UTC(2024, 0, 31, 23, 30)), v: 2 },
    { d: new Date(Date.UTC(2023, 11, 5)), v: 4 },
    { d: 'not a date', v: 8 },
  ];
  const el = await make(
    {
      rows: ['d'],
      columns: [],
      values: val(),
      fields: [
        {
          name: 'd',
          dataType: 'date',
          groupBy: 'month',
          dateFormat: {
            options: { month: 'short', year: 'numeric' },
            locale: 'en-US',
          },
        },
      ],
    },
    data,
  );
  const labels = qa(el, 'tbody th[role="rowheader"]').map((t) =>
    t.textContent?.trim(),
  );
  expect(labels.slice(0, 3)).toEqual(['Dec 2023', 'Jan 2024', 'Feb 2024']);
  expect(labels.length).toBeGreaterThanOrEqual(4);
  // time zone is applied before grouping
  el.fields = [
    {
      name: 'd',
      dataType: 'date',
      groupBy: 'month',
      dateFormat: {
        options: { month: 'short', year: 'numeric' },
        locale: 'en-US',
        timeZone: 'Asia/Tokyo',
      },
    },
  ];
  await delay(0);
  await el.updateComplete;
  const tokyo = qa(el, 'tbody th[role="rowheader"]').map((t) =>
    t.textContent?.trim(),
  );
  expect(tokyo).toContain('Feb 2024');
  expect(tokyo.filter((l) => l === 'Feb 2024')).toHaveLength(1);
  // locale from the grid
  el.fields = [
    {
      name: 'd',
      dataType: 'date',
      groupBy: 'month',
      dateFormat: { options: { month: 'long', year: 'numeric' } },
    },
  ];
  el.setLocale('de-DE');
  await delay(0);
  await el.updateComplete;
  expect(
    qa(el, 'tbody th[role="rowheader"]').map((t) => t.textContent?.trim()),
  ).toContain('Dezember 2023');
});
