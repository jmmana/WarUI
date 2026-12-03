import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { createValueGetters } from './value-getters.js';

type Row = { id: number; qty: number; price: number; discount: number };
type Ctx = { tax: number };
const rows: Row[] = [
  { id: 1, qty: 2, price: 10, discount: 1 },
  { id: 2, qty: 1, price: 5, discount: 0 },
  { id: 3, qty: 3, price: 4, discount: 2 },
];

function setup(data: Row[] = rows) {
  const vg = createValueGetters<Row, Ctx>({
    context: { tax: 0 },
    development: false,
    columns: [
      {
        id: 'subtotal',
        valueGetter: ({ data }) => data.qty * data.price - data.discount,
      },
      {
        id: 'total',
        valueGetter: ({ getValue, context }) =>
          (getValue('subtotal') as number) * (1 + context.tax / 100),
      },
    ],
  });
  const api = createGrid<Row>({
    batching: 'sync',
    rows: data,
    columns: [{ id: 'qty', field: 'qty' }, ...vg.columnDefs()],
    getRowId: (r) => r.id,
  });
  vg.attach(api);
  return { vg, api };
}

it('is lazy and sorts, filters and exports on computed values', () => {
  const { vg, api } = setup();
  expect(vg.getInvocationCount()).toBe(0);
  api.setSort([{ columnId: 'total', direction: 'asc' }]);
  expect(api.getVisibleRows().map((r) => r.id)).toEqual([2, 3, 1]);
  expect(vg.getCellState(rows[0] as Row, 'total').text).toBe('19');
  api.setPipeline({ filterText: { columnId: 'total', text: '19' } });
  expect(api.getVisibleRows().map((r) => r.id)).toEqual([1]);
  api.setPipeline({});
  expect(vg.exportRows(['total'])).toEqual([
    { total: 5 },
    { total: 10 },
    { total: 19 },
  ]);
});

it('recomputes after a context change and refreshCells', () => {
  const { vg, api } = setup();
  api.setSort([{ columnId: 'total', direction: 'desc' }]);
  expect(api.getVisibleRows()[0]?.id).toBe(1);
  vg.setContext({ tax: 100 });
  vg.refreshCells();
  expect(api.getCellValue(rows[1] as Row, 'total')).toBe(10);
  expect(api.getVisibleRows()[0]?.id).toBe(1);
});

it('isolates a throwing getter', () => {
  const onError = vi.fn();
  const vg = createValueGetters<Row>({
    development: false,
    onError,
    columns: [
      {
        id: 'bad',
        valueGetter: () => {
          throw new Error('boom');
        },
      },
    ],
  });
  const state = vg.getCellState(rows[0] as Row, 'bad');
  expect(state).toMatchObject({
    invalid: true,
    text: '#ERROR',
    description: 'boom',
  });
  expect(onError).toHaveBeenCalledOnce();
  const api = createGrid<Row>({ rows, columns: vg.columnDefs() });
  expect(api.getRowCount()).toBe(3);
});

it('warns for a promise and reports circular references', () => {
  const warn = vi.fn();
  const onError = vi.fn();
  const vg = createValueGetters<Row>({
    development: true,
    onWarning: warn,
    onError,
    columns: [
      { id: 'p', valueGetter: () => Promise.resolve(1) },
      { id: 'a', valueGetter: ({ getValue }) => getValue('b') },
      { id: 'b', valueGetter: ({ getValue }) => getValue('a') },
    ],
  });
  const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  expect(vg.getCellState(rows[0] as Row, 'p').invalid).toBe(true);
  expect(warn).toHaveBeenCalledOnce();
  vg.getValue(rows[0] as Row, 'a');
  expect(onError).toHaveBeenCalled();
  expect(
    String((onError.mock.calls[0]?.[0] as { error: Error }).error),
  ).toContain('a -> b -> a');
  spy.mockRestore();
});
