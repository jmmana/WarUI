import { expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import { createRowDetail, type RowDetailOptions } from './row-detail.js';

type Row = { id: number; status: string };
const rows: Row[] = [
  { id: 1, status: 'open' },
  { id: 2, status: 'open' },
  { id: 3, status: 'cancelled' },
];
const make = (extra: RowDetailOptions<Row> = {}) => {
  const api = createGrid<Row>({
    batching: 'sync',
    rows,
    columns: [{ id: 'id', field: 'id' }],
    getRowId: (r) => r.id,
  });
  return {
    api,
    d: createRowDetail(api, {
      detailRowTemplate: (r) => `<b>${r.status}</b>`,
      rowLabel: (_r, id) => `Order ${id}`,
      ...extra,
    }),
  };
};

it('expands, collapses and fires onDetailToggle', () => {
  const onDetailToggle = vi.fn();
  const { d } = make({ onDetailToggle });
  expect(d.expandDetail('1')).toBe(true);
  expect(d.expandDetail('1')).toBe(false);
  expect(d.isDetailExpanded('1')).toBe(true);
  const el = d.getDetailElement('1');
  expect(el?.textContent).toBe('<b>open</b>');
  expect(el?.children).toHaveLength(0);
  expect(el?.getAttribute('role')).toBe('region');
  expect(el?.getAttribute('aria-label')).toBe('Order 1 details');
  expect(d.getToggleAria('1')).toMatchObject({
    expanded: true,
    controls: el?.id,
    label: 'Collapse Order 1',
  });
  d.collapseDetail('1');
  expect(d.getDetailElement('1')).toBeUndefined();
  expect(onDetailToggle.mock.calls.map((c) => c[0] as unknown)).toEqual([
    { rowId: '1', expanded: true },
    { rowId: '1', expanded: false },
  ]);
  expect(() => d.expandDetail('99')).toThrow(GridConfigError);
});

it('passes row and api to the renderer and honours keepDetailAlive', () => {
  const destroy = vi.fn();
  const seen: unknown[] = [];
  const renderer = vi.fn(
    (p: { row: Row; api: unknown; container: HTMLElement }) => {
      seen.push(p.row, p.api);
      return { destroy };
    },
  );
  const { api, d } = make({ detailRowRenderer: renderer });
  d.expandDetail('1');
  d.getDetailElement('1');
  expect(seen).toEqual([rows[0], api]);
  d.collapseDetail('1');
  expect(destroy).toHaveBeenCalledOnce();
  const kept = make({ detailRowRenderer: renderer, keepDetailAlive: true });
  kept.d.expandDetail('1');
  const first = kept.d.getDetailElement('1');
  kept.d.collapseDetail('1');
  kept.d.expandDetail('1');
  expect(kept.d.getDetailElement('1')).toBe(first);
  expect(kept.d.getRenderCount()).toBe(1);
});

it('allows one open detail in accordion mode', () => {
  const { d } = make({ singleDetailExpanded: true });
  d.expandDetail('1');
  d.expandDetail('2');
  expect(d.getExpandedDetailIds()).toEqual(['2']);
});

it('respects isRowDetailExpandable', () => {
  const { d } = make({
    isRowDetailExpandable: (r) => r.status !== 'cancelled',
  });
  expect(d.isDetailExpandable('3')).toBe(false);
  expect(d.expandDetail('3')).toBe(false);
});

it('toggles on row click but ignores interactive and detail clicks', () => {
  const { d } = make({ expandDetailOnRowClick: true });
  const row = document.createElement('div');
  const cell = document.createElement('span');
  const button = document.createElement('button');
  row.append(cell, button);
  expect(d.handleRowClick('1', button, row)).toBe(false);
  expect(d.handleRowClick('1', cell, row)).toBe(true);
  const region = d.getDetailElement('1') as HTMLElement;
  row.append(region);
  expect(d.handleRowClick('1', region, row)).toBe(false);
  expect(d.isDetailExpanded('1')).toBe(true);
  const off = make();
  expect(off.d.handleRowClick('1', cell, row)).toBe(false);
});

it('closes the detail when its row is removed', () => {
  const onDetailToggle = vi.fn();
  const { api, d } = make({ onDetailToggle });
  d.expandDetail('2');
  d.getDetailElement('2');
  api.setRows([rows[0] as Row]);
  expect(d.isDetailExpanded('2')).toBe(false);
  expect(onDetailToggle).toHaveBeenLastCalledWith({
    rowId: '2',
    expanded: false,
  });
});

it('validates options', () => {
  expect(() => make({ detailRowRenderer: 5 as never })).toThrow(
    GridConfigError,
  );
});
