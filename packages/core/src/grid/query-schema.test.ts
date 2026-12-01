import { expect, it } from 'vitest';
import { GridConfigError } from './create-grid.js';
import {
  assertQueryAst,
  createQuerySchema,
  QueryValidationError,
  validateQueryAst,
} from './query-schema.js';

const schema = createQuerySchema({
  fields: {
    name: { sortable: true, filterable: true, groupable: true },
    salary: { sortable: true },
    'a.b': { filterable: true },
  },
});
const codes = (ast: unknown) =>
  validateQueryAst(ast, schema).errors.map((e) => `${e.code}@${e.path}`);

it('accepts a permitted AST', () => {
  expect(
    validateQueryAst(
      {
        sort: [{ columnId: 'salary' }],
        filter: { columnId: 'name', text: 'x' },
        group: 'name',
      },
      schema,
    ).valid,
  ).toBe(true);
});

it('fails closed on unknown fields without echoing them', () => {
  const result = validateQueryAst({ filter: { columnId: 'ssn' } }, schema);
  expect(codes({ filter: { columnId: 'ssn' } })).toEqual([
    'FIELD_UNKNOWN@ast.filter.columnId',
  ]);
  expect(JSON.stringify(result)).not.toContain('ssn');
  expect(() => assertQueryAst({ group: 'ssn' }, schema)).toThrow(
    QueryValidationError,
  );
});

it('enforces each flag independently', () => {
  expect(codes({ filter: { columnId: 'salary' } })).toEqual([
    'FIELD_NOT_FILTERABLE@ast.filter.columnId',
  ]);
  expect(codes({ group: 'salary' })).toEqual(['FIELD_NOT_GROUPABLE@ast.group']);
  expect(codes({ sort: [{ columnId: 'name' }, { columnId: 'a.b' }] })).toEqual([
    'FIELD_NOT_SORTABLE@ast.sort[1].columnId',
  ]);
});

it('compares names exactly, including lookalikes and dots', () => {
  expect(codes({ sort: [{ columnId: 'Salary' }] })).toEqual([
    'FIELD_UNKNOWN@ast.sort[0].columnId',
  ]);
  expect(codes({ sort: [{ columnId: 'sa\u0430ary' }] })).toHaveLength(1);
  expect(codes({ filter: { columnId: 'a.b' } })).toEqual([]);
  expect(codes({ filter: { columnId: 'a' } })).toHaveLength(1);
  expect(codes({ group: '__proto__' })).toEqual(['FIELD_UNKNOWN@ast.group']);
});

it('folds case only when the schema opts in', () => {
  const folded = createQuerySchema({
    fields: { Name: { sortable: true } },
    ignoreCase: true,
  });
  expect(validateQueryAst({ sort: [{ columnId: 'NAME' }] }, folded).valid).toBe(
    true,
  );
  expect(() =>
    createQuerySchema({ fields: { a: {}, A: {} }, ignoreCase: true }),
  ).toThrow(GridConfigError);
});

it('rejects malformed input and ignores later definition changes', () => {
  expect(codes(null)).toEqual(['AST_INVALID@ast']);
  expect(codes({ sort: [{ columnId: 5 }] })).toEqual([
    'AST_INVALID@ast.sort[0].columnId',
  ]);
  const fields: Record<string, { filterable: boolean }> = {
    x: { filterable: true },
  };
  const s = createQuerySchema({ fields });
  fields.y = { filterable: true };
  expect(s.getField('y')).toBeUndefined();
  expect(s.getFieldNames()).toEqual(['x']);
});
