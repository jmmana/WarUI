import { expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import { createPivotMode, type PivotModeOptions } from './pivot.js';

type Row = { id: number; region: string; revenue: number };
const regions = ['N', 'S', 'E', 'W', 'C', 'X'];
const rows: Row[] = Array.from({ length: 5000 }, (_, i) => ({
  id: i,
  region: regions[i % 6] as string,
  revenue: i % 10,
}));
const columns: PivotModeOptions['columns'] = [
  { id: 'region', enableRowGroup: true, enablePivot: true },
  { id: 'revenue', enableValue: true },
  { id: 'id' },
];
const make = (data: Row[] = rows, extra: PivotModeOptions = {}) => {
  const api = createGrid<Row>({
    batching: 'sync',
    rows: data,
    columns: [
      { id: 'id', field: 'id' },
      { id: 'region', field: 'region' },
      { id: 'revenue', field: 'revenue' },
    ],
    getRowId: (r) => r.id,
  });
  const pivot = createPivotMode(api, {
    columns,
    pivot: {
      rowFields: ['region'],
      valueFields: [{ columnId: 'revenue' }],
    },
    ...extra,
  });
  return { api, pivot };
};

it('round-trips between flat and aggregated rows', () => {
  const { api, pivot } = make();
  api.setSort([{ columnId: 'revenue', direction: 'desc' }]);
  const sort = api.getState().query.sort;
  expect(pivot.getPivotRows()).toEqual([]);
  pivot.setPivotEnabled(true);
  const out = pivot.getPivotRows();
  expect(out).toHaveLength(6);
  expect(out[0]).toMatchObject({ key: ['N'], count: 834 });
  expect(pivot.getAnnouncement()).toBe('Pivot mode on, 6 summary rows');
  pivot.setPivotEnabled(false);
  expect(api.getRowCount()).toBe(5000);
  expect(api.getState().query.sort).toBe(sort);
  expect(pivot.getAnnouncement()).toBe('Pivot mode off, 5000 rows');
});

it('fires once per change and never on a no-op', () => {
  const onPivotModeChange = vi.fn();
  const { pivot } = make(rows, { onPivotModeChange });
  pivot.setPivotEnabled(false);
  expect(onPivotModeChange).not.toHaveBeenCalled();
  pivot.setPivotEnabled(true);
  pivot.setPivotEnabled(true);
  expect(onPivotModeChange).toHaveBeenCalledTimes(1);
  expect(onPivotModeChange).toHaveBeenCalledWith({
    previous: false,
    enabled: true,
  });
});

it('keeps zone configuration across toggles', () => {
  const { pivot } = make();
  pivot.setPivotEnabled(true);
  pivot.setPivotEnabled(false);
  pivot.setPivotEnabled(true);
  expect(pivot.getRowFields()).toEqual(['region']);
  expect(pivot.getValueFields()).toEqual([{ columnId: 'revenue' }]);
});

it('rejects columns without the matching permission', () => {
  const { pivot } = make();
  expect(() => pivot.setRowFields(['revenue'])).toThrow(GridConfigError);
  expect(() => pivot.setValueFields([{ columnId: 'region' }])).toThrow(
    GridConfigError,
  );
  expect(() => pivot.setPivotFields(['id'])).toThrow(GridConfigError);
  expect(() => pivot.setRowFields(['nope'])).toThrow('unknown column');
  expect(() => make(rows, { pivot: { rowFields: ['id'] } })).toThrow(
    GridConfigError,
  );
  expect(pivot.getRowFields()).toEqual(['region']);
});

it('handles empty zones, empty data and the edit hook', () => {
  const beforeToggle = vi.fn();
  const grand = make(rows, { pivot: {}, beforeToggle });
  grand.pivot.setPivotEnabled(true);
  expect(beforeToggle).toHaveBeenCalledOnce();
  expect(grand.pivot.getPivotRows()).toMatchObject([
    { label: 'Grand total', count: 5000 },
  ]);
  const none = make(rows, { pivot: { emptyZones: 'empty' } });
  none.pivot.setPivotEnabled(true);
  expect(none.pivot.getPivotRows()).toEqual([]);
  const empty = make([], { pivot: { enabled: true } });
  expect(empty.pivot.getPivotRows()).toEqual([]);
});
