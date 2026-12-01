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
