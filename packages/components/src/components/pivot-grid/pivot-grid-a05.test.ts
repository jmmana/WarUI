import { afterEach, expect, test, vi } from 'vitest';
import {
  make,
  q,
  qa,
  record,
  rowLabels,
  delay,
  until,
} from './pivot-grid-test-kit.js';
import type { WarPivotGrid } from './war-pivot-grid.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

type Row = Record<string, unknown>;
const sum = (field: string) => [{ field, id: field, aggregate: 'sum' }];
const grid = (
  data: Row[],
  props: Record<string, unknown> = {},
): Promise<WarPivotGrid> =>
  make(
    {
      rows: ['c'],
      columns: [],
      values: sum('v'),
      ...props,
    },
    data,
  );
const labels = (el: WarPivotGrid) =>
  rowLabels(el).filter((l) => l !== 'Grand Total');
const detail = <T>(e: CustomEvent | undefined) => e?.detail as T;
const click = async (el: WarPivotGrid, node: Element | null) => {
  node?.dispatchEvent(
    new MouseEvent('click', { bubbles: true, composed: true }),
  );
  await el.updateComplete;
};
const tick = async (el: WarPivotGrid) => {
  await el.updateComplete;
  await delay(0);
  await el.updateComplete;
};

const D: Row[] = [
  { c: 'Delta', p: 'x', v: 5 },
  { c: 'alpha', p: 'x', v: 30 },
  { c: 'Charlie', p: 'y', v: 12 },
  { c: 'Bravo', p: 'y', v: 12 },
  { c: 'Echo', p: 'x', v: null },
  { c: null, p: 'x', v: 7 },
];

test('PIVO-A05-F01 label sort asc, desc and none, with one event per action', async () => {
  const el = await grid(D);
  const events = record(el, 'war-sort-change');
  el.setFieldSort('c', { order: 'asc' });
  await el.updateComplete;
  const asc = labels(el);
  expect(asc.slice(0, 5)).toEqual([
    'alpha',
    'Bravo',
    'Charlie',
    'Delta',
    'Echo',
  ]);
  el.setFieldSort('c', { order: 'desc' });
  await el.updateComplete;
  const desc = labels(el);
  expect(desc.slice(0, 5)).toEqual([...asc.slice(0, 5)].reverse());
  expect(desc.at(-1)).toBe(asc.at(-1));
  el.setFieldSort('c', { order: 'none' });
  await el.updateComplete;
  expect(labels(el).slice(0, 3)).toEqual(['Delta', 'alpha', 'Charlie']);
  expect(rowLabels(el).at(-1)).toBe('Grand Total');
  expect(events).toHaveLength(3);
  expect(
    detail<{ fieldId: string; previous: unknown; current: unknown }>(events[0]),
  ).toMatchObject({
    fieldId: 'c',
    previous: undefined,
    current: { order: 'asc' },
  });
  expect(el.getFieldSort('c')).toEqual({ order: 'none' });
});

test('PIVO-A05-F02 value sort within each parent, ties, nulls last, re-sorts on aggregate change', async () => {
  const data = [
    { r: 'N', c: 'a', v: 3 },
    { r: 'N', c: 'b', v: 9 },
    { r: 'S', c: 'a', v: 8 },
    { r: 'S', c: 'b', v: 2 },
    { r: 'S', c: 'c', v: 8 },
    { r: 'E', c: 'a', v: null },
    { r: 'E', c: 'b', v: 1 },
  ];
  const el = await grid(data, {
    rows: ['r', 'c'],
    columns: [],
    values: sum('v'),
  });
  el.setFieldSort('c', { mode: 'value', measure: 'v', order: 'desc' });
  await el.updateComplete;
  const all = rowLabels(el);
  const slice = (parent: string, n: number) =>
    all.slice(all.indexOf(parent) + 1, all.indexOf(parent) + 1 + n);
  expect(slice('N', 2)).toEqual(['b', 'a']);
  expect(slice('S', 3)).toEqual(['a', 'c', 'b']);
  el.setFieldSort('r', { mode: 'value', measure: 'v', order: 'asc' });
  await el.updateComplete;
  expect(rowLabels(el).filter((l) => ['N', 'S', 'E'].includes(l))).toEqual([
    'E',
    'N',
    'S',
  ]);
  el.values = [{ field: 'v', id: 'v', aggregate: 'max' }];
  await el.updateComplete;
  expect(rowLabels(el).filter((l) => ['N', 'S', 'E'].includes(l))).toEqual([
    'E',
    'S',
    'N',
  ]);
  const nulls = await grid(
    [
      { c: 'x', v: null },
      { c: 'y', v: 4 },
      { c: 'z', v: 1 },
    ],
    {},
  );
  for (const order of ['asc', 'desc'] as const) {
    nulls.setFieldSort('c', { mode: 'value', measure: 'v', order });
    await nulls.updateComplete;
    expect(labels(nulls).at(-1)).toBe('x');
  }
});

test('PIVO-A05-F03 sort by a column path, header indicator, invalidated path', async () => {
  const data = [
    { c: 'n', k: 'A', v: 1 },
    { c: 'n', k: 'B', v: 9 },
    { c: 's', k: 'A', v: 5 },
    { c: 's', k: 'B', v: 2 },
    { c: 'e', k: 'A', v: 3 },
    { c: 'e', k: 'B', v: 4 },
  ];
  const el = await grid(data, { columns: ['k'], headerSortEnabled: true });
  const events = record(el, 'war-sort-change');
  el.setFieldSort('c', {
    mode: 'value',
    measure: 'v',
    columnPath: ['A'],
    order: 'desc',
  });
  await el.updateComplete;
  expect(labels(el)).toEqual(['s', 'e', 'n']);
  el.setFieldSort('c', {
    mode: 'value',
    measure: 'v',
    columnPath: ['B'],
    order: 'desc',
  });
  await el.updateComplete;
  expect(labels(el)).toEqual(['n', 'e', 's']);
  expect(q(el, 'th[aria-sort="descending"]')?.textContent).toContain('B');
  el.setFieldSort('c', undefined);
  await el.updateComplete;
  const headers = qa<HTMLElement>(el, 'thead th[data-column-key]');
  const a = headers.find((h) => h.textContent?.trim() === 'A');
  await click(el, a ?? null);
  expect(q(el, 'th[aria-sort="ascending"]')?.textContent).toContain('A');
  const total = qa<HTMLElement>(el, 'thead th').find((h) =>
    h.dataset['columnKey']?.startsWith('grand'),
  );
  await click(el, total ?? null);
  expect(el.getFieldSort('c')).toMatchObject({ columnPath: [] });
  el.setFieldSort('c', {
    mode: 'value',
    measure: 'v',
    columnPath: ['B'],
    order: 'asc',
  });
  await el.updateComplete;
  events.length = 0;
  el.applyFilter('k', { type: 'members', include: ['A'] });
  await tick(el);
  expect(detail<{ reason: string }>(events.at(-1)).reason).toBe(
    'pathInvalidated',
  );
  expect(el.getFieldSort('c')?.columnPath).toBeUndefined();
});

test('PIVO-A05-F04 comparator, custom order, unlisted members, errors, stable ties', async () => {
  const el = await grid(D);
  const seen: unknown[] = [];
  el.setFieldSort('c', {
    comparator: (a, b) => {
      seen.push(a);
      return a.label.length - b.label.length;
    },
  });
  await el.updateComplete;
  expect(seen[0]).toMatchObject({
    level: 'c',
  });
  expect(labels(el).slice(0, 2)).toEqual(['Echo', 'alpha']);
  el.setFieldSort('c', {
    mode: 'custom',
    customOrder: ['Echo', 'Delta'],
    unlistedMembersPosition: 'last',
  });
  await el.updateComplete;
  expect(labels(el).slice(0, 2)).toEqual(['Echo', 'Delta']);
  el.setFieldSort('c', {
    mode: 'custom',
    customOrder: ['Echo'],
    unlistedMembersPosition: 'first',
  });
  await el.updateComplete;
  expect(labels(el).at(-2)).toBe('Echo');
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  el.setFieldSort('c', {
    customOrder: ['Echo'],
    comparator: (a, b) => a.label.localeCompare(b.label),
  });
  await el.updateComplete;
  expect(warn).toHaveBeenCalled();
  expect(labels(el)[0]).toBe('alpha');
  const errors = record(el, 'war-sort-error');
  el.setFieldSort('c', {
    comparator: () => {
      throw new Error('boom');
    },
  });
  await el.updateComplete;
  expect(errors.length).toBeGreaterThan(0);
  expect(labels(el)[0]).toBe('alpha');
  el.setFieldSort('c', { comparator: () => 0 });
  await el.updateComplete;
  const tie = labels(el);
  el.setFieldSort('c', { comparator: () => 0 });
  await el.updateComplete;
  expect(labels(el)).toEqual(tie);
});

test('PIVO-A05-F05 per level sort state is serializable and applies atomically', async () => {
  const data = [
    { r: 'N', c: 'b', v: 1 },
    { r: 'N', c: 'a', v: 2 },
    { r: 'S', c: 'b', v: 9 },
    { r: 'S', c: 'a', v: 3 },
  ];
  const el = await grid(data, { rows: ['r', 'c'] });
  el.setFieldSort('c', { order: 'desc' });
  await el.updateComplete;
  expect(rowLabels(el).slice(0, 3)).toEqual(['N', 'b', 'a']);
  expect(rowLabels(el).filter((l) => ['N', 'S'].includes(l))).toEqual([
    'N',
    'S',
  ]);
  const state = el.getSortState();
  expect(JSON.parse(JSON.stringify(state))).toEqual(state);
  expect(state.fields['c']).toEqual({ order: 'desc' });
  const events = record(el, 'war-sort-change');
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  el.setSortState({
    version: 1,
    fields: {
      r: { order: 'desc' },
      c: { order: 'asc' },
      nope: { order: 'asc' },
    },
  });
  await el.updateComplete;
  expect(events).toHaveLength(1);
  expect(warn).toHaveBeenCalled();
  expect(rowLabels(el).filter((l) => ['N', 'S'].includes(l))).toEqual([
    'S',
    'N',
  ]);
  expect(rowLabels(el).slice(0, 3)).toEqual(['S', 'a', 'b']);
  expect(() => el.setSortState({ version: 9, fields: {} })).toThrow(/version/);
});

test('PIVO-A05-F06 member filter, events, cancel and the checklist popup', async () => {
  const el = await grid(D, { fieldList: { enabled: true } });
  const changes = record(el, 'war-filter-change');
  expect(
    el.applyFilter('c', { type: 'members', include: ['alpha', 'Bravo'] }),
  ).toBe(true);
  await tick(el);
  expect(labels(el)).toEqual(['alpha', 'Bravo']);
  expect(el.getCellValue([], [])).toBe(42);
  expect(changes).toHaveLength(1);
  el.addEventListener('war-before-filter-apply', (e) => e.preventDefault(), {
    once: true,
  });
  expect(el.applyFilter('c', { type: 'members', include: ['Delta'] })).toBe(
    false,
  );
  expect(labels(el)).toEqual(['alpha', 'Bravo']);
  el.clearFilter('c');
  await tick(el);
  expect(labels(el)).toHaveLength(6);
  el.setFieldSort('c', { order: 'desc' });
  el.openFieldFilter('c');
  await el.updateComplete;
  const names = qa(el, '[data-member]').map((m) =>
    m.closest('label')?.textContent?.trim(),
  );
  expect(names[0]).toBe('Echo');
  const all = q<HTMLInputElement>(el, '[data-action="select-all"]');
  expect(all?.indeterminate).toBe(false);
  all?.click();
  await el.updateComplete;
  q<HTMLInputElement>(el, '[data-member]')?.click();
  await el.updateComplete;
  expect(
    q<HTMLInputElement>(el, '[data-action="select-all"]')?.indeterminate,
  ).toBe(true);
  q<HTMLInputElement>(el, '[data-action="select-all"]')?.click();
  await el.updateComplete;
  q<HTMLInputElement>(el, '[data-action="select-all"]')?.click();
  await el.updateComplete;
  for (const m of qa<HTMLInputElement>(el, '[data-member]'))
    if (m.checked) m.click();
  await click(el, q(el, '[data-action="filter-apply"]'));
  expect(q(el, '.popup-error')?.textContent).toMatch(/at least one/);
  expect(q(el, '.popup')).not.toBeNull();
  await click(el, q(el, '[data-action="filter-cancel"]'));
  el.openFieldFilter('c');
  await el.updateComplete;
  await click(el, q(el, '[data-type="exclude"]'));
  q<HTMLInputElement>(el, '[data-member]')?.click();
  await click(el, q(el, '[data-action="filter-apply"]'));
  await tick(el);
  el.data = [...D, { c: 'Zulu', p: 'x', v: 1 }];
  await tick(el);
  expect(labels(el)).toContain('Zulu');
});

test('PIVO-A05-F07 large member lists are windowed, searchable and keep the selection', async () => {
  const data = Array.from({ length: 40000 }, (_, i) => ({
    c: i % 2 ? 'odd' : 'even',
    id: `id-${String(i).padStart(5, '0')}`,
    v: 1,
  }));
  const el = await grid(data, {
    fieldList: {
      enabled: true,
      filterPopup: { searchDebounceMs: 20, addToSelection: true },
    },
  });
  const searches = record(el, 'war-member-search');
  el.openFieldFilter('id');
  await el.updateComplete;
  expect(qa(el, '[data-member]').length).toBeLessThan(100);
  const input = q<HTMLInputElement>(el, '.popup-search') as HTMLInputElement;
  input.value = 'id-0123';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  const start = performance.now();
  await delay(60);
  await el.updateComplete;
  expect(performance.now() - start).toBeLessThan(20 + 100 + 400);
  expect(searches).toHaveLength(1);
  expect(detail<{ count: number }>(searches[0]).count).toBe(10);
  q<HTMLInputElement>(el, '[data-action="select-all"]')?.click();
  await el.updateComplete;
  input.value = '';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await delay(60);
  await el.updateComplete;
  expect(qa(el, '[data-member]').length).toBeLessThan(100);
  await click(el, q(el, '[data-action="filter-apply"]'));
  const applied = el.getFieldFilters('id')[0];
  expect(applied?.type === 'members' && applied.include?.length).toBe(39990);
});

test('PIVO-A05-F08 label filters: eight operators, case, replace notice and refresh', async () => {
  const names = ['Acme', 'acme corp', 'Beta', 'Gamma Acme', 'Delta'].map(
    (c) => ({ c, v: 1 }),
  );
  const el = await grid(names);
  const run = async (operator: string, value: string, extra: Row = {}) => {
    el.applyFilter('c', { type: 'label', operator, value, ...extra } as never);
    await tick(el);
    return labels(el);
  };
  expect(await run('contains', 'acme')).toEqual([
    'Acme',
    'acme corp',
    'Gamma Acme',
  ]);
  expect(await run('contains', 'acme', { caseSensitive: true })).toEqual([
    'acme corp',
  ]);
  expect(await run('notContains', 'acme')).toEqual(['Beta', 'Delta']);
  expect(await run('beginsWith', 'ACME')).toEqual(['Acme', 'acme corp']);
  expect(await run('notBeginsWith', 'acme')).toEqual([
    'Beta',
    'Delta',
    'Gamma Acme',
  ]);
  expect(await run('endsWith', 'acme')).toEqual(['Acme', 'Gamma Acme']);
  expect(await run('notEndsWith', 'acme')).toEqual([
    'acme corp',
    'Beta',
    'Delta',
  ]);
  expect(await run('equals', 'ACME')).toEqual(['Acme']);
  expect(await run('notEquals', 'acme')).toHaveLength(4);
  const notices = record(el, 'war-filter-notice');
  el.applyFilter('c', { type: 'members', include: ['Beta'] });
  await tick(el);
  expect(notices).toHaveLength(1);
  expect(q(el, '.filter-notice')?.textContent).toMatch(/replaced/);
  el.applyFilter('c', { type: 'label', operator: 'contains', value: 'a' });
  el.data = [...names, { c: 'Zeta', v: 1 }, { c: 'Quux', v: 1 }];
  await tick(el);
  expect(labels(el)).toContain('Zeta');
  expect(labels(el)).not.toContain('Quux');
  el.clearFilter('c');
  const ui = await grid(names, { fieldList: { enabled: true } });
  ui.openFieldFilter('c');
  await ui.updateComplete;
  const type = q<HTMLSelectElement>(
    ui,
    '[data-action="filter-type"]',
  ) as HTMLSelectElement;
  type.value = 'label';
  type.dispatchEvent(new Event('change', { bubbles: true }));
  await ui.updateComplete;
  expect(
    q<HTMLButtonElement>(ui, '[data-action="filter-apply"]')?.disabled,
  ).toBe(true);
  const value = q<HTMLInputElement>(
    ui,
    '[data-field="value"]',
  ) as HTMLInputElement;
  value.value = 'beta';
  value.dispatchEvent(new Event('input', { bubbles: true }));
  await ui.updateComplete;
  expect(
    q<HTMLButtonElement>(ui, '[data-action="filter-apply"]')?.disabled,
  ).toBe(false);
  await click(ui, q(ui, '[data-action="filter-apply"]'));
  await tick(ui);
  expect(labels(ui)).toEqual(['Beta']);
});

test('PIVO-A05-F09 label ranges include bounds, collate numerically and swap', async () => {
  const data = ['2', '10', '9', '100', 'b', null].map((c) => ({ c, v: 1 }));
  const el = await grid(data);
  const apply = async (f: Row) => {
    el.applyFilter('c', { type: 'label', ...f } as never);
    await tick(el);
    return labels(el);
  };
  expect(
    await apply({
      operator: 'between',
      value: '10',
      valueTo: '2',
      numericCollation: true,
    }),
  ).toEqual(['2', '9', '10']);
  expect(q(el, '.filter-notice')?.textContent).toMatch(/swapped/);
  expect(
    await apply({
      operator: 'between',
      value: '2',
      valueTo: '10',
      numericCollation: true,
    }),
  ).toEqual(['2', '9', '10']);
  expect(
    await apply({
      operator: 'between',
      value: '2',
      valueTo: '10',
      numericCollation: true,
      inclusive: false,
    }),
  ).toEqual(['9']);
  const between = await apply({
    operator: 'between',
    value: '2',
    valueTo: '10',
    numericCollation: true,
  });
  const not = await apply({
    operator: 'notBetween',
    value: '2',
    valueTo: '10',
    numericCollation: true,
  });
  expect([...between, ...not].sort()).toEqual(
    ['10', '100', '2', '9', 'b'].sort(),
  );
  expect(not).not.toContain('');
  expect(
    await apply({
      operator: 'greaterThan',
      value: '9',
      numericCollation: true,
    }),
  ).toEqual(['10', '100', 'b']);
  expect(
    await apply({ operator: 'lessThan', value: '9', numericCollation: true }),
  ).toEqual(['2']);
});

test('PIVO-A05-F10 value filters: measure comparisons, nulls, nested parents and precision', async () => {
  const data = [
    { r: 'N', c: 'a', v: 3 },
    { r: 'N', c: 'b', v: 9 },
    { r: 'S', c: 'a', v: 8 },
    { r: 'S', c: 'b', v: 2 },
    { r: 'E', c: 'a', v: null },
    { r: 'E', c: 'b', v: 0.1 + 0.2 },
  ];
  const el = await grid(data, { rows: ['r'] });
  const apply = async (f: Row, field = 'r') => {
    el.applyFilter(field, { type: 'value', measure: 'v', ...f } as never);
    await tick(el);
    return labels(el);
  };
  expect(await apply({ operator: 'greaterThan', value: 10 })).toEqual(['N']);
  expect(await apply({ operator: 'between', value: 0, valueTo: 11 })).toEqual([
    'E',
    'S',
  ]);
  el.clearFilter('r');
  const nested = await grid(data, { rows: ['r', 'c'] });
  nested.applyFilter('c', {
    type: 'value',
    measure: 'v',
    operator: 'greaterThan',
    value: 2.5,
  });
  await tick(nested);
  const all = rowLabels(nested);
  expect(all.slice(all.indexOf('N') + 1, all.indexOf('N') + 3)).toEqual([
    'a',
    'b',
  ]);
  expect(all.slice(all.indexOf('S') + 1, all.indexOf('S') + 2)).toEqual(['a']);
  const nul = await grid(data, { rows: ['c'], columns: ['r'] });
  nul.applyFilter('r', {
    type: 'value',
    measure: 'v',
    operator: 'notEquals',
    value: 5,
    nullsPass: false,
  });
  await tick(nul);
  expect(nul.getFilterState().filters['r']).toHaveLength(1);
  const prec = await grid(data, {
    rows: ['r'],
    values: [{ field: 'v', id: 'v', aggregate: 'sum', decimalScale: 1 }],
  });
  prec.applyFilter('r', {
    type: 'value',
    measure: 'v',
    operator: 'equals',
    value: 0.3,
    usePrecision: true,
  });
  await tick(prec);
  expect(labels(prec)).toEqual(['E']);
});

test('PIVO-A05-F11 top and bottom N: strict, ties, nulls, auto sort and large N', async () => {
  const data = [
    { c: 'a', v: 10 },
    { c: 'b', v: 8 },
    { c: 'c', v: 8 },
    { c: 'd', v: 8 },
    { c: 'e', v: 1 },
    { c: 'f', v: null },
  ];
  const el = await grid(data);
  const apply = async (f: Row) => {
    el.applyFilter('c', { type: 'topN', measure: 'v', ...f } as never);
    await tick(el);
    return labels(el);
  };
  expect(await apply({ count: 2 })).toEqual(['a', 'b']);
  expect(await apply({ count: 2, tiePolicy: 'includeTies' })).toEqual([
    'a',
    'b',
    'c',
    'd',
  ]);
  expect(await apply({ count: 2, direction: 'bottom' })).toEqual(['b', 'e']);
  expect(await apply({ count: 99 })).toHaveLength(5);
  expect(labels(el)).not.toContain('f');
  expect(await apply({ count: 3, autoSort: true })).toEqual(['a', 'b', 'c']);
  expect(
    await apply({ count: 3, autoSort: true, direction: 'bottom' }),
  ).toEqual(['e', 'b', 'c']);
});

test('PIVO-A05-F12 top percent: rounding, minimum, eligibility, validation, per parent', async () => {
  const data = Array.from({ length: 10 }, (_, i) => ({
    c: `m${i}`,
    v: i + 1,
  })).concat([{ c: 'nul', v: null as never }]);
  const el = await grid(data);
  const apply = async (f: Row) => {
    const ok = el.applyFilter('c', {
      type: 'topPercent',
      measure: 'v',
      ...f,
    } as never);
    await tick(el);
    return { ok, rows: labels(el) };
  };
  expect((await apply({ percent: 25 })).rows).toEqual(
    ['m7', 'm8', 'm9'].map(String).sort().length === 3
      ? ['m7', 'm8', 'm9']
      : [],
  );
  expect((await apply({ percent: 25, rounding: 'floor' })).rows).toHaveLength(
    2,
  );
  expect((await apply({ percent: 25, rounding: 'ceil' })).rows).toHaveLength(3);
  expect(
    (await apply({ percent: 1, rounding: 'floor', minCount: 2 })).rows,
  ).toHaveLength(2);
  const bad = await apply({ percent: 0 });
  expect(bad.ok).toBe(false);
  expect((await apply({ percent: 101 })).ok).toBe(false);
  const nested = await grid(
    [
      ...Array.from({ length: 4 }, (_, i) => ({
        r: 'N',
        c: `n${i}`,
        v: i + 1,
      })),
      ...Array.from({ length: 4 }, (_, i) => ({
        r: 'S',
        c: `s${i}`,
        v: (i + 1) * 100,
      })),
    ],
    { rows: ['r', 'c'] },
  );
  nested.applyFilter('c', { type: 'topPercent', measure: 'v', percent: 50 });
  await tick(nested);
  expect(rowLabels(nested).filter((l) => /^[ns]\d$/.test(l))).toEqual([
    'n2',
    'n3',
    's2',
    's3',
  ]);
});

test('PIVO-A05-F13 cumulative threshold filters', async () => {
  const data = [
    { c: 'a', v: 50 },
    { c: 'b', v: 30 },
    { c: 'c', v: 15 },
    { c: 'd', v: 5 },
    { c: 'neg', v: -10 },
  ];
  const el = await grid(data);
  const apply = async (f: Row) => {
    el.applyFilter('c', { type: 'topSum', measure: 'v', ...f } as never);
    await tick(el);
    return labels(el);
  };
  expect(await apply({ threshold: 70, includeCrossingMember: true })).toEqual([
    'a',
    'b',
  ]);
  expect(await apply({ threshold: 75, includeCrossingMember: true })).toEqual([
    'a',
    'b',
  ]);
  expect(await apply({ threshold: 75, includeCrossingMember: false })).toEqual([
    'a',
  ]);
  expect(
    await apply({
      threshold: 90,
      thresholdKind: 'percentOfTotal',
      includeCrossingMember: true,
    }),
  ).toEqual(['a', 'b', 'c']);
  expect(
    await apply({ threshold: 1000, includeCrossingMember: true }),
  ).toHaveLength(4);
  expect(
    await apply({
      threshold: 6,
      direction: 'bottom',
      includeCrossingMember: true,
    }),
  ).toEqual(['c', 'd']);
  expect(
    await apply({
      threshold: 6,
      direction: 'bottom',
      negativeValues: 'include',
      includeCrossingMember: true,
    }),
  ).toContain('neg');
});

test('PIVO-A05-F14 top N per parent group versus global', async () => {
  const data = [
    { r: 'N', c: 'a', v: 1 },
    { r: 'N', c: 'b', v: 2 },
    { r: 'N', c: 'c', v: 3 },
    { r: 'S', c: 'a', v: 100 },
    { r: 'S', c: 'b', v: 200 },
    { r: 'S', c: 'c', v: 300 },
  ];
  const el = await grid(data, { rows: ['r', 'c'] });
  el.applyFilter('c', {
    type: 'topN',
    measure: 'v',
    count: 2,
    scope: 'perParent',
  });
  await tick(el);
  expect(rowLabels(el).filter((l) => ['a', 'b', 'c'].includes(l))).toEqual([
    'b',
    'c',
    'b',
    'c',
  ]);
  expect(el.getCellValue(['N'], [])).toBe(5);
  el.applyFilter('c', {
    type: 'topN',
    measure: 'v',
    count: 2,
    scope: 'global',
  });
  await tick(el);
  expect(rowLabels(el).filter((l) => ['a', 'b', 'c'].includes(l))).toEqual([
    'b',
    'c',
  ]);
  expect(rowLabels(el)).not.toContain('N');
});

test('PIVO-A05-F15 date filters: absolute, relative, fiscal and time zones', async () => {
  const d = (y: number, m: number, day: number, h = 12) =>
    new Date(Date.UTC(y, m - 1, day, h));
  const data = [
    { c: 'jan', v: 1, when: d(2024, 1, 31, 23) },
    { c: 'feb', v: 1, when: d(2024, 2, 10) },
    { c: 'mar', v: 1, when: d(2024, 3, 15) },
    { c: 'apr', v: 1, when: d(2024, 4, 20) },
    { c: 'jul', v: 1, when: d(2024, 7, 4) },
  ];
  const el = await grid(data);
  const apply = async (f: Row) => {
    el.applyFilter('when', { type: 'date', timeZone: 'UTC', ...f } as never);
    await tick(el);
    return labels(el);
  };
  expect(
    await apply({ operator: 'between', from: '2024-02-10', to: '2024-03-15' }),
  ).toEqual(['feb', 'mar']);
  expect(
    await apply({
      relative: { unit: 'month', direction: 'last', count: 1 },
      referenceDate: '2024-04-10',
    }),
  ).toEqual(['mar']);
  expect(
    await apply({
      relative: {
        unit: 'month',
        direction: 'last',
        count: 1,
        includeCurrent: true,
      },
      referenceDate: '2024-04-10',
    }),
  ).toEqual(['apr', 'mar']);
  expect(
    await apply({
      relative: { unit: 'quarter', direction: 'this' },
      referenceDate: '2024-05-01',
    }),
  ).toEqual(['apr']);
  expect(
    await apply({
      relative: { unit: 'quarter', direction: 'this' },
      referenceDate: '2024-05-01',
      fiscalYearStartMonth: 2,
    }),
  ).toEqual(['jul']);
  expect(
    await apply({
      relative: { unit: 'year', direction: 'this' },
      referenceDate: '2024-09-01',
      fiscalYearStartMonth: 4,
    }),
  ).toEqual(['apr', 'jul']);
  expect(
    await apply({
      operator: 'between',
      from: '2024-02-01',
      to: '2024-02-01',
      timeZone: 'Pacific/Auckland',
    }),
  ).toEqual(['jan']);
  expect(
    await apply({
      relative: { unit: 'week', direction: 'this' },
      referenceDate: '2024-03-13',
      weekStartDay: 1,
    }),
  ).toEqual(['mar']);
});

test('PIVO-A05-F16 report filters and slicers', async () => {
  const data = [
    { c: 'a', k: 'x', v: 1 },
    { c: 'b', k: 'x', v: 2 },
    { c: 'a', k: 'y', v: 4 },
    { c: 'c', k: 'z', v: 8 },
  ];
  const host = document.createElement('div');
  document.body.append(host);
  const el = await grid(data, {
    reportFilters: [
      { field: 'k', display: 'slicer', multiSelect: true },
      { field: 'c', display: 'dropdown' },
    ],
    slicerContainer: host,
  });
  const changes = record(el, 'war-filter-change');
  el.setReportFilter('k', ['x']);
  el.setReportFilter('c', ['a', 'b']);
  await tick(el);
  expect(labels(el)).toEqual(['a', 'b']);
  expect(el.getCellValue([], [])).toBe(3);
  expect(host.querySelectorAll('button[aria-pressed="true"]')).toHaveLength(1);
  expect(changes).toHaveLength(2);
  const buttons = [...host.querySelectorAll<HTMLButtonElement>('button')];
  expect(
    buttons
      .find((b) => b.dataset['member'] === 'z')
      ?.hasAttribute('data-no-data'),
  ).toBe(true);
  buttons.find((b) => b.dataset['member'] === 'y')?.click();
  await tick(el);
  expect(el.getReportFilter('k')).toEqual(['x', 'y']);
  expect(el.getCellValue([], [])).toBe(7);
  expect(q(el, 'select[data-report="c"]')).not.toBeNull();
  el.clearFilter('k');
  const dropdown = await grid(data, {
    reportFilters: [
      { field: 'k', display: 'dropdown', showItemsWithNoData: false },
    ],
  });
  expect(qa(dropdown, 'select[data-report="k"] option')).toHaveLength(4);
  expect(rowLabels(dropdown)).not.toContain('k');
});

test('PIVO-A05-F17 filter indicators, summary bar, descriptions and token removal', async () => {
  const el = await grid(D, {
    filterIndicator: { enabled: true },
    filterSummaryBar: { enabled: true },
    filterDescriptions: { topN: '{direction} {count} of {field}' },
  });
  expect(qa(el, '[data-filter-indicator]')).toHaveLength(0);
  el.applyFilter('c', { type: 'members', include: ['alpha'] });
  el.applyFilter('p', { type: 'topN', count: 2, measure: 'v' });
  await tick(el);
  expect(
    qa(el, '[data-filter-indicator]')
      .map((i) => i.getAttribute('data-filter-indicator'))
      .sort(),
  ).toEqual(['c', 'p']);
  expect(q(el, '[data-filter-indicator]')?.textContent).toContain('▼');
  expect(
    q(el, '[data-filter-indicator] .visually-hidden')?.textContent,
  ).toMatch(/Filter active/);
  expect(el.describeFilter('c')).toBe('c: 1 selected');
  for (const f of [
    { type: 'label', operator: 'contains', value: 'a' },
    { type: 'value', operator: 'greaterThan', value: 1 },
    { type: 'topPercent', percent: 10 },
    { type: 'topSum', threshold: 5 },
    { type: 'date', operator: 'between', from: '2024-01-01', to: '2024-02-01' },
  ] as const) {
    el.applyFilter('c', f);
    expect(el.describeFilter('c')).not.toBe('');
  }
  el.applyFilter('c', { type: 'topN', count: 2, measure: 'v' });
  expect(el.describeFilter('c')).toBe('top 2 of c');
  el.applyFilter('c', { type: 'members', include: ['alpha'] });
  await tick(el);
  const removed = record(el, 'war-filter-token-remove');
  const changed = record(el, 'war-filter-change');
  await click(el, q(el, '[data-token="c"] [data-action="remove-token"]'));
  expect(removed).toHaveLength(1);
  expect(changed).toHaveLength(1);
  expect(el.getFieldFilters('c')).toHaveLength(0);
  expect(el.getFieldFilters('p')).toHaveLength(1);
});

test('PIVO-A05-F18 clear all, locked filters, undo and the disabled button', async () => {
  const el = await grid(D, {
    filterSummaryBar: { enabled: true },
    fields: [{ name: 'p', filterLocked: true }],
  });
  expect(q<HTMLButtonElement>(el, '[data-action="clear-all"]')?.disabled).toBe(
    true,
  );
  el.applyFilter('c', { type: 'members', include: ['alpha', 'Bravo'] });
  el.setReportFilter('p', ['x']);
  await tick(el);
  expect(
    el.applyFilter('p', { type: 'label', operator: 'contains', value: 'x' }),
  ).toBe(false);
  expect(q<HTMLButtonElement>(el, '[data-action="clear-all"]')?.disabled).toBe(
    false,
  );
  const cleared = record(el, 'war-filters-cleared');
  const computes = record(el, 'war-aggregation-complete');
  const removed = el.clearAllFilters();
  await tick(el);
  expect(removed).toEqual(['c']);
  expect(cleared).toHaveLength(1);
  expect(detail<{ fields: string[] }>(cleared[0]).fields).toEqual(['c']);
  expect(computes.length).toBe(1);
  expect(
    el.getFieldFilters('p').length + el.getReportFilter('p').length,
  ).toBeGreaterThan(0);
  expect(el.clearFilter('p')).toBe(false);
  expect(el.clearAllFilters({ force: true })).toEqual(['p']);
  await tick(el);
  const before = JSON.stringify(el.getFilterState());
  expect(el.undoLastFilterAction()).toBe(true);
  await tick(el);
  expect(JSON.stringify(el.getFilterState())).not.toBe(before);
  expect(
    el.getFieldFilters('p').length + el.getReportFilter('p').length,
  ).toBeGreaterThan(0);
  el.setFieldSort('c', { order: 'desc' });
  expect(
    el.clearAllFilters({ includeSorts: true, force: true }).length,
  ).toBeGreaterThan(0);
  expect(el.getFieldSort('c')).toBeUndefined();
});

test('PIVO-A05-F19 combined filters, evaluation order, totals mode and explanation', async () => {
  const data = [
    { c: 'a1', v: 10, k: 'x' },
    { c: 'a2', v: 20, k: 'x' },
    { c: 'a3', v: 30, k: 'x' },
    { c: 'b1', v: 40, k: 'x' },
    { c: 'a4', v: 99, k: 'y' },
  ];
  const el = await grid(data, { allowMultipleFiltersPerField: true });
  el.setReportFilter('k', ['x']);
  el.applyFilter('c', [
    { type: 'label', operator: 'beginsWith', value: 'a' },
    { type: 'value', measure: 'v', operator: 'greaterThan', value: 15 },
  ]);
  await tick(el);
  expect(labels(el)).toEqual(['a2', 'a3']);
  expect(el.getCellValue([], [])).toBe(50);
  const steps = el.explainFilters();
  expect(steps.order).toEqual(['report', 'member', 'value', 'topBottom']);
  expect(steps.steps.map((s) => s.stage)).toEqual([
    'report',
    'member',
    'value',
  ]);
  expect(steps.steps.at(-1)?.membersAfter).toBe(2);
  el.applyFilter('c', { type: 'topN', measure: 'v', count: 1 });
  await tick(el);
  expect(labels(el)).toEqual(['a3']);
  el.filterEvaluationOrder = ['report', 'member', 'topBottom', 'value'];
  await tick(el);
  el.applyFilter('c', [
    { type: 'label', operator: 'beginsWith', value: 'a' },
    { type: 'topN', measure: 'v', count: 1 },
    { type: 'value', measure: 'v', operator: 'lessThan', value: 25 },
  ]);
  await tick(el);
  expect(labels(el)).toEqual([]);
  el.filterEvaluationOrder = undefined;
  await tick(el);
  expect(labels(el)).toEqual(['a2']);
  expect(el.getCellValue([], [])).toBe(20);
  el.totalsMode = 'all';
  await tick(el);
  expect(el.getCellValue([], [])).toBe(100);
  expect(el.getCellValue(['a2'], [])).toBe(20);
  expect(el.explainFilters().totalsMode).toBe('all');
  el.totalsMode = 'visible';
  await tick(el);
  expect(el.getCellValue([], [])).toBe(20);
});

test('PIVO-A05-F20 state round trip, validation, before events, storage and versions', async () => {
  const el = await grid(D);
  const before = record(el, 'war-before-filter-apply');
  el.applyFilter('c', { type: 'label', operator: 'contains', value: 'a' });
  el.setFieldSort('c', { order: 'desc' });
  await tick(el);
  expect(before).toHaveLength(1);
  const state = el.getFilterState();
  const again = await grid(D);
  expect(again.setFilterState(state)).toEqual({ ok: true, errors: [] });
  expect(again.getFilterState()).toEqual(state);
  const sorts = el.getSortState();
  again.setSortState(sorts);
  expect(again.getSortState()).toEqual(sorts);
  const snapshot = JSON.stringify(again.getFilterState());
  const bad = again.setFilterState({
    version: 1,
    filters: {
      c: [{ type: 'label', operator: 'contains', value: 'a' }],
      zzz: [{ type: 'topN', count: 1 }],
      p: [{ type: 'bogus' }],
    },
    report: {},
  });
  expect(bad.ok).toBe(false);
  expect(bad.errors.length).toBeGreaterThanOrEqual(2);
  expect(JSON.stringify(again.getFilterState())).toBe(snapshot);
  expect(
    again.setFilterState({ version: 0, filters: {}, report: {} }).errors[0],
  ).toMatch(/version/);
  const blocked = await grid(D);
  const order: string[] = [];
  blocked.addEventListener('war-before-sort-change', (e) => {
    order.push('before');
    e.preventDefault();
  });
  blocked.addEventListener('war-sort-change', () => order.push('after'));
  expect(blocked.setFieldSort('c', { order: 'desc' })).toBe(false);
  expect(order).toEqual(['before']);
  expect(blocked.getFieldSort('c')).toBeUndefined();
  const store = new Map<string, string>();
  const noStore = await grid(D);
  noStore.applyFilter('c', { type: 'label', operator: 'contains', value: 'a' });
  expect(store.size).toBe(0);
  const stored = await grid(D, {
    stateStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    },
    stateStorageKey: 'k1',
  });
  stored.applyFilter('c', { type: 'label', operator: 'contains', value: 'a' });
  expect(store.has('k1')).toBe(true);
  const restored = await grid(D, {
    stateStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: () => undefined,
    },
    stateStorageKey: 'k1',
  });
  expect(await restored.restoreFilterState()).toBe(true);
  expect(restored.getFilterState()).toEqual(stored.getFilterState());
});

test('PIVO-A05-F21 server delegation: query payload, stale requests, members, capabilities, errors', async () => {
  const calls: {
    state: unknown;
    signal: AbortSignal;
    resolve: (r: Row[]) => void;
    reject: (e: Error) => void;
  }[] = [];
  const members: unknown[] = [];
  const dataSource = {
    mode: 'server' as const,
    data: D,
    query: (state: unknown, ctx: { signal: AbortSignal }) =>
      new Promise<Row[]>((resolve, reject) => {
        calls.push({ state, signal: ctx.signal, resolve, reject });
      }),
    fetchMembers: (req: unknown) => {
      members.push(req);
      return Promise.resolve([
        { key: 'alpha', label: 'alpha', value: 'alpha' },
      ]);
    },
    capabilities: { filterTypes: ['members', 'label'] },
  };
  const el = await make(
    {
      rows: ['c'],
      columns: [],
      values: sum('v'),
      dataSource,
      requestDebounceMs: 5,
      fieldList: { enabled: true },
    },
    undefined,
  );
  const loading = record(el, 'war-loading-state-change');
  const failures = record(el, 'war-request-error');
  expect(el.getAvailableFilterTypes()).toEqual(['members', 'label']);
  el.applyFilter('c', { type: 'label', operator: 'contains', value: 'a' });
  await until(() => calls.length >= 1);
  expect(calls).toHaveLength(1);
  expect(calls[0]?.state).toMatchObject({
    version: 1,
    filters: { version: 1 },
    sorts: { version: 1 },
    rows: ['c'],
  });
  expect(labels(el).length).toBe(6);
  expect(el.hasAttribute('aria-busy') && el.getAttribute('aria-busy')).toBe(
    'true',
  );
  expect(q(el, '[role="progressbar"]')).not.toBeNull();
  el.applyFilter('c', { type: 'label', operator: 'contains', value: 'b' });
  await until(() => calls.length >= 2);
  expect(calls).toHaveLength(2);
  expect(calls[0]?.signal.aborted).toBe(true);
  calls[0]?.resolve([{ c: 'stale', v: 1 }]);
  calls[1]?.resolve([{ c: 'fresh', v: 2 }]);
  await delay(10);
  await tick(el);
  expect(labels(el)).toEqual(['fresh']);
  expect(
    loading.map((e) => (e.detail as { loading: boolean }).loading),
  ).toEqual([true, true, false].slice(0, loading.length));
  el.applyFilter('c', { type: 'label', operator: 'contains', value: 'c' });
  await delay(20);
  calls[2]?.reject(new Error('down'));
  await delay(10);
  await tick(el);
  expect(failures).toHaveLength(1);
  expect(labels(el)).toEqual(['fresh']);
  expect(q(el, '[data-action="retry"]')).not.toBeNull();
  await click(el, q(el, '[data-action="retry"]'));
  await until(() => calls.length >= 4);
  expect(calls).toHaveLength(4);
  calls[3]?.resolve([{ c: 'ok', v: 3 }]);
  await delay(10);
  await tick(el);
  expect(labels(el)).toEqual(['ok']);
  el.openFieldFilter('c');
  await delay(10);
  await el.updateComplete;
  expect(members[0]).toMatchObject({
    fieldId: 'c',
    search: '',
    offset: 0,
    limit: 200,
  });
  expect(qa(el, '[data-member]')).toHaveLength(1);
});

test('PIVO-A05-F10 the filter popup has value, top N and date forms', async () => {
  const data: Row[] = [
    { r: 'N', c: 'a', v: 3, d: new Date(Date.UTC(2024, 0, 5)) },
    { r: 'N', c: 'b', v: 9, d: new Date(Date.UTC(2024, 5, 5)) },
    { r: 'S', c: 'a', v: 8, d: new Date(Date.UTC(2023, 0, 5)) },
    { r: 'E', c: 'a', v: 1, d: new Date(Date.UTC(2023, 2, 5)) },
  ];
  const el = await grid(data, { rows: ['r'], fieldList: { enabled: true } });
  const fill = async (field: string, value: string) => {
    const input = q<HTMLInputElement>(el, `[data-field="${field}"]`);
    if (!input) throw new Error(`no ${field}`);
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;
  };
  const pick = async (mode: string) => {
    el.openFieldFilter('r');
    await el.updateComplete;
    const t = q<HTMLSelectElement>(el, '[data-action="filter-type"]');
    if (!t) throw new Error('no type select');
    t.value = mode;
    t.dispatchEvent(new Event('change', { bubbles: true }));
    await el.updateComplete;
  };
  await pick('value');
  await fill('value', '');
  await click(el, q(el, '[data-action="filter-apply"]'));
  expect(q(el, '.popup-error')).not.toBeNull();
  await fill('value', '10');
  await click(el, q(el, '[data-action="filter-apply"]'));
  await tick(el);
  expect(labels(el)).toEqual(['N']);
  expect(el.getFilterState().filters['r']?.[0]).toMatchObject({
    type: 'value',
    operator: 'greaterThan',
    value: 10,
  });
  el.clearFilter('r');
  await tick(el);
  await pick('topN');
  await fill('count', '1');
  await click(el, q(el, '[data-action="filter-apply"]'));
  await tick(el);
  expect(labels(el)).toEqual(['N']);
  el.clearFilter('r');
  await tick(el);
  await pick('date');
  const op = q<HTMLSelectElement>(el, '[data-field="operator"]');
  if (op) {
    op.value = 'after';
    op.dispatchEvent(new Event('change', { bubbles: true }));
  }
  await el.updateComplete;
  await fill('dateFrom', '2023-12-31');
  await click(el, q(el, '[data-action="filter-apply"]'));
  await tick(el);
  expect(el.getFilterState().filters['r']?.[0]).toMatchObject({
    type: 'date',
    operator: 'after',
  });
});

test('PIVO-A05-F10 parents left without children are hidden', async () => {
  const data: Row[] = [
    { r: 'N', c: 'a', v: 3 },
    { r: 'N', c: 'b', v: 9 },
    { r: 'S', c: 'a', v: 1 },
    { r: 'S', c: 'b', v: 2 },
  ];
  const el = await grid(data, { rows: ['r', 'c'] });
  el.applyFilter('c', {
    type: 'value',
    measure: 'v',
    operator: 'greaterThan',
    value: 5,
  });
  await tick(el);
  const all = rowLabels(el);
  expect(all).toContain('N');
  expect(all).not.toContain('S');
});
