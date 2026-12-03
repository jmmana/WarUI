import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';

const rows = [
  { id: '1', region: 'East' },
  { id: '2', region: 'West' },
  { id: '3', region: 'East' },
];
const options = {
  rows,
  batching: 'sync' as const,
  columns: [
    { id: 'region', field: 'region' as const },
    { id: 'id', field: 'id' as const, groupable: false },
  ],
  getRowId: (row: (typeof rows)[number]) => row.id,
};

it('creates one ordered group per distinct key with its leaf rows and count', () => {
  const api = createGrid({ ...options, grouping: { groupBy: ['region'] } });
  expect(api.getGroupBy()).toEqual(['region']);
  expect(api.getGroupedRows()).toEqual([
    { key: 'East', childCount: 2, rows: [rows[0], rows[2]] },
    { key: 'West', childCount: 1, rows: [rows[1]] },
  ]);
  expect(api.getGroupedRows()).toBe(api.getGroupedRows());
  api.setRows(rows.slice(1, 2));
  expect(api.getGroupedRows()).toEqual([
    { key: 'West', childCount: 1, rows: [rows[1]] },
  ]);
  api.setRows([]);
  expect(api.getGroupedRows()).toEqual([]);
  api.dispose();
  expect(() => api.getGroupBy()).toThrow();
  expect(() => api.getGroupedRows()).toThrow();
});

it('preserves source order in flat mode and warns for invalid group columns', () => {
  const onWarning = vi.fn<(message: string) => void>();
  const api = createGrid({
    ...options,
    onWarning,
    grouping: { groupBy: ['missing', 'id'] },
  });
  expect(api.getGroupBy()).toEqual([]);
  expect(api.getVisibleRows()).toEqual(rows);
  expect(api.getGroupedRows()).toEqual([]);
  expect(onWarning.mock.calls.map(([message]) => message)).toEqual([
    expect.stringContaining('"missing"'),
    expect.stringContaining('"id"'),
  ]);
  const flat = createGrid({
    ...options,
    grouping: { groupBy: [], showChildCount: false },
  });
  expect(flat.getVisibleRows()).toEqual(rows);
  expect(flat.getGroupingOptions().showChildCount).toBe(false);
});

it('nests groups in configuration order and preserves leaves on reorder', () => {
  const onWarning = vi.fn<(message: string) => void>();
  const api = createGrid({
    ...options,
    onWarning,
    columns: options.columns.map((column) => ({ ...column, groupable: true })),
    grouping: { groupBy: ['region', 'id', 'id'], indentPerLevel: 24 },
  });
  expect(api.getGroupBy()).toEqual(['region', 'id']);
  expect(onWarning).toHaveBeenCalledWith(
    'WarGrid: duplicate grouping column "id" ignored',
  );
  expect(api.getGroupingOptions().indentPerLevel).toBe(24);
  const east = api.getGroupedRows()[0];
  expect(east?.childCount).toBe(2);
  expect(east?.children?.map((group) => group.key)).toEqual(['1', '3']);
  api.setGroupBy(['id', 'region']);
  expect(api.getGroupedRows().map((group) => group.children?.[0]?.key)).toEqual(
    ['East', 'West', 'East'],
  );
  expect(api.getGroupedRows().flatMap((group) => group.rows)).toEqual(rows);
  api.batch(() => {
    api.setGroupBy([]);
    expect(api.getGroupBy()).toEqual(['id', 'region']);
  });
  expect(api.getGroupedRows()).toEqual([]);
});

it('emits one committed grouping change and ignores ineffective selections', () => {
  const api = createGrid({ ...options, onWarning: vi.fn() });
  const changed = vi.fn();
  api.on('groupingChanged', changed);
  api.setGroupBy(['id']);
  expect(changed).not.toHaveBeenCalled();
  api.setGroupBy(['region']);
  api.setGroupBy(['region', 'region']);
  expect(changed).toHaveBeenCalledExactlyOnceWith({
    previous: [],
    groupBy: ['region'],
  });
});

it('expands ancestor paths, honors depth defaults and ignores stale paths', () => {
  const api = createGrid({
    ...options,
    columns: options.columns.map((column) => ({ ...column, groupable: true })),
    grouping: { groupBy: ['region', 'id'], defaultExpanded: 1 },
  });
  const changed = vi.fn();
  api.on('groupExpandedChanged', changed);
  expect(api.isGroupExpanded(['East'])).toBe(true);
  expect(api.isGroupExpanded(['East', '1'])).toBe(false);
  api.collapseGroup(['East']);
  api.expandGroup(['East', '1']);
  expect(api.isGroupExpanded(['East'])).toBe(true);
  expect(api.isGroupExpanded(['East', '1'])).toBe(true);
  expect(api.isGroupExpanded(['East', '3'])).toBe(false);
  expect(changed.mock.calls).toEqual([
    [{ path: ['East'], expanded: false }],
    [{ path: ['East'], expanded: true }],
    [{ path: ['East', '1'], expanded: true }],
  ]);
  api.setRows([]);
  api.expandGroup(['East', '1']);
  expect(api.isGroupExpanded(['East'])).toBe(false);
  expect(changed).toHaveBeenCalledTimes(3);
});
