import { expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import { createValueSetters } from './value-setters.js';

type Row = {
  id: number;
  firstName: string;
  lastName: string;
  salary: number | string;
  meta?: { note?: string };
};
const make = (frozen = false) => {
  const data: Row[] = [{ id: 1, firstName: 'Ada', lastName: 'L', salary: 1 }];
  if (frozen) data.forEach((r) => Object.freeze(r));
  return createGrid<Row>({
    batching: 'sync',
    rows: data,
    development: false,
    columns: [
      { id: 'full', valueGetter: (r) => `${r.firstName} ${r.lastName}` },
      { id: 'salary', field: 'salary' },
      { id: 'note', field: 'meta.note' },
    ],
    getRowId: (r) => r.id,
  });
};

it('runs the parser before the setter and fires the event', () => {
  const api = make();
  const order: string[] = [];
  const onCellValueChanged = vi.fn();
  const vs = createValueSetters(api, {
    onCellValueChanged,
    columns: [
      {
        id: 'salary',
        field: 'salary',
        valueParser: ({ newValue }) => {
          order.push('parse');
          return Number(String(newValue).replace(/,/g, ''));
        },
        valueSetter: ({ data, newValue }) => {
          order.push('set');
          data.salary = newValue as number;
          return true;
        },
      },
    ],
  });
  expect(vs.setDataValue('1', 'salary', '1,200').changed).toBe(true);
  expect(order).toEqual(['parse', 'set']);
  expect(onCellValueChanged).toHaveBeenCalledWith(
    expect.objectContaining({
      rowId: '1',
      colId: 'salary',
      oldValue: 1,
      newValue: 1200,
    }),
  );
  expect(api.getRowNode('1')?.data.salary).toBe(1200);
});

it('does not fire when the setter returns false or the parser yields NaN', () => {
  const api = make();
  const onCellValueChanged = vi.fn();
  const onEditRejected = vi.fn();
  const vs = createValueSetters(api, {
    onCellValueChanged,
    onEditRejected,
    columns: [
      { id: 'salary', field: 'salary', valueParser: (p) => Number(p.newValue) },
      { id: 'full', valueSetter: () => false },
    ],
  });
  expect(vs.setDataValue('1', 'salary', 'abc').reason).toBe('invalid');
  expect(vs.setDataValue('1', 'full', 'x y').reason).toBe('rejected');
  expect(onCellValueChanged).not.toHaveBeenCalled();
  expect(onEditRejected).toHaveBeenCalledTimes(2);
});

it('writes nested paths by default and fails gracefully on frozen rows', () => {
  const api = make();
  const vs = createValueSetters(api, {
    columns: [{ id: 'note', field: 'meta.note' }],
  });
  expect(vs.setDataValue('1', 'note', 'hi').changed).toBe(true);
  expect(api.getRowNode('1')?.data.meta?.note).toBe('hi');
  expect(vs.setDataValue('1', 'note', 'hi').reason).toBe('unchanged');
  const frozen = make(true);
  const warn = vi.fn();
  const fs = createValueSetters(frozen, {
    development: true,
    onWarning: warn,
    columns: [{ id: 'salary', field: 'salary' }],
  });
  expect(fs.setDataValue('1', 'salary', 5).changed).toBe(false);
  expect(warn).toHaveBeenCalledOnce();
});

it('splits a derived value and validates ids', () => {
  const api = make();
  const vs = createValueSetters(api, {
    columns: [
      {
        id: 'full',
        valueSetter: ({ data, newValue }) => {
          const [a, ...rest] = String(newValue).split(' ');
          data.firstName = a ?? '';
          data.lastName = rest.join(' ');
          return true;
        },
      },
    ],
  });
  vs.setDataValue('1', 'full', 'Grace Hopper');
  expect(api.getCellValue(api.getRowNode('1')!.data, 'full')).toBe(
    'Grace Hopper',
  );
  expect(() => vs.setDataValue('9', 'full', 'x')).toThrow(GridConfigError);
  expect(() => vs.setDataValue('1', 'zzz', 'x')).toThrow(GridConfigError);
});
