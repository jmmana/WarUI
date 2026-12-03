import { expect, it } from 'vitest';
import {
  coerceFilterValue,
  evaluateFilterLeaf,
  filterOperators,
  validateFilterLeaf,
  type FilterFieldSpec,
} from './filter-nodes.js';

const fields: Record<string, FilterFieldSpec> = {
  name: { type: 'string' },
  price: { type: 'number' },
  released: { type: 'date' },
  kind: { type: 'enum', options: ['a', 'b'] },
  stock: { type: 'boolean' },
};

it('coerces values to native literals', () => {
  const leaf = validateFilterLeaf(
    { field: 'price', op: 'gt', value: '19.99' },
    fields,
  );
  expect(leaf.leaf).toEqual({ field: 'price', op: 'gt', value: 19.99 });
  expect(
    coerceFilterValue(fields.released as FilterFieldSpec, '2023-01-01'),
  ).toBe('2023-01-01');
  expect(
    coerceFilterValue(fields.released as FilterFieldSpec, '2023-02-30'),
  ).toBeUndefined();
  expect(
    coerceFilterValue(
      fields.released as FilterFieldSpec,
      new Date('2023-01-05T10:00:00Z'),
    ),
  ).toBe('2023-01-05');
  expect(coerceFilterValue(fields.stock as FilterFieldSpec, 'true')).toBe(true);
  expect(
    coerceFilterValue(fields.kind as FilterFieldSpec, 'z'),
  ).toBeUndefined();
  expect(
    coerceFilterValue(fields.price as FilterFieldSpec, ''),
  ).toBeUndefined();
});

it('requires an ordered pair for between and accepts equal bounds', () => {
  const ok = validateFilterLeaf(
    { field: 'price', op: 'between', value: [1, 5] },
    fields,
  );
  expect(ok.leaf?.value).toEqual([1, 5]);
  expect(
    validateFilterLeaf({ field: 'price', op: 'between', value: [3, 3] }, fields)
      .valid,
  ).toBe(true);
  const bad = validateFilterLeaf(
    { field: 'price', op: 'between', value: [5, 1] },
    fields,
  );
  expect(bad.valid).toBe(false);
  expect(bad.errors[0]?.message).toContain('lower bound');
  expect(
    validateFilterLeaf({ field: 'price', op: 'between', value: [1] }, fields)
      .valid,
  ).toBe(false);
  expect(
    validateFilterLeaf(
      { field: 'released', op: 'between', value: ['2024-01-01', '2023-01-01'] },
      fields,
    ).valid,
  ).toBe(false);
});

it('requires a non-empty type-correct list for in and de-duplicates it', () => {
  expect(
    validateFilterLeaf({ field: 'kind', op: 'in', value: [] }, fields).valid,
  ).toBe(false);
  expect(
    validateFilterLeaf({ field: 'kind', op: 'in', value: ['a', 'x'] }, fields)
      .errors[0]?.path,
  ).toBe('filter.value[1]');
  expect(
    validateFilterLeaf({ field: 'price', op: 'in', value: [1, '1', 2] }, fields)
      .leaf?.value,
  ).toEqual([1, 2]);
});

it('limits operators by type and rejects invalid shapes', () => {
  expect(filterOperators.number).not.toContain('contains');
  expect(filterOperators.string).toContain('startsWith');
  expect(
    validateFilterLeaf({ field: 'price', op: 'contains', value: '1' }, fields)
      .valid,
  ).toBe(false);
  expect(
    validateFilterLeaf({ field: 'nope', op: 'eq', value: 1 }, fields).valid,
  ).toBe(false);
  expect(validateFilterLeaf(null, fields).valid).toBe(false);
  expect(
    validateFilterLeaf({ field: 'price', op: 'isNull' }, fields).leaf,
  ).toEqual({ field: 'price', op: 'isNull' });
  expect(
    validateFilterLeaf({ field: 'price', op: 'isNull', value: 1 }, fields)
      .valid,
  ).toBe(false);
  expect(
    validateFilterLeaf({ field: 'name', op: 'eq', value: null }, fields).valid,
  ).toBe(false);
});

it('keeps the empty string distinct from null', () => {
  const empty = validateFilterLeaf(
    { field: 'name', op: 'eq', value: '' },
    fields,
  ).leaf;
  expect(empty).toBeDefined();
  if (!empty) return;
  expect(evaluateFilterLeaf(empty, '', 'string')).toBe(true);
  expect(evaluateFilterLeaf(empty, null, 'string')).toBe(false);
  expect(
    evaluateFilterLeaf({ field: 'name', op: 'isNull' }, null, 'string'),
  ).toBe(true);
  expect(
    evaluateFilterLeaf({ field: 'name', op: 'isNull' }, '', 'string'),
  ).toBe(false);
});

it('evaluates operators', () => {
  const run = (
    leaf: object,
    actual: unknown,
    type: 'number' | 'date' | 'string',
  ) => {
    const field =
      type === 'number' ? 'price' : type === 'date' ? 'released' : 'name';
    const result = validateFilterLeaf({ field, ...leaf }, fields);
    return result.leaf
      ? evaluateFilterLeaf(result.leaf, actual, type)
      : undefined;
  };
  expect(run({ op: 'gt', value: 19.99 }, 24.99, 'number')).toBe(true);
  expect(run({ op: 'lte', value: 5 }, 5, 'number')).toBe(true);
  expect(run({ op: 'between', value: [1, 5] }, 6, 'number')).toBe(false);
  expect(run({ op: 'in', value: [1, 2] }, 2, 'number')).toBe(true);
  expect(run({ op: 'gte', value: '2023-01-01' }, '2023-01-01', 'date')).toBe(
    true,
  );
  expect(run({ op: 'lt', value: '2023-01-01' }, '2022-12-31', 'date')).toBe(
    true,
  );
  expect(run({ op: 'contains', value: 'PEN' }, 'Pencil', 'string')).toBe(true);
  expect(run({ op: 'startsWith', value: 'cil' }, 'Pencil', 'string')).toBe(
    false,
  );
  expect(run({ op: 'neq', value: 'x' }, 'y', 'string')).toBe(true);
});
