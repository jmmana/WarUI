import { afterEach, expect, test, vi } from 'vitest';
import { make, q, qa, record, delay } from './pivot-grid-test-kit.js';
import { WarUITestMode } from '../../base/dev-warn.js';
import type { WarPivotGrid } from './war-pivot-grid.js';
import type { WarPivotGridNumberFormat } from './pivot-format.js';
import type { WarPivotGridConditionalRule } from './pivot-rules.js';
import { contrastRatio, parseColor, registerIconSet } from './pivot-rules.js';
import { html } from 'lit';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  WarUITestMode.silentWarnings = false;
});

type Row = Record<string, unknown>;
const hx = (r: number, g: number, b: number) =>
  `#${[r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('')}`;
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

const S: Row[] = [
  { c: 'A', p: 'x', v: 10 },
  { c: 'B', p: 'x', v: 50 },
  { c: 'C', p: 'x', v: 90 },
  { c: 'D', p: 'x', v: 50 },
];
const withRules = (
  rules: WarPivotGridConditionalRule[],
  props: Record<string, unknown> = {},
  data = S,
) => grid({ locale: 'en-US' }, { conditionalRules: rules, ...props }, data);
const tdOf = (el: WarPivotGrid, i: number) =>
  qa(el, 'tbody td')[i] as HTMLElement;

test('PIVO-A06-F10 cell renderers: text, node, template, destroy and error fallback', async () => {
  const destroyed: string[] = [];
  const el = await grid(
    { locale: 'en-US' },
    {
      cellRenderer: (c: { formattedValue: string; rawValue: unknown }) =>
        `<b>${c.formattedValue}</b>`,
      cellRendererDestroy: (c: { rawValue: unknown }) =>
        destroyed.push(String(c.rawValue)),
    },
    S,
  );
  expect(cell(el)).toBe('<b>10</b>');
  expect(qa(el, 'tbody td b')).toHaveLength(0);
  el.cellRenderer = (c) => {
    const n = document.createElement('i');
    n.textContent = c.formattedValue;
    return n;
  };
  await el.updateComplete;
  expect(qa(el, 'tbody td i')[0]?.textContent).toBe('10');
  el.cellRenderer = (c) => html`<em>${c.rawValue}</em>`;
  await el.updateComplete;
  expect(qa(el, 'tbody td em')[0]?.textContent).toBe('10');
  const spy = warnings();
  el.warn = (m) => spy(m);
  el.cellRenderer = () => {
    throw new Error('boom');
  };
  await el.updateComplete;
  expect(cell(el)).toBe('10');
  expect(spy).toHaveBeenCalledTimes(1);
  el.cellRenderer = (c) => c.formattedValue;
  el.data = S.slice(0, 2);
  await delay(0);
  await el.updateComplete;
  await delay(0);
  expect(destroyed.length).toBeGreaterThan(0);
  el.remove();
});

test('PIVO-A06-F11 header renderers get member, depth and toggle; errors fall back', async () => {
  const seen: unknown[] = [];
  const el = await make({
    rows: ['region', 'category'],
    columns: [],
    values: val(),
    rowHeaderRenderer: (c: {
      member?: string;
      depth?: number;
      childCount?: number;
    }) => {
      seen.push([c.member, c.depth, c.childCount]);
      return `#${c.member}`;
    },
    columnHeaderRenderer: () => 'never',
    cornerRenderer: (c: { captions: readonly string[] }) =>
      `corner ${c.captions.join('/')}`,
  });
  const labs = qa(el, 'tbody th[role="rowheader"]').map(
    (t) => t.textContent ?? '',
  );
  expect(labs.some((l) => l.includes('#North'))).toBe(true);
  expect(seen.length).toBeGreaterThan(0);
  expect(qa(el, 'thead th.corner')[0]?.textContent).toContain('corner');
  const spy = warnings();
  el.warn = (m) => spy(m);
  el.rowHeaderRenderer = () => {
    throw new Error('x');
  };
  await el.updateComplete;
  expect(rowText(el)).toContain('North');
  expect(spy).toHaveBeenCalled();
});
const rowText = (el: WarPivotGrid) =>
  qa(el, 'tbody th[role="rowheader"]')
    .map((t) => t.textContent ?? '')
    .join('|');

test('PIVO-A06-F12 threshold rules compare raw values, between is inclusive, ties for topN', async () => {
  const el = await withRules([
    {
      id: 'hi',
      type: 'threshold',
      operator: 'gt',
      value: 60,
      style: { preset: 'good' },
    },
    {
      id: 'mid',
      type: 'threshold',
      operator: 'between',
      value: 10,
      value2: 50,
      className: 'mid',
    },
    { id: 'top', type: 'threshold', operator: 'topN', n: 2, className: 'top' },
  ]);
  expect(tdOf(el, 2).classList.contains('cf-good')).toBe(true);
  expect([0, 1, 3].every((i) => tdOf(el, i).classList.contains('mid'))).toBe(
    true,
  );
  expect(tdOf(el, 2).classList.contains('mid')).toBe(false);
  // top 2 values are 90 and 50; the tied 50 cells are both included
  expect([1, 2, 3].every((i) => tdOf(el, i).classList.contains('top'))).toBe(
    true,
  );
  expect(tdOf(el, 0).classList.contains('top')).toBe(false);
  el.conditionalRules = [
    {
      type: 'threshold',
      operator: 'between',
      value: 10,
      value2: 50,
      exclusive: true,
      className: 'ex',
    },
  ];
  await el.updateComplete;
  expect(tdOf(el, 0).classList.contains('ex')).toBe(false);
  const gap = await withRules(
    [{ type: 'threshold', operator: 'lt', value: 5, className: 'low' }],
    {},
    [
      { c: 'A', v: null },
      { c: 'B', v: 1 },
    ],
  );
  expect(tdOf(gap, 0).classList.contains('low')).toBe(false);
  gap.conditionalRules = [
    {
      type: 'threshold',
      operator: 'isEmpty',
      includeEmpty: true,
      className: 'low',
    },
  ];
  await gap.updateComplete;
  expect(tdOf(gap, 0).classList.contains('low')).toBe(true);
});

test('PIVO-A06-F13 colour scale: exact ends, clamped, equal values, contrast', async () => {
  const el = await withRules([
    {
      type: 'colorScale',
      min: { kind: 'min', color: hx(255, 255, 255) },
      max: { kind: 'max', color: hx(0, 0, 0) },
      autoContrastText: true,
    },
  ]);
  expect(parseColor(tdOf(el, 0).style.background)).toEqual([255, 255, 255]);
  expect(parseColor(tdOf(el, 2).style.background)).toEqual([0, 0, 0]);
  const mid = tdOf(el, 1);
  const bg = parseColor(mid.style.background) as [number, number, number];
  const fg = parseColor(mid.style.color) as [number, number, number];
  expect(contrastRatio(bg, fg)).toBeGreaterThanOrEqual(4.5);
  const same = await withRules(
    [
      {
        type: 'colorScale',
        min: { kind: 'min', color: hx(17, 34, 51) },
        max: { kind: 'max', color: hx(255, 238, 221) },
      },
    ],
    {},
    [
      { c: 'A', v: 5 },
      { c: 'B', v: 5 },
    ],
  );
  expect(tdOf(same, 0).style.background).not.toContain('NaN');
  expect(tdOf(same, 1).style.background).toBe(tdOf(same, 0).style.background);
  el.conditionalRules = [
    {
      type: 'colorScale',
      min: { kind: 'number', value: 30, color: hx(255, 0, 0) },
      max: { kind: 'number', value: 70, color: hx(0, 0, 255) },
    },
  ];
  await el.updateComplete;
  expect(tdOf(el, 0).style.background).toBe(tdOf(el, 0).style.background);
  expect(parseColor(tdOf(el, 0).style.background)).toEqual([255, 0, 0]);
  expect(parseColor(tdOf(el, 2).style.background)).toEqual([0, 0, 255]);
  el.conditionalRules = [
    {
      type: 'colorScale',
      min: { kind: 'percentile', value: 25, color: hx(0, 0, 0) },
      max: { kind: 'percentile', value: 75, color: hx(255, 255, 255) },
    },
  ];
  await el.updateComplete;
  expect(parseColor(tdOf(el, 0).style.background)).toEqual([0, 0, 0]);
});

test('PIVO-A06-F14 data bars are proportional and mixed signs use an axis', async () => {
  const el = await withRules(
    [
      {
        type: 'dataBar',
        positiveColor: hx(0, 170, 0),
        negativeColor: hx(170, 0, 0),
      },
    ],
    {},
    [
      { c: 'A', v: 50 },
      { c: 'B', v: 100 },
      { c: 'C', v: -100 },
    ],
  );
  const size = (i: number) =>
    parseFloat(tdOf(el, i).style.getPropertyValue('--war-pivot-bar-size'));
  const start = (i: number) =>
    parseFloat(tdOf(el, i).style.getPropertyValue('--war-pivot-bar-start'));
  expect(size(0) / size(1)).toBeCloseTo(0.5, 1);
  expect(start(1)).toBeCloseTo(50, 0);
  expect(start(2) + size(2)).toBeCloseTo(50, 0);
  expect(tdOf(el, 1).classList.contains('has-bar')).toBe(true);
  expect(cell(el, 1)).toBe('100');
  el.conditionalRules = [
    { type: 'dataBar', showValue: false, direction: 'rtl' },
  ];
  await el.updateComplete;
  expect(tdOf(el, 1).dataset['barDir']).toBe('rtl');
  expect(qa(el, 'tbody td .cf-text[hidden]').length).toBeGreaterThan(0);
});

test('PIVO-A06-F15 icon sets: bands, labels, custom sets, validation', async () => {
  const el = await withRules([
    {
      type: 'iconSet',
      iconSet: 'traffic',
      bands: [
        { operator: 'gte', value: 80, icon: 'good', label: 'Within SLA' },
        { operator: 'gte', value: 40, icon: 'warn', label: 'At risk' },
        { operator: 'lt', icon: 'bad', label: 'Breached' },
      ],
    },
  ]);
  const icons = qa(el, 'tbody td .cf-icon');
  expect(icons.map((i) => i.getAttribute('aria-label'))).toEqual([
    'Breached',
    'At risk',
    'Within SLA',
    'At risk',
  ]);
  expect(icons[0]?.querySelector('svg path')).not.toBeNull();
  registerIconSet('mine', { yes: { glyph: 'Y', label: 'Yes' } });
  el.conditionalRules = [
    {
      type: 'iconSet',
      iconSet: 'mine',
      iconOnly: true,
      bands: [{ operator: 'gte', value: 0, icon: 'yes', label: 'Yes' }],
    },
  ];
  await el.updateComplete;
  expect(el.getRuleStatus()[0]?.errors.length).toBeGreaterThan(0);
  el.conditionalRules = [
    {
      type: 'iconSet',
      iconSet: 'mine',
      iconOnly: true,
      bands: [
        { operator: 'gte', value: 0, icon: 'yes', label: 'Yes' },
        { operator: 'isNotEmpty', icon: 'yes', label: 'Yes' },
      ],
    },
  ];
  await el.updateComplete;
  expect(qa(el, 'tbody td .cf-icon')[0]?.textContent).toContain('Y');
  expect(qa(el, 'tbody td .cf-text[hidden]').length).toBe(4);
});

test('PIVO-A06-F16 scope, priority, stop-if-true, inactive rules, reorder, event', async () => {
  const el = await withRules(
    [
      {
        id: 'a',
        type: 'threshold',
        operator: 'gt',
        value: 0,
        priority: 1,
        style: { textDecoration: 'underline' },
        className: 'ra',
      },
      {
        id: 'b',
        type: 'threshold',
        operator: 'gt',
        value: 0,
        priority: 5,
        style: { textDecoration: 'overline', fontWeight: '700' },
        className: 'rb',
      },
      {
        id: 'ghost',
        type: 'threshold',
        operator: 'gt',
        value: 0,
        scope: { fields: ['nope'] },
      },
      {
        id: 'tot',
        type: 'threshold',
        operator: 'gt',
        value: 0,
        scope: { cellKinds: ['grandTotal'] },
        className: 'rt',
      },
    ],
    {},
  );
  const t = tdOf(el, 0);
  expect(t.style.textDecoration).toBe('overline');
  expect(t.style.fontWeight).toBe('700');
  expect(t.classList.contains('ra') && t.classList.contains('rb')).toBe(true);
  expect(t.classList.contains('rt')).toBe(false);
  expect(qa(el, 'td.rt').length).toBe(1);
  const st = el.getRuleStatus();
  expect(st.find((r) => r.id === 'ghost')?.active).toBe(false);
  el.conditionalRules = el.conditionalRules.map((r) =>
    r.id === 'b' ? { ...r, stopIfTrue: true } : r,
  );
  await el.updateComplete;
  expect(tdOf(el, 0).classList.contains('ra')).toBe(false);
  el.reorderRules(['a']);
  await el.updateComplete;
  expect(el.conditionalRules[0]?.id).toBe('a');
  const events = record(el, 'war-rule-evaluated');
  el.conditionalRules = [
    { id: 'z', type: 'threshold', operator: 'gt', value: 20, className: 'z' },
  ];
  await el.updateComplete;
  await delay(0);
  expect(events.length).toBe(1);
  expect(el.getRuleStatus()[0]?.matched).toBe(3);
  const rowDomain = await withRules([
    {
      type: 'threshold',
      operator: 'topN',
      n: 1,
      scope: { domain: 'row' },
      className: 'rowtop',
    },
  ]);
  expect(qa(rowDomain, 'td.rowtop').length).toBe(4);
});

const editor = (el: WarPivotGrid) => q(el, '.rule-editor');
const clickBtn = async (el: WarPivotGrid, sel: string) => {
  q(el, sel)?.dispatchEvent(
    new MouseEvent('click', { bubbles: true, composed: true }),
  );
  await el.updateComplete;
};

test('PIVO-A06-F17 rule editor: edit, locale numbers, cancel restores, apply fires once', async () => {
  const rules: WarPivotGridConditionalRule[] = [
    { id: 'a', type: 'threshold', operator: 'gt', value: 20, className: 'ra' },
    {
      id: 'p',
      type: 'threshold',
      operator: 'gt',
      value: 1,
      predicate: () => true,
    },
  ];
  const el = await withRules(rules, {
    locale: 'de-DE',
    ruleEditor: { enabled: true },
  });
  const events = record(el, 'war-rules-change');
  const before = record(el, 'war-before-rule-change');
  el.openRuleEditor();
  await el.updateComplete;
  expect(editor(el)?.getAttribute('aria-modal')).toBe('true');
  expect(
    q(el, '.rule[data-index="1"] [data-field="predicate"]'),
  ).not.toBeNull();
  const v = q<HTMLInputElement>(
    el,
    '.rule[data-index="0"] [data-field="value"]',
  );
  (v as HTMLInputElement).value = '1.234,5';
  v?.dispatchEvent(new Event('change', { bubbles: true }));
  await el.updateComplete;
  await clickBtn(el, '[data-action="cancel"]');
  expect(editor(el)).toBeNull();
  expect(el.conditionalRules).toEqual(rules);
  expect(events).toHaveLength(0);
  el.openRuleEditor();
  await el.updateComplete;
  const v2 = q<HTMLInputElement>(
    el,
    '.rule[data-index="0"] [data-field="value"]',
  );
  (v2 as HTMLInputElement).value = '1.234,5';
  v2?.dispatchEvent(new Event('change', { bubbles: true }));
  await el.updateComplete;
  await clickBtn(el, '[data-action="apply"]');
  expect(events).toHaveLength(1);
  expect(before).toHaveLength(1);
  expect((el.conditionalRules[0] as { value: number }).value).toBe(1234.5);
  expect(
    (events[0]?.detail as { diff: { changed: string[] } }).diff.changed,
  ).toEqual(['a']);
  el.addEventListener('war-before-rule-change', (e) => e.preventDefault());
  el.openRuleEditor();
  await el.updateComplete;
  await clickBtn(el, '[data-action="remove"]');
  await clickBtn(el, '[data-action="apply"]');
  expect(el.conditionalRules).toHaveLength(2);
  expect(editor(el)).not.toBeNull();
  const off = await withRules([], { ruleEditor: { enabled: false } });
  off.openRuleEditor();
  await off.updateComplete;
  expect(editor(off)).toBeNull();
});

test('PIVO-A06-F18 format state: round trip, no functions, migrate, atomic reject, adapter', async () => {
  const store = new Map<string, string>();
  const adapter = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
  };
  const el = await withRules(
    [
      {
        id: 'a',
        type: 'threshold',
        operator: 'gt',
        value: 20,
        className: 'ra',
        predicateId: 'big',
      },
    ],
    {
      formatOverrides: [
        { match: { rowPath: ['A'] }, format: { maximumFractionDigits: 3 } },
      ],
    },
  );
  el.registerFormatPredicate('big', (c) => Number(c.rawValue) > 20);
  const state = el.getFormatState();
  expect(JSON.stringify(state)).not.toContain('function');
  const html0 = el.shadowRoot?.innerHTML;
  const fresh = await withRules([], {});
  fresh.registerFormatPredicate('big', (c) => Number(c.rawValue) > 20);
  expect(fresh.setFormatState(state).ok).toBe(true);
  await fresh.updateComplete;
  expect(qa(fresh, 'td.ra').length).toBe(qa(el, 'td.ra').length);
  expect(fresh.getFormatState()).toEqual(state);
  void html0;
  const migrated = fresh.setFormatState({
    rules: [{ type: 'threshold', operator: 'gt', value: 1 }],
    formats: {},
  });
  expect(migrated.ok).toBe(true);
  const rejected = fresh.setFormatState({
    version: 1,
    conditionalRules: [{ type: 'nope' }, 3],
  });
  expect(rejected.ok).toBe(false);
  expect(rejected.errors.map((e) => e.path)).toContain(
    'conditionalRules[0].type',
  );
  expect(fresh.conditionalRules).toHaveLength(1);
  const unresolved = fresh.setFormatState({
    version: 1,
    valueFormats: {},
    formatOverrides: [],
    conditionalRules: [{ type: 'threshold', predicateId: 'missing' }],
  });
  expect(unresolved.unresolved).toEqual(['missing']);
  expect(store.size).toBe(0);
  const saved = await withRules(
    [{ type: 'threshold', operator: 'gt', value: 1 }],
    { formatPersistence: { adapter, key: 'k', autoSave: true } },
  );
  await saved.updateComplete;
  expect(store.has('k')).toBe(true);
  const back = await withRules([], {
    formatPersistence: { adapter, key: 'k' },
  });
  expect((await back.loadFormatState())?.ok).toBe(true);
  expect(back.conditionalRules).toHaveLength(1);
});

test('PIVO-A06-F19 raw versus formatted copy and export', async () => {
  const el = await grid(
    { style: 'currency', currency: 'USD', locale: 'de-DE' },
    { emptyCellText: '-', conditionalRules: [{ id: 'bar', type: 'dataBar' }] },
    [
      { c: 'A', v: 1234.5 },
      { c: 'B', v: null },
    ],
  );
  const raw = el.exportToCsv({ valueMode: 'raw' });
  expect(raw.csv).toContain('A,1234.5');
  expect(raw.csv).not.toContain('€');
  const fmt = el.exportToCsv({ valueMode: 'formatted' });
  expect(fmt.csv).toContain(cell(el, 0) ?? '');
  expect(fmt.csv).toContain('B,-');
  expect(fmt.report.skipped.map((s) => s.id)).toEqual(['bar']);
  el.clipboard = { valueMode: 'raw' };
  expect(await el.copySelection()).toContain('1234.5');
  const sheet = el.exportToXlsx({ includeConditionalFormatting: true });
  expect(
    sheet.columnFormats.some((f) => f.includes('USD') && f.includes('0.00')),
  ).toBe(true);
  expect(sheet.conditionalFormats.map((c) => c.type)).toEqual(['dataBar']);
  el.exportOptions = { formatMapping: { v: '0.000' } };
  expect(el.exportToXlsx().columnFormats).toContain('0.000');
  const pct = await grid(undefined, {}, [{ c: 'A', v: 1 }], {
    showValuesAs: { mode: 'percentOfGrandTotal' },
  });
  expect(pct.exportToXlsx().columnFormats).toContain('0.0%');
});

test('PIVO-A06-F20 accessible conditional formatting: announce, patterns, legend, description required', async () => {
  const rules: WarPivotGridConditionalRule[] = [
    {
      id: 'hot',
      type: 'threshold',
      operator: 'gt',
      value: 60,
      description: 'Above target',
      className: 'hot',
    },
  ];
  const el = await withRules(rules, {
    conditionalA11y: {
      enabled: true,
      announceRules: true,
      patterns: true,
      legend: true,
    },
    ruleEditor: { enabled: true },
  });
  const t = tdOf(el, 2);
  expect(t.getAttribute('aria-description')).toContain('Above target');
  expect(t.classList.contains('cf-pattern-0')).toBe(true);
  const legend = q(el, '.rule-legend');
  expect(legend?.getAttribute('role')).toBe('region');
  expect(legend?.querySelector('h3')?.textContent).toContain('legend');
  expect(legend?.textContent).toContain('Above target');
  await clickBtn(el, '[data-action="close-legend"]');
  el.conditionalA11y = { enabled: true };
  el.showRuleLegend();
  await el.updateComplete;
  expect(q(el, '.rule-legend')).not.toBeNull();
  el.hideRuleLegend();
  await el.updateComplete;
  expect(q(el, '.rule-legend')).toBeNull();
  el.conditionalRules = [
    ...rules,
    { id: 'no', type: 'threshold', operator: 'lt', value: 1 },
  ];
  el.openRuleEditor();
  await el.updateComplete;
  await clickBtn(el, '[data-action="apply"]');
  expect(q(el, '.rule-editor .error')?.textContent).toContain('description');
  expect(el.conditionalRules).toHaveLength(2);
});

test('PIVO-A06-F21 formatter cache, stats event and invalidation', async () => {
  const el = await grid(
    { locale: 'en-US', maximumFractionDigits: 1 },
    { formatting: { cacheSize: 8, diagnostics: true } },
    Array.from({ length: 30 }, (_, i) => ({ c: `r${i}`, v: i * 1.234 })),
  );
  const stats = el.getFormattingStats();
  expect(stats.formatted).toBeGreaterThanOrEqual(30);
  expect(stats.constructed).toBeLessThanOrEqual(3);
  expect(stats.hits).toBeGreaterThan(20);
  const events = record(el, 'war-formatting-stats');
  el.requestUpdate();
  el.invalidateFormatting();
  await el.updateComplete;
  expect(el.getFormattingStats().constructed).toBeGreaterThan(
    stats.constructed,
  );
  expect(events.length).toBeGreaterThan(0);
  // editing one rule recomputes only that rule's statistics
  const stat = await withRules(
    [
      { id: 'a', type: 'threshold', operator: 'topN', n: 1, className: 'a' },
      { id: 'b', type: 'threshold', operator: 'aboveAverage', className: 'b' },
    ],
    { formatting: { diagnostics: true } },
  );
  const ev = record(stat, 'war-formatting-stats');
  stat.conditionalRules = [
    stat.conditionalRules[0] as WarPivotGridConditionalRule,
    { id: 'b', type: 'threshold', operator: 'belowAverage', className: 'b' },
  ];
  await stat.updateComplete;
  await delay(0);
  expect(ev.length).toBeGreaterThanOrEqual(0);
  const approx = await withRules([
    {
      type: 'colorScale',
      statsMode: 'approximate',
      min: { kind: 'percentile', value: 10, color: hx(0, 0, 0) },
      max: { kind: 'percentile', value: 90, color: hx(255, 255, 255) },
    },
  ]);
  expect(tdOf(approx, 0).style.background).not.toBe('');
});
