import { expect, it } from 'vitest';
import { GridConfigError } from './create-grid.js';
import { createQuerySchema } from './query-schema.js';
import { validateQuery, validationIssueCodes } from './query-validation.js';

const good = {
  v: 1,
  sort: [{ columnId: 'a', direction: 'asc', nulls: 'last' }],
  filter: { columnId: 'a', text: 'x' },
  page: { mode: 'offset', offset: 10, limit: 5 },
};
const bad = {
  v: 2,
  sort: [{ columnId: 'a', direction: 'up' }],
  filter: { columnId: 'a', text: 5 },
  page: { mode: 'offset', offset: 3, limit: 2 },
};

it('accepts a valid AST', () => {
  expect(validateQuery(good)).toEqual({ ok: true, issues: [] });
  expect(validateQuery(JSON.stringify(good)).ok).toBe(true);
  expect(validateQuery({ v: 1 }).ok).toBe(true);
});

it('collects every issue with JSON Pointer paths', () => {
  const r = validateQuery(bad);
  expect(r.ok).toBe(false);
  expect(r.issues.map((i) => [i.code, i.path])).toEqual([
    ['VERSION_UNSUPPORTED', '/v'],
    ['SORT_DIRECTION_INVALID', '/sort/0/direction'],
    ['TYPE_INVALID', '/filter/text'],
    ['PAGE_INVALID', '/page/offset'],
  ]);
  expect(r.issues.every((i) => validationIssueCodes.includes(i.code))).toBe(
    true,
  );
  expect(validateQuery(bad)).toEqual(r);
});

it('stops at the first issue in fail-fast mode', () => {
  const r = validateQuery(bad, { validationMode: 'fail-fast' });
  expect(r.issues).toHaveLength(1);
  expect(r.issues[0]?.path).toBe('/v');
  expect(() => validateQuery(good, { validationMode: 'x' as never })).toThrow(
    GridConfigError,
  );
});

it('reports parse errors with line and column', () => {
  const r = validateQuery('{\n  "v": 1,\n  oops\n}');
  expect(r.issues[0]?.code).toBe('JSON_PARSE');
  expect(r.issues[0]?.line).toBeGreaterThanOrEqual(1);
  expect(r.issues[0]?.column).toBeGreaterThanOrEqual(1);
});

it('rejects unknown properties and escapes pointer keys', () => {
  const r = validateQuery({
    v: 1,
    'a/b~c': 1,
    sort: [{ columnId: 'a', direction: 'asc', z: 1 }],
  });
  expect(r.issues.map((i) => i.path)).toEqual(['/a~1b~0c', '/sort/0/z']);
  expect(r.issues.every((i) => i.code === 'UNKNOWN_PROPERTY')).toBe(true);
  expect(validateQuery(null).issues[0]?.code).toBe('NOT_OBJECT');
});

it('flags duplicate sort columns and checks the schema', () => {
  const dup = validateQuery({
    v: 1,
    sort: [
      { columnId: 'a', direction: 'asc' },
      { columnId: 'a', direction: 'desc' },
    ],
  });
  expect(dup.issues[0]).toMatchObject({
    code: 'DUPLICATE_SORT_COLUMN',
    path: '/sort/1/columnId',
  });
  const schema = createQuerySchema({ fields: { a: { sortable: true } } });
  const r = validateQuery(
    { v: 1, sort: [{ columnId: 'zz', direction: 'asc' }] },
    { schema },
  );
  expect(r.issues[0]).toMatchObject({
    code: 'FIELD_UNKNOWN',
    path: '/sort/0/columnId',
  });
});
