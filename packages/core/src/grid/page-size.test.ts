import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { createPagination, type PaginationOptions } from './pagination.js';

type Row = { id: number };
const make = (n = 300, extra: PaginationOptions = {}) => {
  const api = createGrid<Row>({
    batching: 'sync',
    rows: Array.from({ length: n }, (_, id) => ({ id })),
    columns: [{ id: 'id', field: 'id' }],
    getRowId: (r) => r.id,
  });
  return {
    api,
    p: createPagination(api, { pagination: true, onWarning: () => {}, ...extra }),
  };
};

it('lists exactly the configured options in order', () => {
  const { p } = make(300, { paginationPageSizeOptions: [50, 25, 10] });
  expect(p.getPageSizeOptions()).toEqual([50, 25, 10]);
  expect(p.getPager().pageSizeLabel).toBe('Rows per page');
});

it('inserts a missing initial size and sorts the list', () => {
  const { p } = make(300, {
    paginationPageSizeOptions: [10, 50, 100],
    paginationPageSize: 25,
  });
  expect(p.getPageSizeOptions()).toEqual([10, 25, 50, 100]);
});

it('fires onPageSizeChange once with old and new values', () => {
  const onPageSizeChange = vi.fn();
  const { p } = make(300, { onPageSizeChange });
  p.setPageSize(50);
  p.setPageSize(50);
  expect(onPageSizeChange).toHaveBeenCalledTimes(1);
  expect(onPageSizeChange).toHaveBeenCalledWith({
    previousSize: 25,
    pageSize: 50,
    pageIndex: 0,
  });
  expect(p.getPageSizeAnnouncement()).toBe('Rows per page set to 50');
});

it('keeps the first visible row in view when preserving the anchor', () => {
  const { api, p } = make(300, { pageIndex: 2 });
  p.setPageSize(10);
  expect(api.getVisibleRows()[0]?.id).toBe(50);
  expect(p.getPageIndex()).toBe(5);
  p.setPageSize(100);
  expect(api.getVisibleRows().map((r) => r.id)).toContain(50);
});

it('returns to page 1 when anchor preservation is off', () => {
  const { p } = make(300, { pageIndex: 2, preserveAnchorRow: false });
  p.setPageSize(10);
  expect(p.getPageIndex()).toBe(0);
});

it('hides the selector for a single option or when turned off', () => {
  const { p } = make(300, {
    paginationPageSizeOptions: [25],
    paginationPageSize: 25,
  });
  expect(p.isPageSizeSelectorVisible()).toBe(false);
  const other = make(300);
  expect(other.p.isPageSizeSelectorVisible()).toBe(true);
  other.p.setPageSizeSelector(false);
  expect(other.p.getPager().pageSizeSelectorVisible).toBe(false);
});

it('rejects invalid options with a warning', () => {
  const warn = vi.fn();
  const { p } = make(300, {
    paginationPageSizeOptions: [10, 0, -5, 2.5, 50],
    onWarning: warn,
  });
  expect(warn).toHaveBeenCalledTimes(3);
  expect(p.getPageSizeOptions()).toEqual([10, 25, 50]);
});
