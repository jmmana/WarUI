import { expect, it, vi } from 'vitest';
import {
  createLocalGrid,
  formatCellText,
  normalizeRowData,
} from './local-data.js';

type Row = { sku: string; price?: number; 'unit name'?: string; tags?: object };
const defs = [{ field: 'sku' }, { field: 'price', headerName: 'Price' }];

it('renders one row per element in array order', () => {
  const rows: Row[] = [{ sku: 'b' }, { sku: 'a' }, { sku: 'c' }];
  const api = createLocalGrid({ rowData: rows, columnDefs: defs });
  expect(api.grid.getVisibleRows()).toEqual(rows);
  expect(api.getDisplayedRowCount()).toBe(rows.length);
  expect(api.getHeaderName('price')).toBe('Price');
  expect(api.getHeaderName('sku')).toBe('sku');
});

it('treats null and undefined rowData as empty', () => {
  expect(
    createLocalGrid({ rowData: null, columnDefs: defs }).getDisplayedRowCount(),
  ).toBe(0);
  expect(createLocalGrid({ columnDefs: defs }).getDisplayedRowCount()).toBe(0);
});

it('skips null elements with a dev-mode warning only', () => {
  const warn = vi.fn();
  const rows = normalizeRowData<Row>([{ sku: 'a' }, null, undefined], warn);
  expect(rows).toHaveLength(1);
  expect(warn).toHaveBeenCalledTimes(2);
  const onWarning = vi.fn();
  createLocalGrid<Row>({
    rowData: [null, { sku: 'a' }],
    columnDefs: defs,
    onWarning,
    development: false,
  });
  expect(onWarning).not.toHaveBeenCalled();
  createLocalGrid<Row>({
    rowData: [null, { sku: 'a' }],
    columnDefs: defs,
    onWarning,
    development: true,
  });
  expect(onWarning).toHaveBeenCalledWith('rowData[0]: skipped a null element');
});

it('formats values safely and renders missing keys as empty', () => {
  expect(formatCellText(12)).toBe('12');
  expect(formatCellText(false)).toBe('false');
  expect(formatCellText(undefined)).toBe('');
  expect(formatCellText(null)).toBe('');
  expect(formatCellText({ a: 1 })).toBe('{"a":1}');
  const cycle: Record<string, unknown> = {};
  cycle.self = cycle;
  expect(formatCellText(cycle)).toBe('[object]');
  const row: Row = { sku: 'x' };
  const api = createLocalGrid({ rowData: [row], columnDefs: defs });
  expect(api.getCellText(row, 'price')).toBe('');
});

it('supports field names with spaces and unicode, and rebinding', () => {
  const row = { 'unit name': 'kg', 价格: 3 };
  const ready = vi.fn();
  const api = createLocalGrid({
    rowData: [row],
    columnDefs: [{ field: 'unit name' }, { field: '价格' }],
    onGridReady: ready,
  });
  expect(ready).toHaveBeenCalledOnce();
  expect(api.getCellText(row, 'unit name')).toBe('kg');
  expect(api.getCellText(row, '价格')).toBe('3');
  api.setRowData([row, row]);
  expect(api.getDisplayedRowCount()).toBe(2);
});

it('rejects a non-array rowData', () => {
  expect(() => normalizeRowData({} as unknown as readonly object[])).toThrow(
    'rowData: expected an array',
  );
});
