/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment */
import { afterEach, expect, test, vi } from 'vitest';
import { html } from 'lit';
import {
  treeDelay,
  treeKeys,
  treeMake as make,
  treeRecord as record,
  treeRow,
} from './tree-grid-test-kit.js';
import type { WarTreeGrid } from './war-tree-grid.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

type G = WarTreeGrid;
const cell = (el: G, id: string, f: string) =>
  treeRow(el, id)!.querySelector<HTMLElement>(`[data-field="${f}"]`)!;
const txt = (el: G, id: string, f: string) =>
  cell(el, id, f).textContent.replace(/\s+/g, ' ').trim();
const budget = () => [
  {
    id: 'd1',
    name: 'Div',
    budget: 7,
    children: [
      {
        id: 'dep1',
        name: 'Dep one',
        children: [
          { id: 'p1', name: 'P1', budget: 100 },
          { id: 'p2', name: 'P2', budget: 50 },
        ],
      },
      {
        id: 'dep2',
        name: 'Dep two',
        children: [
          { id: 'p3', name: 'P3', budget: null },
          { id: 'p4', name: 'P4', budget: 25 },
        ],
      },
    ],
  },
  { id: 'solo', name: 'Solo', budget: 9 },
];
const cols = (extra: Record<string, unknown> = {}) => [
  { field: 'name' },
  { field: 'budget', type: 'number', aggregate: 'sum', ...extra },
];
const open = { defaultExpandDepth: 9 };

test('TREE-A08-F01 a sum aggregate rolls descendants into every parent', async () => {
  const el = await make({ ...open, columns: cols() }, budget());
  expect(txt(el, 'dep1', 'budget')).toBe('150');
  expect(txt(el, 'dep2', 'budget')).toBe('25');
  expect(txt(el, 'd1', 'budget')).toBe('175');
  expect(txt(el, 'p1', 'budget')).toBe('100');
  expect(txt(el, 'p3', 'budget')).toBe('');
  expect(txt(el, 'solo', 'budget')).toBe('9');
  expect(cell(el, 'd1', 'budget').getAttribute('aria-description')).toBe(
    'Sum of 4 descendants',
  );
  el.collapseAll();
  await el.updateComplete;
  expect(txt(el, 'd1', 'budget')).toBe('175');
  expect(Number.isNaN(Number(txt(el, 'd1', 'budget')))).toBe(false);
  el.columns = cols({ aggregate: undefined });
  await el.updateComplete;
  expect(txt(el, 'd1', 'budget')).toBe('7');
  const f = await make(
    {
      ...open,
      columns: cols({ aggregateFormatter: (v: number) => v.toFixed(2) }),
    },
    [
      {
        id: 'x',
        name: 'x',
        children: [
          { id: 'x1', budget: 0.1 },
          { id: 'x2', budget: 0.2 },
        ],
      },
    ],
  );
  expect(txt(f, 'x', 'budget')).toBe('0.30');
});

test('TREE-A08-F02 built-in aggregates, dates, unknown names and the header description', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const data = [
    {
      id: 'ph',
      name: 'Phase',
      children: [
        { id: 't1', hours: 4, start: new Date('2026-03-02'), pct: 50 },
        { id: 't2', hours: 6, start: new Date('2026-01-05'), pct: 100 },
        { id: 't3', hours: null, start: null, pct: null },
      ],
    },
    { id: 'empty', children: [{ id: 'e1', hours: null }] },
  ];
  const el = await make(
    {
      ...open,
      columns: [
        { field: 'name' },
        { field: 'hours', header: 'Hours', aggregate: 'sum' },
        { field: 'pct', aggregate: 'avg' },
        { field: 'start', aggregate: 'min' },
        { field: 'tasks', aggregate: 'count' },
      ],
    },
    data,
  );
  expect(el.getAggregateValue('ph', 'hours')).toBe(10);
  expect(el.getAggregateValue('ph', 'pct')).toBe(75);
  expect(el.getAggregateValue('empty', 'pct')).toBeUndefined();
  expect(txt(el, 'empty', 'pct')).toBe('');
  expect(
    (el.getAggregateValue('ph', 'start') as Date).toISOString().slice(0, 10),
  ).toBe('2026-01-05');
  expect(el.getAggregateValue('ph', 'tasks')).toBe(3);
  el.columns = [
    { field: 'name' },
    { field: 'start', aggregate: 'max' },
    { field: 'hours', aggregate: 'count', countNulls: false },
    { field: 'nm', aggregate: 'bogus' },
  ];
  await el.updateComplete;
  expect(
    (el.getAggregateValue('ph', 'start') as Date).toISOString().slice(0, 10),
  ).toBe('2026-03-02');
  expect(el.getAggregateValue('ph', 'hours')).toBe(2);
  expect(txt(el, 'ph', 'nm')).toBe('');
  await el.updateComplete;
  expect(
    warn.mock.calls.filter((c) => String(c[0]).includes('bogus')),
  ).toHaveLength(1);
  el.columns = [
    { field: 'name' },
    { field: 'hours', header: 'Hours', aggregate: 'sum' },
  ];
  await el.updateComplete;
  expect(
    el
      .shadowRoot!.querySelector('[data-col="hours"]')!
      .getAttribute('aria-description'),
  ).toBe('Hours, summed');
  expect(el.isExpanded('ph')).toBe(true);
  const s = await make(
    {
      ...open,
      columns: [{ field: 'name' }, { field: 'nm', aggregate: 'max' }],
    },
    [
      {
        id: 'r',
        children: [
          { id: 'a', nm: 'pear' },
          { id: 'b', nm: 'apple' },
        ],
      },
    ],
  );
  expect(s.getAggregateValue('r', 'nm')).toBe('pear');
});

test('TREE-A08-F03 scope, weights and the parent own value shape the rollup', async () => {
  const data = () => [
    {
      id: 'o',
      sal: 100,
      children: [
        {
          id: 't1',
          children: [
            { id: 'a', sal: 10, w: 1 },
            { id: 'b', sal: 20, w: 3 },
          ],
        },
        { id: 't2', children: [{ id: 'c', sal: 30, w: 0 }] },
      ],
    },
  ];
  const el = await make(
    {
      ...open,
      columns: [{ field: 'name' }, { field: 'sal', aggregate: 'avg' }],
    },
    data(),
  );
  expect(el.getAggregateValue('o', 'sal')).toBe(20);
  el.columns = [
    { field: 'name' },
    { field: 'sal', aggregate: 'avg', aggregateScope: 'children' },
  ];
  await el.updateComplete;
  expect(el.getAggregateValue('t1', 'sal')).toBe(15);
  expect(el.getAggregateValue('o', 'sal')).toBe(22.5);
  el.columns = [
    { field: 'name' },
    { field: 'sal', aggregate: 'avg', aggregateWeightField: 'w' },
  ];
  await el.updateComplete;
  expect(el.getAggregateValue('t1', 'sal')).toBe(17.5);
  expect(el.getAggregateValue('t2', 'sal')).toBeUndefined();
  expect(txt(el, 't2', 'sal')).toBe('');
  el.columns = [
    { field: 'name' },
    { field: 'sal', aggregate: 'sum', includeParentOwnValue: true },
  ];
  await el.updateComplete;
  expect(el.getAggregateValue('o', 'sal')).toBe(160);
});

test('TREE-A08-F04 custom aggregates are named, receive ordered values and contain failures', async () => {
  const seen: unknown[] = [];
  const el = await make(
    { ...open, columns: cols({ aggregate: 'median' }) },
    budget(),
  );
  el.registerAggregate('median', (ctx) => {
    seen.push(
      ctx.values,
      ctx.nodes.map((n) => n.id),
      ctx.parent?.id,
    );
    const v = ctx.values
      .filter((x): x is number => typeof x === 'number')
      .sort((a, b) => a - b);
    return v.length ? v[Math.floor(v.length / 2)] : undefined;
  });
  await el.updateComplete;
  expect(el.getAggregateValue('dep1', 'budget')).toBe(100);
  const at = seen.indexOf('dep1');
  expect(seen.slice(at - 2, at + 1)).toEqual([[100, 50], ['p1', 'p2'], 'dep1']);
  const err = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  el.registerAggregate('boom', () => {
    throw new Error('bad reducer');
  });
  el.columns = cols({ aggregate: 'boom' });
  await el.updateComplete;
  const c = cell(el, 'd1', 'budget');
  expect(c.getAttribute('aria-invalid')).toBe('true');
  expect(err).toHaveBeenCalled();
  expect(txt(el, 'p1', 'budget')).toBe('100');
  el.registerAggregate('obj', () => ({ k: 1 }));
  const fmt = vi.fn((v: unknown) => `<${JSON.stringify(v)}>`);
  el.columns = cols({ aggregate: 'obj', aggregateFormatter: fmt });
  await el.updateComplete;
  expect(txt(el, 'd1', 'budget')).toBe('<{"k":1}>');
  expect(fmt).toHaveBeenCalled();
  el.columns = [
    { field: 'name' },
    { field: 'budget', aggregate: (rows: readonly unknown[]) => rows.length },
  ];
  await el.updateComplete;
  expect(txt(el, 'dep1', 'budget')).toBe('2');
});

test('TREE-A08-F05 aggregate cells alone get the formatter, label and class', async () => {
  const el = await make(
    {
      ...open,
      aggregateLabelMode: 'prefix',
      columns: cols({
        aggregateCellClass: 'bold-total',
        aggregateFormatter: (v: number) => `$${v}`,
      }),
    },
    budget(),
  );
  expect(txt(el, 'dep1', 'budget')).toBe('Σ $150');
  expect(cell(el, 'dep1', 'budget').classList.contains('bold-total')).toBe(
    true,
  );
  expect(cell(el, 'p1', 'budget').classList.contains('bold-total')).toBe(false);
  expect(txt(el, 'p1', 'budget')).toBe('100');
  expect(
    cell(el, 'dep1', 'budget')
      .querySelector('.agg-prefix')!
      .getAttribute('aria-hidden'),
  ).toBe('true');
  expect(cell(el, 'dep1', 'budget').getAttribute('aria-description')).toContain(
    'Sum',
  );
  el.aggregateLabelMode = 'tooltip';
  await el.updateComplete;
  expect(cell(el, 'dep1', 'budget').getAttribute('title')).toContain('Sum');
  expect(cell(el, 'dep1', 'budget').querySelector('.agg-prefix')).toBeNull();
});

test('TREE-A08-F06 edits, filters and moves recompute only the affected ancestors', async () => {
  const el = await make({ ...open, columns: cols() }, budget());
  const changed = record(el, 'war-aggregates-changed');
  el.applyTransaction({ update: [{ id: 'p1', name: 'P1', budget: 300 }] });
  await el.updateComplete;
  await treeDelay();
  expect(txt(el, 'd1', 'budget')).toBe('375');
  expect(txt(el, 'dep1', 'budget')).toBe('350');
  expect([...(el as any).rowx.flash].sort()).toEqual(['d1', 'dep1']);
  expect(treeRow(el, 'dep2')!.classList.contains('agg-flash')).toBe(false);
  expect(treeRow(el, 'dep1')!.classList.contains('agg-flash')).toBe(true);
  expect(changed.length).toBeGreaterThan(0);
  void el.moveNodes(['p1'], 'dep2', 'inside');
  await el.updateComplete;
  expect(txt(el, 'dep1', 'budget')).toBe('50');
  expect(txt(el, 'dep2', 'budget')).toBe('325');
  el.setFilterModel({
    columns: { name: { operator: 'contains', value: 'P2' } },
  });
  await el.updateComplete;
  expect(txt(el, 'dep1', 'budget')).toBe('50');
  el.aggregateOnFiltered = true;
  await el.updateComplete;
  el.setFilterModel({
    columns: { name: { operator: 'contains', value: 'P4' } },
  });
  await el.updateComplete;
  expect(txt(el, 'dep2', 'budget')).toBe('25');
  expect(txt(el, 'd1', 'budget')).toBe('25');
  el.aggregateOnFiltered = false;
  await el.updateComplete;
  expect(txt(el, 'dep2', 'budget')).toBe('325');
  el.applyTransaction({ update: [{ id: 'p4', name: 'P4', budget: 5 }] });
  el.refreshAggregates();
  await el.updateComplete;
  expect(txt(el, 'dep2', 'budget')).toBe('305');
});

test('TREE-A08-F07 the footer holds leaf totals and follows the filter on request', async () => {
  const el = await make(
    {
      ...open,
      showFooter: true,
      footerLabel: 'Total',
      columns: [
        { field: 'name' },
        { field: 'budget', type: 'number', footerAggregate: 'sum' },
        {
          field: 'n',
          footerAggregate: 'count',
          footerFormatter: (v: number) => `${v} rows`,
        },
      ],
    },
    budget(),
  );
  const rg = el.shadowRoot!.querySelector(
    '[role="rowgroup"][aria-label="Totals"]',
  )!;
  expect(rg).not.toBeNull();
  const foot = rg.querySelector('.foot')!;
  expect(foot.querySelector('[data-col="budget"]')!.textContent.trim()).toBe(
    '184',
  );
  expect(foot.querySelector('[data-col="n"]')!.textContent.trim()).toBe(
    '5 rows',
  );
  expect(foot.querySelector('[data-col="name"]')!.textContent.trim()).toBe(
    'Total',
  );
  el.aggregateOnFiltered = true;
  el.setFilterModel({
    columns: { name: { operator: 'contains', value: 'P1' } },
  });
  await el.updateComplete;
  expect(
    el
      .shadowRoot!.querySelector('.foot [data-col="budget"]')!
      .textContent.trim(),
  ).toBe('100');
  el.showFooter = false;
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('[data-totals]')).toBeNull();
  el.showFooter = true;
  el.clearFilters();
  await el.updateComplete;
  const rows = treeKeys(el);
  const last = treeRow(el, rows[rows.length - 1]!)!;
  last.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'End',
      ctrlKey: true,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
  expect(el.shadowRoot!.activeElement?.getAttribute('aria-label')).toBe(
    'Totals',
  );
});

test('TREE-A08-F08 summary rows compute independently, label the first column and reorder', async () => {
  const sums = [
    { id: 't', label: 'Total', aggregates: { budget: 'sum' } },
    { id: 'm', label: 'Max', aggregates: { budget: 'max' } },
    { id: 'a', label: 'Avg', aggregates: { budget: 'avg' } },
  ];
  const el = await make(
    {
      ...open,
      columns: [{ field: 'name' }, { field: 'budget' }, { field: 'other' }],
      summaryRows: sums,
    },
    budget(),
  );
  const rows = () => [...el.shadowRoot!.querySelectorAll('.foot.sum')];
  expect(rows()).toHaveLength(3);
  const hdr = rows()[0]!.querySelector('[role="rowheader"]')!;
  expect(hdr.textContent.trim()).toBe('Total');
  expect(hdr.getAttribute('scope')).toBe('row');
  expect(
    rows()[0]!.querySelector('[data-col="budget"]')!.textContent.trim(),
  ).toBe('184');
  expect(
    rows()[1]!.querySelector('[data-col="budget"]')!.textContent.trim(),
  ).toBe('100');
  expect(
    rows()[0]!.querySelector('[data-col="other"]')!.textContent.trim(),
  ).toBe('');
  el.summaryRows = [sums[2]!, sums[0]!, sums[1]!];
  await el.updateComplete;
  expect(rows().map((r) => r.getAttribute('data-summary'))).toEqual([
    'a',
    't',
    'm',
  ]);
  expect(
    rows()[1]!.querySelector('[data-col="budget"]')!.textContent.trim(),
  ).toBe('184');
  el.summaryPosition = 'top';
  await el.updateComplete;
  const top = el.shadowRoot!.querySelector('.sumtop')!;
  expect(top.getAttribute('aria-label')).toBe('Summary');
  expect(
    top.previousElementSibling!.querySelector('[role="columnheader"]'),
  ).not.toBeNull();
});

test('TREE-A08-F09 pinned top rows stay in their own rowgroup and unpin cleanly', async () => {
  const el = await make({ ...open, columns: cols() }, budget());
  const pinned = record(el, 'war-row-pinned');
  expect(el.pinRow('p2', 'top')).toBe(true);
  await el.updateComplete;
  const grp = el.shadowRoot!.querySelector('.pinned-top')!;
  expect(grp.getAttribute('role')).toBe('rowgroup');
  expect(grp.getAttribute('aria-label')).toBe('Pinned rows');
  expect(grp.querySelector('.row')!.getAttribute('data-key')).toBe('p2');
  const body = [...el.shadowRoot!.querySelectorAll('.row[data-key="p2"]')];
  expect(body).toHaveLength(2);
  expect(body[1]!.getAttribute('data-pinned')).toBe('top');
  expect(body[1]!.querySelector('.pin-mark')).not.toBeNull();
  expect((pinned[0]!.detail as { id: string }).id).toBe('p2');
  expect(el.pinnedTopRows).toEqual(['p2']);
  expect(el.unpinRow('p2')).toBe(true);
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('.pinned-top')).toBeNull();
  expect(treeRow(el, 'p2')!.hasAttribute('data-pinned')).toBe(false);
  const e2 = await make(
    { ...open, columns: cols(), pinnedTopRows: ['p1'] },
    budget(),
  );
  expect(e2.shadowRoot!.querySelector('.pinned-top .row')).not.toBeNull();
  e2.applyTransaction({ update: [{ id: 'p1', name: 'P1', budget: 1 }] });
  await e2.updateComplete;
  expect(txt(e2, 'dep1', 'budget')).toBe('51');
  expect(
    e2
      .shadowRoot!.querySelector('.pinned-top [data-field="budget"]')!
      .textContent.trim(),
  ).toBe('1');
});

test('TREE-A08-F10 pinned bottom rows sit before the footer and can count in totals', async () => {
  const adj = { id: 'adj', name: 'Adjustment', budget: -20 };
  const el = await make(
    {
      ...open,
      showFooter: true,
      pinnedBottomRows: [adj],
      columns: [
        { field: 'name' },
        { field: 'budget', type: 'number', footerAggregate: 'sum' },
      ],
    },
    budget(),
  );
  const grp = el.shadowRoot!.querySelector('.pinned-bottom')!;
  expect(grp.nextElementSibling!.getAttribute('aria-label')).toBe('Totals');
  expect(grp.querySelector('[data-field="budget"]')!.textContent.trim()).toBe(
    '-20',
  );
  expect(
    el
      .shadowRoot!.querySelector('.foot [data-col="budget"]')!
      .textContent.trim(),
  ).toBe('184');
  el.pinnedRowsInTotals = true;
  await el.updateComplete;
  expect(
    el
      .shadowRoot!.querySelector('.foot [data-col="budget"]')!
      .textContent.trim(),
  ).toBe('164');
  const idx = [...el.shadowRoot!.querySelectorAll('[aria-rowindex]')].map((e) =>
    Number(e.getAttribute('aria-rowindex')),
  );
  expect(new Set(idx).size).toBe(idx.length);
  const e2 = await make(
    { ...open, columns: [{ field: 'name', editable: true }], pinBottom: 1 },
    budget(),
  );
  e2.pinRow('p1', 'bottom');
  await e2.updateComplete;
  expect(
    e2
      .shadowRoot!.querySelector('.pinned-bottom .row')!
      .getAttribute('data-key'),
  ).toBe('p1');
});

test('TREE-A08-F11 path numbers follow siblings, separator, start and basis', async () => {
  const data = () => [
    {
      id: 'b',
      name: 'Bravo',
      children: [
        { id: 'b1', name: 'B1' },
        { id: 'b2', name: 'B2' },
      ],
    },
    {
      id: 'a',
      name: 'Alpha',
      children: [
        { id: 'a1', name: 'A1', children: [{ id: 'a1x', name: 'X' }] },
      ],
    },
  ];
  const el = await make(
    { ...open, columns: [{ field: 'name' }], rowNumbers: { mode: 'path' } },
    data(),
  );
  expect(el.getRowPath('b2')).toBe('1.2');
  expect(el.getRowPath('a1x')).toBe('2.1.1');
  const n = treeRow(el, 'a1x')!.querySelector('.rownum')!;
  expect(n.textContent.trim()).toBe('2.1.1');
  expect(
    treeRow(el, 'a1x')!.querySelector('[role="rowheader"]'),
  ).not.toBeNull();
  el.rowNumbers = { mode: 'path', separator: '-', startAt: 0 };
  await el.updateComplete;
  expect(el.getRowPath('b2')).toBe('0-1');
  el.rowNumbers = { mode: 'path', basis: 'visible' };
  el.setSortModel([{ colId: 'name', sort: 'asc' }]);
  await el.updateComplete;
  expect(el.getRowPath('a')).toBe('1');
  expect(el.getRowPath('b')).toBe('2');
  el.rowNumbers = { mode: 'path', basis: 'source' };
  await el.updateComplete;
  expect(el.getRowPath('a')).toBe('2');
  expect(el.getRowPath('b')).toBe('1');
  el.rowNumbers = { mode: 'none' };
  await el.updateComplete;
  expect(treeRow(el, 'b')!.querySelector('.rownum')).toBeNull();
  expect(el.getRowPath('b')).toBe('');
});

test('TREE-A08-F12 cell rules see isAggregate and level, toggle off and carry an icon', async () => {
  const el = await make(
    {
      ...open,
      columns: [
        { field: 'name' },
        {
          field: 'budget',
          aggregate: 'sum',
          cellClassRules: {
            over: (c: { value: unknown; isAggregate: boolean }) =>
              typeof c.value === 'number' && c.value > 120,
            'agg-only': (c: { isAggregate: boolean }) => c.isAggregate,
          },
          cellRuleIndicators: { over: { icon: '!', label: 'Over budget' } },
          cellStyle: (c: { level: number }) => ({
            'padding-inline-start': `${c.level}px`,
          }),
        },
      ],
    },
    budget(),
  );
  expect(cell(el, 'dep1', 'budget').classList.contains('over')).toBe(true);
  expect(cell(el, 'dep1', 'budget').classList.contains('agg-only')).toBe(true);
  expect(cell(el, 'p1', 'budget').classList.contains('over')).toBe(false);
  expect(cell(el, 'p1', 'budget').classList.contains('agg-only')).toBe(false);
  expect(
    cell(el, 'dep1', 'budget').querySelector('[aria-label="Over budget"]'),
  ).not.toBeNull();
  expect(cell(el, 'p1', 'budget').style.paddingInlineStart).toBe('2px');
  el.applyTransaction({ update: [{ id: 'p1', name: 'P1', budget: 10 }] });
  await el.updateComplete;
  expect(cell(el, 'dep1', 'budget').classList.contains('over')).toBe(false);
  expect(cell(el, 'dep1', 'budget').querySelector('.rule-ind')).toBeNull();
});

test('TREE-A08-F13 row rules, level classes and descriptions apply in every region', async () => {
  const data = budget();
  (data[1] as any).archived = true;
  const el = await make(
    {
      ...open,
      columns: cols(),
      levelClasses: ['lv-a', 'lv-b', 'lv-c'],
      rowClassRules: { archived: (c: { row: any }) => !!c.row.archived },
      rowDescription: (c: { row: any }) =>
        c.row.archived ? 'Archived' : undefined,
      rowStyle: (c: { level: number }) => ({
        '--indent-test': String(c.level),
      }),
      pinnedTopRows: ['solo'],
    },
    data,
  );
  expect(treeRow(el, 'd1')!.classList.contains('lv-a')).toBe(true);
  expect(treeRow(el, 'p1')!.classList.contains('lv-c')).toBe(true);
  const rows = [...el.shadowRoot!.querySelectorAll('.row[data-key="solo"]')];
  expect(rows).toHaveLength(2);
  for (const r of rows) {
    expect(r.classList.contains('archived')).toBe(true);
    expect(r.getAttribute('aria-description')).toBe('Archived');
  }
  expect((rows[0] as HTMLElement).style.getPropertyValue('--indent-test')).toBe(
    '0',
  );
  expect(treeRow(el, 'p1')!.classList.contains('archived')).toBe(false);
  el.rowClassRules = {};
  await el.updateComplete;
  expect(treeRow(el, 'solo')!.classList.contains('archived')).toBe(false);
  expect(treeRow(el, 'solo')!.hasAttribute('aria-selected')).toBe(false);
});

test('TREE-A08-F14 row templates swap per node type, cache the selector and see aggregates', async () => {
  const selector = vi.fn((n: { children: readonly unknown[] }) =>
    n.children.length ? 'folder' : 'file',
  );
  const el = await make(
    {
      ...open,
      columns: cols(),
      templateContext: { mood: 'rich' },
      rowTemplateSelector: selector,
      rowTemplate: {
        folder: (c: any) =>
          html`<b class="tpl-folder"
            >${c.mood}:${String(c.aggregates.budget)}</b
          >`,
        file: (c: any) => html`<i class="tpl-file">${c.row.name}</i>`,
      },
    },
    budget(),
  );
  expect(treeRow(el, 'dep1')!.querySelector('.tpl-folder')!.textContent).toBe(
    'rich:150',
  );
  expect(treeRow(el, 'p1')!.querySelector('.tpl-file')!.textContent).toBe('P1');
  const calls = selector.mock.calls.length;
  el.requestUpdate();
  await el.updateComplete;
  expect(selector.mock.calls.length).toBe(calls);
  expect(treeRow(el, 'p1')!.getAttribute('role')).toBe('row');
  expect(
    treeRow(el, 'p1')!.querySelectorAll('[role="gridcell"]').length,
  ).toBeGreaterThan(1);
  void el.expandRow('dep1');
  el.rowTemplateSelector = undefined;
  await el.updateComplete;
  expect(treeRow(el, 'p1')!.querySelector('.tpl-file')).toBeNull();
  expect(el.isExpanded('dep1')).toBe(true);
});

test('TREE-A08-F15 detail panels are independent of expansion and keyboard friendly', async () => {
  const el = await make(
    {
      ...open,
      columns: cols(),
      detailPanel: {
        template: (row: any) => html`<p class="d">${row.name} details</p>`,
        height: 80,
        enabled: (row: any) => !row.children,
      },
    },
    budget(),
  );
  const events = record(el, 'war-detail-toggle');
  expect(treeRow(el, 'dep1')!.querySelector('[data-detail-toggle]')).toBeNull();
  const btn = treeRow(el, 'p1')!.querySelector<HTMLElement>(
    '[data-detail-toggle]',
  )!;
  expect(btn.getAttribute('aria-expanded')).toBe('false');
  btn.click();
  await el.updateComplete;
  const panel = el.shadowRoot!.querySelector('.detail')!;
  expect(panel.getAttribute('role')).toBe('region');
  expect(panel.getAttribute('aria-label')).toBe('P1');
  expect(
    btn.isConnected
      ? treeRow(el, 'p1')!
          .querySelector('[data-detail-toggle]')!
          .getAttribute('aria-controls')
      : '',
  ).toBe(panel.id);
  expect(treeRow(el, 'p1')!.nextElementSibling).toBe(panel);
  expect(el.isDetailOpen('p1')).toBe(true);
  expect((events[0]!.detail as { open: boolean }).open).toBe(true);
  expect(el.isExpanded('dep1')).toBe(true);
  void el.collapseRow('dep1');
  await el.updateComplete;
  expect(el.isDetailOpen('p1')).toBe(true);
  expect(treeKeys(el)).not.toContain('p1');
  void el.expandRow('dep1');
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('.detail .d')!.textContent).toBe(
    'P1 details',
  );
  expect(el.colsUi.heights(el.getRows()).total).toBeGreaterThan(
    el.getRows().length * el.colsUi.baseRowHeight,
  );
  el.detailPanel = { ...el.detailPanel!, multiple: false };
  el.toggleDetail('p2');
  await el.updateComplete;
  expect(el.isDetailOpen('p1')).toBe(false);
  expect(el.toggleDetail('dep1')).toBe(false);
});

test('TREE-A08-F16 lazy details show loading, retry on error, cache and nest a grid', async () => {
  // Each answer arrives when the test says so, never on a timer.
  let answer!: (rows: Promise<object[]>) => void;
  const loadData = vi.fn(() => new Promise<object[]>((r) => (answer = r)));
  const el = await make(
    {
      ...open,
      columns: cols(),
      detailPanel: {
        loadData,
        nestedGridOptions: { columns: [{ field: 'name' }] },
        cache: true,
      },
    },
    budget(),
  );
  el.toggleDetail('p1');
  await el.updateComplete;
  expect(
    el.shadowRoot!.querySelector('.detail')!.getAttribute('aria-busy'),
  ).toBe('true');
  answer(Promise.reject(new Error('offline')));
  const retry = await vi.waitFor(() => {
    const button = el.shadowRoot!.querySelector<HTMLElement>(
      '[data-detail-retry]',
    );
    expect(button).not.toBeNull();
    return button!;
  });
  retry.click();
  answer(Promise.resolve([{ id: 'n1', name: 'Nested one' }]));
  const nested = await vi.waitFor(() => {
    const grid = el.shadowRoot!.querySelector('.detail war-tree-grid');
    expect(grid).not.toBeNull();
    return grid as G;
  });
  expect(loadData).toHaveBeenCalledTimes(2);
  await nested.updateComplete;
  expect(
    nested.shadowRoot!.querySelector('.row[data-key="n1"]'),
  ).not.toBeNull();
  el.toggleDetail('p1', false);
  await el.updateComplete;
  el.toggleDetail('p1', true);
  await treeDelay(10);
  await el.updateComplete;
  expect(loadData).toHaveBeenCalledTimes(2);
  nested.dispatchEvent(new Event('x'));
  el.shadowRoot!.querySelector('.detail')!.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'ArrowUp',
      ctrlKey: true,
      bubbles: true,
      composed: true,
    }),
  );
  expect(el.shadowRoot!.activeElement?.getAttribute('data-key')).toBe('p1');
});

test('TREE-A08-F17 spans cover the next columns, clip at pinned edges and skip hidden columns', async () => {
  const data = [
    { id: 'm', name: 'Milestone', a: 'A', b: 'B', c: 'C', span: 3 },
    { id: 'n', name: 'Normal', a: 'A', b: 'B', c: 'C' },
  ];
  const el = await make(
    {
      ...open,
      columns: [
        { field: 'name', colSpan: (r: any) => r.span ?? 1 },
        { field: 'a' },
        { field: 'b' },
        { field: 'c' },
      ],
    },
    data,
  );
  const m = cell(el, 'm', 'name');
  expect(m.getAttribute('aria-colspan')).toBe('3');
  expect(treeRow(el, 'm')!.querySelector('[data-field="a"]')).toBeNull();
  expect(
    treeRow(el, 'm')!
      .querySelector('[data-field="c"]')!
      .getAttribute('aria-colindex'),
  ).toBe('4');
  expect(cell(el, 'n', 'name').hasAttribute('aria-colspan')).toBe(false);
  el.columns = [
    { field: 'name', colSpan: (r: any) => r.span ?? 1 },
    { field: 'a', hidden: true },
    { field: 'b' },
    { field: 'c' },
  ];
  await el.updateComplete;
  expect(cell(el, 'm', 'name').getAttribute('aria-colspan')).toBe('3');
  expect(treeRow(el, 'm')!.querySelector('[data-field="c"]')).toBeNull();
  el.columns = [
    { field: 'name', colSpan: (r: any) => r.span ?? 1 },
    { field: 'a' },
    { field: 'b', pinned: 'right' },
    { field: 'c', pinned: 'right' },
  ];
  await el.updateComplete;
  expect(cell(el, 'm', 'name').getAttribute('aria-colspan')).toBe('2');
  el.spanRespectsPinning = false;
  await el.updateComplete;
  expect(cell(el, 'm', 'name').getAttribute('aria-colspan')).toBe('3');
});

test('TREE-A08-F18 full-width parents keep the toggle and equal sibling cells merge', async () => {
  const data = [
    {
      id: 'r1',
      name: 'North',
      children: [
        { id: 'k1', name: 'a', q: 'Q1', v: 1 },
        { id: 'k2', name: 'b', q: 'Q1', v: 2 },
        { id: 'k3', name: 'c', q: 'Q2', v: 3 },
      ],
    },
  ];
  const el = await make(
    {
      ...open,
      fullWidthParentRows: true,
      columns: [
        { field: 'name' },
        { field: 'q', rowSpanMergeEqual: true },
        { field: 'v', aggregate: 'sum' },
      ],
    },
    data,
  );
  const fw = treeRow(el, 'r1')!;
  expect(fw.querySelectorAll('[role="gridcell"]')).toHaveLength(1);
  expect(
    fw.querySelector('[role="gridcell"]')!.getAttribute('aria-colspan'),
  ).toBe('3');
  expect(fw.textContent).toContain('North');
  expect(fw.textContent).toContain('6');
  expect(fw.querySelector('[data-toggle]')).not.toBeNull();
  expect(cell(el, 'k1', 'q').getAttribute('aria-rowspan')).toBe('2');
  expect(cell(el, 'k2', 'q').textContent.trim()).toBe('');
  expect(cell(el, 'k3', 'q').hasAttribute('aria-rowspan')).toBe(false);
  el.setSortModel([{ colId: 'v', sort: 'desc' }]);
  await el.updateComplete;
  expect(cell(el, 'k3', 'q').textContent.trim()).toBe('Q2');
  el.fullWidthParentRows = false;
  await el.updateComplete;
  expect(treeRow(el, 'r1')!.querySelectorAll('[role="gridcell"]').length).toBe(
    3,
  );
});

test('TREE-A08-F19 tooltips show on hover and focus, dismiss on Escape and can be overflow only', async () => {
  const el = await make(
    {
      ...open,
      tooltipShowDelay: 0,
      columns: [
        { field: 'name', tooltip: (r: any) => `Name: ${r.name}` },
        { field: 'budget', tooltipField: 'name' },
      ],
    },
    budget(),
  );
  const over = (id: string, f: string) =>
    cell(el, id, f).dispatchEvent(
      new PointerEvent('pointerover', { bubbles: true, composed: true }),
    );
  over('p1', 'name');
  await el.updateComplete;
  const tip = el.shadowRoot!.querySelector('[role="tooltip"]')!;
  expect(tip.textContent.trim()).toBe('Name: P1');
  expect(cell(el, 'p1', 'name').getAttribute('aria-describedby')).toBe(tip.id);
  cell(el, 'p1', 'name').dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('[role="tooltip"]')).toBeNull();
  cell(el, 'p2', 'budget').dispatchEvent(
    new FocusEvent('focusin', { bubbles: true, composed: true }),
  );
  await el.updateComplete;
  expect(
    el.shadowRoot!.querySelector('[role="tooltip"]')!.textContent.trim(),
  ).toBe('P2');
  cell(el, 'p2', 'budget').dispatchEvent(
    new FocusEvent('focusout', { bubbles: true, composed: true }),
  );
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('[role="tooltip"]')).toBeNull();
  el.tooltipOnOverflowOnly = true;
  await el.updateComplete;
  over('p1', 'name');
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('[role="tooltip"]')).toBeNull();
  vi.useFakeTimers();
  el.tooltipOnOverflowOnly = false;
  el.tooltipShowDelay = 300;
  await el.updateComplete;
  over('p4', 'name');
  expect(el.shadowRoot!.querySelector('[role="tooltip"]')).toBeNull();
  vi.advanceTimersByTime(310);
  vi.useRealTimers();
  await el.updateComplete;
  expect(
    el.shadowRoot!.querySelector('[role="tooltip"]')!.textContent.trim(),
  ).toBe('Name: P4');
});

test('TREE-A08-F20 breakdown tooltips list the function, nulls and top children', async () => {
  const el = await make(
    {
      ...open,
      tooltipShowDelay: 0,
      aggregateTooltip: { enabled: true, topN: 1, showFormula: true },
      columns: cols({ aggregateExplain: () => 'Own explanation' }),
    },
    budget(),
  );
  const info = el.getAggregateInfo('dep2', 'budget')!;
  expect(info.fn).toBe('sum');
  expect(info.count).toBe(2);
  expect(info.nulls).toBe(1);
  expect(info.top).toEqual([{ id: 'p4', value: 25 }]);
  expect(info.explain).toBe('Own explanation');
  expect(el.getAggregateInfo('p1', 'budget')).toBeUndefined();
  cell(el, 'dep1', 'budget').dispatchEvent(
    new PointerEvent('pointerover', { bubbles: true, composed: true }),
  );
  await el.updateComplete;
  const tip = el.shadowRoot!.querySelector('[role="tooltip"]')!;
  expect(tip.querySelectorAll('li').length).toBeGreaterThanOrEqual(5);
  expect(tip.textContent).toContain('Nulls skipped: 0');
  expect(tip.textContent).toContain('p1: 100');
  expect(tip.textContent).not.toContain('p2: 50');
  expect(tip.textContent).toContain('Formula: sum(budget)');
  el.setFilterModel({
    columns: { name: { operator: 'contains', value: 'P2' } },
  });
  el.aggregateOnFiltered = true;
  await el.updateComplete;
  expect(el.getAggregateInfo('dep1', 'budget')!.count).toBe(1);
});

test('TREE-A08-F21 server aggregates fill lazy parents and auto mode flags mismatches', async () => {
  let answer!: (rows: object[]) => void;
  const loadChildren = vi.fn(() => new Promise<object[]>((r) => (answer = r)));
  const el = await make(
    {
      loadChildren,
      hasChildrenField: 'more',
      aggregateSource: 'auto',
      aggregateTolerance: 0.5,
      columns: [{ field: 'name' }, { field: 'budget', aggregate: 'sum' }],
    },
    [{ id: 'srv', name: 'Server', more: true, aggregates: { budget: 31 } }],
  );
  const mism = record(el, 'war-aggregate-mismatch');
  expect(txt(el, 'srv', 'budget')).toBe('31');
  expect(cell(el, 'srv', 'budget').hasAttribute('data-mismatch')).toBe(false);
  void el.expandRow('srv');
  answer([
    { id: 'c1', budget: 10 },
    { id: 'c2', budget: 20 },
  ]);
  await vi.waitFor(() => expect(txt(el, 'srv', 'budget')).toContain('30'));
  expect(cell(el, 'srv', 'budget').hasAttribute('data-mismatch')).toBe(true);
  expect(
    cell(el, 'srv', 'budget')
      .querySelector('[role="img"]')!
      .getAttribute('aria-label'),
  ).toBeTruthy();
  await treeDelay();
  expect(mism).toHaveLength(1);
  expect(mism[0]!.detail).toMatchObject({
    id: 'srv',
    field: 'budget',
    client: 30,
    server: 31,
  });
  el.aggregateTolerance = 5;
  await el.updateComplete;
  expect(cell(el, 'srv', 'budget').hasAttribute('data-mismatch')).toBe(false);
  el.aggregateSource = 'server';
  await el.updateComplete;
  expect(txt(el, 'srv', 'budget')).toBe('31');
  el.aggregateSource = 'client';
  await el.updateComplete;
  expect(txt(el, 'srv', 'budget')).toBe('30');
});
