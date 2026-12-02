import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { createPagination } from './pagination.js';

type Row = { id: number };
const make = (extra = {}) => {
  const api = createGrid<Row>({
    batching: 'sync',
    rows: Array.from({ length: 100 }, (_, id) => ({ id })),
    columns: [{ id: 'id', field: 'id' }],
    getRowId: (r) => r.id,
  });
  const onPaginationStateChange = vi.fn();
  const p = createPagination(api, {
    pagination: true,
    paginationPageSize: 10,
    onPaginationStateChange,
    ...extra,
  });
  return { api, p, onPaginationStateChange };
};

it('returns a frozen zero-based state', () => {
  const { p } = make();
  const s = p.getState();
  expect(s).toEqual({
    enabled: true,
    pageIndex: 0,
    pageSize: 10,
    totalRows: 100,
    totalPages: 10,
  });
  expect(Object.isFrozen(s)).toBe(true);
});

it('clamps goToPage and reports previous, next and source', () => {
  const { p, onPaginationStateChange } = make();
  p.goToPage(99);
  expect(p.getState().pageIndex).toBe(9);
  p.goToPage(-5, 'ui');
  expect(p.getState().pageIndex).toBe(0);
  expect(onPaginationStateChange).toHaveBeenCalledTimes(2);
  const e = onPaginationStateChange.mock.calls[1]?.[0] as {
    previous: { pageIndex: number };
    next: { pageIndex: number };
    source: string;
  };
  expect(e.previous.pageIndex).toBe(9);
  expect(e.next.pageIndex).toBe(0);
  expect(e.source).toBe('ui');
});

it('emits nothing when the state is unchanged', () => {
  const { p, onPaginationStateChange } = make();
  p.goToPage(0);
  p.setPageSize(10);
  p.previous();
  expect(onPaginationStateChange).not.toHaveBeenCalled();
});

it('handles setPageSize and goToPage in one tick and disabled pagination', () => {
  const { p, onPaginationStateChange } = make();
  p.setPageSize(20);
  p.goToPage(3);
  expect(p.getState()).toMatchObject({ pageSize: 20, pageIndex: 3 });
  expect(onPaginationStateChange).toHaveBeenCalledTimes(2);
  p.setPagination(false);
  p.goToPage(1);
  expect(p.getState().enabled).toBe(false);
  expect(() => p.goToPage(Number.NaN)).toThrow();
});
