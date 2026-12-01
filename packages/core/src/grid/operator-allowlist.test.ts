import { expect, it } from 'vitest';
import { GridConfigError } from './create-grid.js';
import { and, not } from './filter-groups.js';
import type { FilterFieldSpec } from './filter-nodes.js';
import { createOperatorPolicy } from './operator-allowlist.js';

const fields: Record<string, FilterFieldSpec> = {
  subject: { type: 'string' },
  notes: { type: 'string' },
  priority: { type: 'enum', options: ['low', 'high'] },
};

it('uses the full catalog without restrictions', () => {
  const p = createOperatorPolicy({ fields });
  expect(p.getAllowedOperators('subject')).toContain('contains');
  expect(p.getAllowedOperators('nope')).toEqual([]);
});

it('lets field overrides take precedence over type defaults', () => {
  const p = createOperatorPolicy({
    fields,
    typeOperatorDefaults: { string: ['eq', 'contains'] },
    fieldOperators: { notes: ['startsWith', 'eq'] },
  });
  expect(p.getAllowedOperators('subject')).toEqual(['eq', 'contains']);
  expect(p.getAllowedOperators('notes')).toEqual(['eq', 'startsWith']);
  expect(p.isOperatorAllowed('notes', 'contains')).toBe(false);
});

it('rejects unknown operators and widening beyond the catalog', () => {
  expect(() =>
    createOperatorPolicy({
      fields,
      fieldOperators: { notes: ['like' as never] },
    }),
  ).toThrow(GridConfigError);
  expect(() =>
    createOperatorPolicy({
      fields,
      fieldOperators: { priority: ['contains'] },
    }),
  ).toThrow('cannot be added');
  expect(() =>
    createOperatorPolicy({ fields, fieldOperators: { ghost: ['eq'] } }),
  ).toThrow('unknown field');
  expect(() =>
    createOperatorPolicy({
      fields,
      typeOperatorDefaults: { number: ['eq'] } as never,
    }),
  ).not.toThrow();
});

it('treats an empty set as non-filterable', () => {
  const p = createOperatorPolicy({ fields, fieldOperators: { notes: [] } });
  expect(p.isFilterable('notes')).toBe(false);
  expect(p.isFilterable('subject')).toBe(true);
});

it('validates trees with exact paths and checks inside not', () => {
  const p = createOperatorPolicy({
    fields,
    fieldOperators: { notes: ['startsWith', 'eq'] },
  });
  expect(
    p.validateOperators({ field: 'notes', op: 'contains', value: 'x' }).errors,
  ).toEqual([
    {
      code: 'OPERATOR_NOT_ALLOWED',
      path: 'filter.op',
      message: 'operator "contains" is not allowed for field "notes"',
    },
  ]);
  const tree = and(
    { field: 'subject', op: 'eq', value: 'a' },
    not({ field: 'notes', op: 'contains', value: 'x' }),
  );
  expect(p.validateOperators(tree).errors[0]?.path).toBe(
    'filter.children[1].child.op',
  );
  expect(
    p.validateOperators({ field: 'priority', op: 'in', value: ['low'] }).valid,
  ).toBe(true);
  expect(p.validateOperators(5).errors[0]?.code).toBe('FILTER_INVALID');
});

it('shares one rule between menus and validation', () => {
  const p = createOperatorPolicy({
    fields,
    typeOperatorDefaults: { string: ['eq', 'startsWith'] },
  });
  for (const field of Object.keys(fields))
    for (const op of [
      'eq',
      'neq',
      'in',
      'contains',
      'startsWith',
      'isNull',
    ] as const) {
      const ok = p.validateOperators({ field, op }).valid;
      expect(ok).toBe(p.getAllowedOperators(field).includes(op));
    }
});
