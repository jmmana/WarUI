import { expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import {
  createCellValidation,
  type CellValidationChange,
  type ValidatorFn,
} from './cell-validation.js';

type Row = { id: number; qty: number | string | null };
const make = (validator: ValidatorFn<Row>, extra = {}) => {
  const api = createGrid<Row>({
    batching: 'sync',
    rows: [
      { id: 1, qty: 5 },
      { id: 2, qty: -1 },
    ],
    columns: [{ id: 'qty', field: 'qty' }],
    getRowId: (r) => r.id,
  });
  const events: CellValidationChange[] = [];
  const v = createCellValidation(api, {
    columns: [{ id: 'qty', validators: validator }],
    getRowId: (r) => r.id,
    onCellValidationChange: (e) => events.push(e),
    ...extra,
  });
  return { api, v, events };
};
const min: ValidatorFn<Row> = (value) =>
  typeof value === 'number' && value < 0
    ? { key: 'min', message: 'Must be 0 or more' }
    : null;

it('validates initial values and keeps the invalid value', () => {
  const { api, v, events } = make(min);
  expect(v.getCellErrors('2', 'qty')[0]?.key).toBe('min');
  expect(v.getCellErrors('1', 'qty')).toEqual([]);
  const r = v.commit('1', 'qty', -3);
  expect(r.committed).toBe(true);
  expect(api.getRowNode('1')?.data.qty).toBe(-3);
  expect(events.at(-1)).toMatchObject({
    rowId: '1',
    field: 'qty',
    value: -3,
  });
  expect(events.at(-1)?.errors[0]?.key).toBe('min');
  expect(v.getCellAria('1', 'qty')).toMatchObject({ invalid: true });
});

it('runs the validator once per commit and clears on null', () => {
  const fn = vi.fn(min);
  const { v } = make(fn);
  fn.mockClear();
  v.commit('2', 'qty', 4);
  expect(fn).toHaveBeenCalledTimes(1);
  expect(v.getCellErrors('2', 'qty')).toEqual([]);
});

it('reverts an invalid commit when configured', () => {
  const { api, v } = make(min, { revertOnInvalid: true });
  const r = v.commit('1', 'qty', -3);
  expect(r.committed).toBe(false);
  expect(api.getRowNode('1')?.data.qty).toBe(5);
});

it('turns a throwing validator into validatorException', () => {
  const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const { v } = make(() => {
    throw new Error('boom');
  });
  expect(v.getCellErrors('1', 'qty')[0]).toEqual({
    key: 'validatorException',
    message: 'boom',
  });
  expect(spy).toHaveBeenCalled();
  spy.mockRestore();
});

it('clears errors when disabled and re-validates when enabled', () => {
  const { v } = make(min);
  v.setEnabled(false);
  expect(v.getInvalidCount()).toBe(0);
  v.setEnabled(true);
  expect(v.getInvalidCount()).toBe(1);
});

it('rejects unknown columns and rows', () => {
  const { api, v } = make(min);
  expect(() =>
    createCellValidation(api, {
      columns: [{ id: 'x' }],
      getRowId: (r) => r.id,
    }),
  ).toThrow(GridConfigError);
  expect(() => v.commit('9', 'qty', 1)).toThrow(GridConfigError);
});
