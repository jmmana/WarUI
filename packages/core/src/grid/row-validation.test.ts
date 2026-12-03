import { expect, it, vi } from 'vitest';
import { createCellValidation } from './cell-validation.js';
import { createGrid, GridConfigError } from './create-grid.js';
import { createRowValidation, type RowValidatorFn } from './row-validation.js';

type Row = { id: number; start: string; end: string; phone: string };
const dates: RowValidatorFn<Row> = (r) =>
  r.end < r.start
    ? { key: 'dates', message: 'End after start', fields: ['start', 'end'] }
    : null;
const make = (hidden = false, v: RowValidatorFn<Row>[] = [dates]) => {
  const api = createGrid<Row>({
    batching: 'sync',
    rows: [
      { id: 1, start: '2024-02-01', end: '2024-01-01', phone: '' },
      { id: 2, start: '2024-01-01', end: '2024-02-01', phone: '' },
    ],
    columns: [
      { id: 'start', field: 'start', header: 'Start' },
      { id: 'end', field: 'end', header: 'End', hidden },
      { id: 'phone', field: 'phone' },
    ],
    getRowId: (r) => r.id,
  });
  const cells = createCellValidation(api, {
    columns: [{ id: 'start' }],
    getRowId: (r) => r.id,
  });
  const onRowValidationChange = vi.fn();
  const rows = createRowValidation(api, cells, {
    rowValidators: v,
    getRowId: (r) => r.id,
    onRowValidationChange,
  });
  return { cells, rows, onRowValidationChange };
};

it('marks every listed cell and re-runs on a field change', () => {
  const { cells, rows, onRowValidationChange } = make();
  expect(rows.getRowErrors('1')[0]?.key).toBe('dates');
  expect(rows.getCellRowErrors('1', 'start')).toHaveLength(1);
  expect(rows.getCellRowErrors('1', 'end')).toHaveLength(1);
  expect(rows.getCellRowErrors('1', 'phone')).toHaveLength(0);
  expect(rows.getInvalidRowCount()).toBe(1);
  cells.commit('1', 'start', '2023-01-01');
  expect(rows.getRowErrors('1')).toHaveLength(0);
  expect(onRowValidationChange).toHaveBeenCalledTimes(2);
});

it('marks only the row without fields and describes affected headers', () => {
  const { rows } = make(false, [() => ({ key: 'x', message: 'Bad row' })]);
  expect(rows.getCellRowErrors('1', 'start')).toEqual([]);
  expect(rows.getRowAria('1')).toMatchObject({
    invalid: true,
    description: 'Bad row',
  });
  const d = make();
  expect(d.rows.getRowAria('1').description).toBe(
    'End after start. Affected: Start, End',
  );
  expect(d.rows.getRowAria('2').describedBy).toBeUndefined();
});

it('shows hidden column errors on the row only', () => {
  const { rows } = make(true);
  expect(rows.getCellRowErrors('1', 'end')).toEqual([]);
  expect(rows.getCellRowErrors('1', 'start')).toHaveLength(1);
  expect(rows.getRowAria('1').invalid).toBe(true);
});

it('swaps validators at runtime and validates options', () => {
  const { rows } = make();
  rows.setRowValidators([]);
  expect(rows.getInvalidRowCount()).toBe(0);
  expect(() => rows.setRowValidators([5 as never])).toThrow(GridConfigError);
});
