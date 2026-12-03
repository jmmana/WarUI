import { expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import { createPagination } from './pagination.js';

type Row = { id: number };
const make = (n: number) =>
  createGrid<Row>({
    batching: 'sync',
    rows: Array.from({ length: n }, (_, id) => ({ id })),
    columns: [{ id: 'id', field: 'id' }],
    getRowId: (r) => r.id,
  });

it('renders exactly one page and labels the range', () => {
  const api = make(500);
  const p = createPagination(api, { pagination: true });
  expect(api.getVisibleRows()).toHaveLength(25);
  expect(p.getPager()).toMatchObject({
    rangeLabel: 'Rows 1–25 of 500',
    pageLabel: 'Page 1 of 20',
    canFirst: false,
    canPrevious: false,
    canNext: true,
    canLast: true,
  });
});

it('shows the remaining rows on the last page and disables forward buttons', () => {
  const api = make(510);
  const p = createPagination(api, { pagination: true });
  p.last();
  expect(api.getVisibleRows()).toHaveLength(10);
  expect(p.getPager()).toMatchObject({
    rangeLabel: 'Rows 501–510 of 510',
    canNext: false,
    canLast: false,
    canFirst: true,
  });
  p.previous();
  expect(p.getPageIndex()).toBe(19);
  p.setPageIndex(99);
  expect(p.getPageIndex()).toBe(20);
});

it('renders everything when disabled and toggles at runtime', () => {
  const api = make(100);
  const p = createPagination(api);
  expect(api.getVisibleRows()).toHaveLength(100);
  p.setPagination(true);
  expect(api.getVisibleRows()).toHaveLength(25);
  p.setPagination(false);
  expect(api.getVisibleRows()).toHaveLength(100);
});

it('handles empty data and a page size larger than the data', () => {
  const empty = createPagination(make(0), { pagination: true });
  expect(empty.getPager()).toMatchObject({
    pageLabel: 'Page 0 of 0',
    canFirst: false,
    canPrevious: false,
    canNext: false,
    canLast: false,
  });
  const api = make(10);
  const p = createPagination(api, { pagination: true, paginationPageSize: 50 });
  expect(p.getPageCount()).toBe(1);
  expect(api.getVisibleRows()).toHaveLength(10);
});

it('clamps the page when the dataset shrinks and fires onPageChange', () => {
  const api = make(100);
  const onPageChange = vi.fn();
  const p = createPagination(api, {
    pagination: true,
    pageIndex: 3,
    onPageChange,
  });
  expect(p.getPageIndex()).toBe(3);
  api.setRows(Array.from({ length: 30 }, (_, id) => ({ id })));
  expect(p.getPageIndex()).toBe(1);
  expect(api.getVisibleRows()).toHaveLength(5);
  expect(onPageChange).toHaveBeenLastCalledWith({
    pageIndex: 1,
    pageSize: 25,
    pageCount: 2,
  });
});

it('validates options', () => {
  const api = make(1);
  expect(() => createPagination(api, { paginationPageSize: 0 })).toThrow(
    GridConfigError,
  );
  expect(() => createPagination(api, { pageIndex: -1 })).toThrow(
    GridConfigError,
  );
  expect(() =>
    createPagination(api, { paginationPosition: 'left' as never }),
  ).toThrow(GridConfigError);
});
