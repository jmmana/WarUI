import { expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import { createPivotRows, type PivotRowsOptions } from './pivot-rows.js';

type Row = {
  id: number;
  region: string | null;
  country: string;
  revenue: number;
};
const rows: Row[] = [
  { id: 1, region: 'EU', country: 'ES', revenue: 10 },
  { id: 2, region: 'EU', country: 'FR', revenue: 20 },
  { id: 3, region: 'EU', country: 'ES', revenue: 5 },
  { id: 4, region: 'AS', country: 'JP', revenue: 7 },
  { id: 5, region: null, country: 'XX', revenue: 1 },
];
const columns: PivotRowsOptions['columns'] = [
  { id: 'region', enableRowGroup: true },
  { id: 'country', enableRowGroup: true },
  { id: 'revenue', enableValue: true },
  { id: 'id' },
];
const make = (extra: PivotRowsOptions = {}) => {
  const api = createGrid<Row>({
    batching: 'sync',
    rows,
    getRowId: (r) => r.id,
    columns: [
      { id: 'id', field: 'id' },
      { id: 'region', field: 'region' },
      { id: 'country', field: 'country' },
      { id: 'revenue', field: 'revenue' },
    ],
  });
  return createPivotRows(api, {
    columns,
    pivot: {
      rows: ['region', 'country'],
      valueFields: [{ columnId: 'revenue' }],
    },
    ...extra,
  });
};

it('orders levels, aggregates descendants and applies default depth', () => {
  const p = make();
  const nodes = p.getPivotRowNodes();
  expect(nodes.map((n) => n.label)).toEqual([
    'EU',
    'ES',
    'FR',
    'AS',
    'JP',
    '(blank)',
    'XX',
  ]);
  expect(nodes[0]?.values.revenue).toBe(35);
  expect(nodes[1]?.values.revenue).toBe(15);
  expect(nodes[0]).toMatchObject({ level: 1, setSize: 3, posInSet: 1 });
  expect(nodes[1]).toMatchObject({ level: 2, parentKey: nodes[0]?.key });
});

it('collapses and expands all, and reapplies depth on field change', () => {
  const p = make({
    pivot: { rows: ['region', 'country'], defaultExpandedDepth: 0 },
  });
  expect(p.getPivotRowNodes()).toHaveLength(3);
  p.expandAllPivotRows();
  expect(p.getPivotRowNodes()).toHaveLength(7);
  p.collapseAllPivotRows();
  expect(p.getPivotRowNodes()).toHaveLength(3);
  p.setDefaultExpandedDepth(1);
  p.expandAllPivotRows();
  p.setPivotRows(['country', 'region']);
  expect(p.getPivotRowNodes()[0]?.level).toBe(1);
  expect(p.getPivotRowNodes().length).toBeGreaterThan(4);
});

it('reports old and new fields once per change and rejects duplicates', () => {
  const onPivotRowsChange = vi.fn();
  const onWarning = vi.fn();
  const p = make({ onPivotRowsChange, onWarning });
  p.setPivotRows(['region', 'country']);
  expect(onPivotRowsChange).not.toHaveBeenCalled();
  expect(p.addPivotRow('region')).toBe(false);
  expect(onWarning).toHaveBeenCalledOnce();
  expect(p.removePivotRow('country')).toBe(true);
  expect(onPivotRowsChange).toHaveBeenCalledWith({
    previous: ['region', 'country'],
    rows: ['region'],
  });
  expect(() => p.setPivotRows(['region', 'region'])).toThrow(GridConfigError);
  expect(() => p.setPivotRows(['revenue'])).toThrow(GridConfigError);
});

it('supports both display styles', () => {
  const p = make();
  expect(p.getPivotRowColumns()).toHaveLength(2);
  p.setRowGroupDisplay('multipleColumns');
  expect(p.getPivotRowColumns().map((c) => c.header)).toEqual([
    'region',
    'country',
    'revenue (sum)',
  ]);
  expect(() => p.setRowGroupDisplay('x' as never)).toThrow(GridConfigError);
});

it('handles treegrid keys', () => {
  const p = make({
    pivot: { rows: ['region', 'country'], defaultExpandedDepth: 0 },
  });
  const top = p.getPivotRowNodes()[0]?.key as string;
  expect(p.handleKey('ArrowRight', top).focusKey).toBe(top);
  expect(p.getPivotRowNodes()).toHaveLength(5);
  const child = p.handleKey('ArrowRight', top).focusKey as string;
  expect(child).not.toBe(top);
  expect(p.handleKey('ArrowLeft', child).focusKey).toBe(top);
  p.handleKey('ArrowLeft', top);
  expect(p.getPivotRowNodes()).toHaveLength(3);
  p.handleKey('Enter', top);
  expect(p.getPivotRowNodes()).toHaveLength(5);
  expect(p.handleKey('x', top).handled).toBe(false);
});

it('supports a custom blank label', () => {
  const p = make({ pivot: { rows: ['region'], blankLabel: 'n/a' } });
  expect(p.getPivotRowNodes().map((n) => n.label)).toContain('n/a');
});
