// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest';
import {
  createRemoteGrouping,
  createRowGrouping,
  groupBuckets,
  openPopupMenu,
  stickyAncestors,
  type GroupResponse,
  type RowGroupingOptions,
} from './row-grouping.exports.js';

interface Row {
  id: number;
  region: string;
  rep: string;
  amount: number | null;
  weight: number;
  day: string;
}
const rows: Row[] = [
  { id: 1, region: 'N', rep: 'a', amount: 10, weight: 1, day: '2025-01-05' },
  { id: 2, region: 'N', rep: 'b', amount: 20, weight: 3, day: '2025-04-05' },
  { id: 3, region: 'S', rep: 'a', amount: 40, weight: 0, day: '2026-01-05' },
  { id: 4, region: 'S', rep: 'a', amount: null, weight: 5, day: '2026-02-05' },
];
const make = (extra: Partial<RowGroupingOptions<Row>> = {}) =>
  createRowGrouping<Row>({
    rows,
    getRowId: (r) => String(r.id),
    columns: [
      { id: 'region' },
      { id: 'rep' },
      { id: 'amount', aggregate: 'sum' },
      {
        id: 'weight',
        aggregate: { type: 'weightedAvg', weightField: 'weight' },
      },
    ],
    groupBy: ['region', 'rep'],
    ...extra,
  });
const kinds = (kit: ReturnType<typeof make>) =>
  kit
    .getDisplayRows()
    .map((r) => r.kind[0])
    .join('');

describe('row grouping', () => {
  it('expands to a level and sends one event for bulk actions', () => {
    const kit = make();
    const events = vi.fn();
    kit.on('groupExpandedChanged', events);
    expect(kinds(kit)).toBe('gg');
    kit.expandAll();
    expect(kinds(kit)).toBe('gglglggll');
    expect(kit.isExpanded(['S', 'a'])).toBe(true);
    kit.expandToLevel(1);
    expect(kit.isExpanded(['S'])).toBe(true);
    expect(kit.isExpanded(['S', 'a'])).toBe(false);
    expect(events).toHaveBeenCalledTimes(2);
  });

  it('adds footers and a grand total that matches the groups', () => {
    const kit = make({
      groupBy: ['region'],
      defaultExpanded: true,
      subtotalPosition: 'footer',
      grandTotal: 'bottom',
    });
    expect(kinds(kit)).toBe('gllfgllft');
    expect(kit.getGrandTotal().amount).toBe(70);
    kit.setFilter((r) => r.region === 'N');
    expect(kit.getGrandTotal().amount).toBe(30);
    kit.setFilter(undefined);
    kit.setGroupBy([]);
    expect(kit.getGrandTotal().amount).toBe(70);
  });

  it('supports first and last, custom and weighted aggregators', () => {
    const kit = createRowGrouping<Row>({
      rows,
      getRowId: (r) => String(r.id),
      groupBy: ['region'],
      aggregators: {},
      columns: [
        { id: 'rep', aggregate: 'first' },
        { id: 'day', aggregate: 'last' },
        { id: 'amount', aggregate: 'distinct' },
        {
          id: 'weight',
          aggregate: { type: 'weightedAvg', weightField: 'weight' },
        },
      ],
      onWarning: () => {},
    });
    expect(() =>
      kit.registerAggregator('sum', {
        init: () => 0,
        add: (s) => s,
        result: (s) => s,
      }),
    ).toThrow(/built in/);
    kit.registerAggregator('distinct', {
      init: () => new Set(),
      add: (s, v) => new Set([...(s as Set<unknown>), v]),
      merge: (a, b) =>
        new Set([...(a as Set<unknown>), ...(b as Set<unknown>)]),
      result: (s) => (s as Set<unknown>).size,
    });
    expect(kit.getGroupNode(['N'])!.aggregates).toMatchObject({
      rep: 'a',
      day: '2025-04-05',
      amount: 2,
      weight: (1 + 9) / 4,
    });
    kit.setSort([{ columnId: 'rep', direction: 'desc' }]);
    expect(kit.getGroupNode(['N'])!.aggregates.rep).toBe('b');
    // Leaf level, not the mean of the group results.
    expect(kit.getGrandTotal().weight).toBeCloseTo((1 + 9 + 25) / 9);
  });

  it('keeps incremental results equal to a full recompute', () => {
    let seed = 7;
    const random = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
    const kit = make();
    let model = [...rows];
    const paths = vi.fn();
    kit.on('aggregatesUpdated', paths);
    for (let step = 0; step < 60; step++) {
      kit.getDisplayRows();
      kit.getGrandTotal();
      const row: Row = {
        id: random(8),
        region: ['N', 'S', 'E'][random(3)]!,
        rep: ['a', 'b'][random(2)]!,
        amount: random(100),
        weight: 1 + random(5),
        day: '2025-01-01',
      };
      const id = String(row.id);
      const exists = model.some((r) => r.id === row.id);
      if (exists && random(3) === 0) {
        kit.applyTransaction({ remove: [id] });
        model = model.filter((r) => r.id !== row.id);
      } else {
        kit.applyTransaction(exists ? { update: [row] } : { add: [row] });
        model = [...model.filter((r) => r.id !== row.id), row];
      }
      const full = make({ rows: model });
      const summary = (k: ReturnType<typeof make>) => {
        const list: string[] = [];
        k.forEachGroup((g) =>
          list.push(
            `${g.path.join('/')}:${g.count}:${String(g.aggregates.amount)}:${Number(g.aggregates.weight).toFixed(6)}`,
          ),
        );
        return [list, k.getGrandTotal().amount];
      };
      expect(summary(kit)).toEqual(summary(full));
    }
    expect(paths).toHaveBeenCalledTimes(60);
  });

  it('sorts groups by aggregate and rows only inside their group', () => {
    const kit = make({ groupBy: ['region'], defaultExpanded: true });
    kit.setGroupSort([
      { column: 'amount', by: 'aggregate', direction: 'desc' },
    ]);
    kit.setSort([{ columnId: 'amount', direction: 'desc' }]);
    expect(kit.getDisplayRows().map((r) => r.id)).toEqual([
      'group:["S"]',
      '3',
      '4',
      'group:["N"]',
      '2',
      '1',
    ]);
  });

  it('keeps or hides empty groups and matches group keys', () => {
    const kit = make({ groupBy: ['region'], hideEmptyGroups: false });
    kit.setFilter((r) => r.region === 'N');
    expect(kit.getGroupNode(['S'])!.count).toBe(0);
    expect(kit.getDisplayRows()).toHaveLength(2);
    const quick = make({ groupBy: ['region'], groupMatchShowsChildren: true });
    quick.setQuickFilter('s');
    expect(quick.getGroupNode(['S'])!.count).toBe(2);
  });

  it('buckets dates and numbers and sorts by the key', () => {
    const quarter = groupBuckets.dateQuarter((r: Row) => r.day);
    const band = groupBuckets.numericRange((r: Row) => r.amount ?? 0, [0, 15]);
    const kit = make({
      groupBy: [
        { columnId: 'day', id: 'quarter', groupKeyGetter: quarter },
        {
          columnId: 'amount',
          id: 'band',
          groupKeyGetter: band,
          groupKeyFormatter: (k) => `from ${String(k)}`,
        },
      ],
    });
    const labels: string[] = [];
    kit.forEachGroup((g) => labels.push(g.label));
    expect(labels.slice(0, 2)).toEqual(['2025 Q1', 'from 0']);
    expect(
      groupBuckets.dateYear(
        () => '2025-01-01T02:00:00Z',
        'America/Bogota',
      )(rows[0]!),
    ).toBe('2024');
  });

  it('can cancel regrouping and restores a versioned state', () => {
    const kit = make();
    const off = kit.on('groupingChanged', (e) => e.preventDefault());
    expect(kit.group('amount')).toBe(false);
    off();
    kit.expand(['N']);
    const state = kit.getState();
    const onWarning = vi.fn();
    const next = make({ onWarning });
    next.setState({ ...state, groupBy: [...state.groupBy, 'gone'] });
    expect(next.getGroupBy()).toEqual(['region', 'rep']);
    expect(next.isExpanded(['N'])).toBe(true);
    expect(onWarning).toHaveBeenCalledOnce();
    expect(next.columnMenuItems('region')[0]!.label).toContain('Ungroup');
    next.ungroup('region');
    expect(next.getGroupBy()).toEqual(['rep']);
  });

  it('selects descendants with a tri state', () => {
    const kit = make({ groupBy: ['region'] });
    kit.toggleRow('1');
    expect(kit.getGroupSelection(['N'])).toBe('some');
    kit.toggleGroupSelection(['N']);
    expect(kit.getGroupSelection(['N'])).toBe('all');
    expect(kit.getSelectedRows().map((r) => r.id)).toEqual([1, 2]);
    kit.setFilter((r) => r.id !== 4);
    kit.toggleGroupSelection(['S']);
    expect(kit.isSelected('4')).toBe(false);
  });

  it('formats aggregates by locale and exports raw or formatted text', () => {
    const kit = make({
      groupBy: ['region'],
      locale: 'de-DE',
      emptyAggregateText: 'n/a',
    });
    expect(
      kit.formatAggregate('amount', 1234.5, { level: 0, path: [], count: 1 }),
    ).toBe('1.234,5');
    expect(
      kit.formatAggregate('amount', undefined, {
        level: 0,
        path: [],
        count: 0,
      }),
    ).toBe('n/a');
    expect(kit.toText({ formatted: false })).toContain('N (2)');
  });
});

describe('sticky headers, remote grouping and menu', () => {
  it('lists the ancestors of the row at the top', () => {
    const list = [
      { kind: 'group', level: 0 },
      { kind: 'group', level: 1 },
      { kind: 'leaf', level: 2 },
      { kind: 'leaf', level: 2 },
    ];
    expect(stickyAncestors(list, 3)).toEqual([list[0], list[1]]);
    expect(stickyAncestors(list, 3, 1)).toEqual([list[1]]);
  });

  it('loads lazily, caches, drops stale answers and retries errors', async () => {
    const calls: unknown[][] = [];
    let fail = true;
    const refused = vi.fn();
    const kit = createRemoteGrouping({
      groupBy: ['region'],
      aggregates: { amount: 'sum' },
      capabilities: { maxGroupDepth: 1, aggregators: ['sum'] },
      onCapabilityViolation: refused,
      getRows: (request): Promise<GroupResponse> => {
        calls.push([...request.groupKeys]);
        if (request.groupKeys.length && fail) {
          fail = false;
          return Promise.reject(new Error('boom'));
        }
        return Promise.resolve({
          rows: request.groupKeys.length
            ? [{ amount: 1 }]
            : [{ key: 'N', count: 1, aggregates: { amount: 99 } }],
        });
      },
    });
    const flush = () => new Promise((r) => setTimeout(r, 0));
    await flush();
    kit.toggle(['N']);
    await flush();
    expect(kit.getDisplayRows()[1]!.kind).toBe('error');
    kit.retry(['N']);
    await flush();
    kit.toggle(['N']);
    kit.toggle(['N']);
    expect(calls).toEqual([[], ['N'], ['N']]);
    expect(kit.setGroupBy(['region', 'rep'])).toBe(false);
    expect(kit.setAggregate('amount', 'avg')).toBe(false);
    expect(calls).toHaveLength(3);
    expect(refused).toHaveBeenCalledTimes(2);
  });

  it('moves through menu items with the keyboard', () => {
    const anchor = document.body.appendChild(document.createElement('button'));
    const run = vi.fn();
    const menu = openPopupMenu(anchor, [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B', run },
    ]);
    menu.element.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown' }),
    );
    (document.activeElement as HTMLButtonElement).click();
    expect(run).toHaveBeenCalledOnce();
    expect(menu.element.isConnected).toBe(false);
    expect(document.activeElement).toBe(anchor);
  });
});
