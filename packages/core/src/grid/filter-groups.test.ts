import { expect, it } from 'vitest';
import { GridConfigError } from './create-grid.js';
import type { FilterFieldSpec } from './filter-nodes.js';
import {
  and,
  evaluateFilterNode,
  normalizeFilter,
  not,
  or,
  validateFilterNode,
  type FilterNode,
} from './filter-groups.js';

const fields: Record<string, FilterFieldSpec> = {
  a: { type: 'number' },
  b: { type: 'number' },
};
const leaf = (field: string, op: 'eq' | 'lt' | 'gt', value: number) =>
  ({ field, op, value }) as const;

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function gen(r: () => number, depth: number): FilterNode {
  if (depth === 0 || r() < 0.3)
    return leaf(
      r() < 0.5 ? 'a' : 'b',
      (['eq', 'lt', 'gt'] as const)[Math.floor(r() * 3)] ?? 'eq',
      Math.floor(r() * 5),
    );
  const kind = r();
  if (kind < 0.25) return not(gen(r, depth - 1));
  const count = 1 + Math.floor(r() * 3);
  const children = Array.from({ length: count }, () => gen(r, depth - 1));
  return kind < 0.6 ? and(...children) : or(...children);
}

function reference(node: FilterNode, row: Record<string, number>): boolean {
  if ('field' in node) {
    const v = row[node.field] as number;
    const x = node.value as number;
    return node.op === 'eq' ? v === x : node.op === 'lt' ? v < x : v > x;
  }
  if (node.type === 'not') return !reference(node.child, row);
  const results = node.children.map((c) => reference(c, row));
  return node.type === 'and'
    ? results.reduce((p, c) => p && c, true)
    : results.reduce((p, c) => p || c, false);
}

function wellFormed(node: FilterNode): boolean {
  if ('field' in node) return true;
  if (node.type === 'not') return wellFormed(node.child);
  return node.children.length >= 2 && node.children.every(wellFormed);
}

it('matches a reference evaluator over 1,000 randomized trees', () => {
  const r = rng(182);
  const rows: Record<string, number>[] = [];
  for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) rows.push({ a, b });
  for (let i = 0; i < 1000; i++) {
    const tree = gen(r, 4);
    const checked = validateFilterNode(tree, fields);
    expect(checked.valid).toBe(true);
    for (const collapse of [false, true]) {
      const normalized = normalizeFilter(checked.node as FilterNode, {
        collapseDoubleNegation: collapse,
      });
      expect(normalized).toBeDefined();
      expect(wellFormed(normalized as FilterNode)).toBe(true);
      for (const row of rows)
        expect(
          evaluateFilterNode(normalized as FilterNode, (f) => row[f], fields),
        ).toBe(reference(tree, row));
    }
  }
});

it('collapses single-child groups and drops empty ones', () => {
  const x = leaf('a', 'eq', 1);
  expect(normalizeFilter(and(or(x)))).toEqual(x);
  expect(normalizeFilter(and())).toBeUndefined();
  expect(normalizeFilter(and(or(), x, and()))).toEqual(x);
  expect(normalizeFilter(not(and()))).toBeUndefined();
  const y = leaf('b', 'lt', 2);
  expect(normalizeFilter(or(x, y))).toEqual(or(x, y));
});

it('keeps double negation unless canonicalized', () => {
  const x = leaf('a', 'eq', 1);
  expect(normalizeFilter(not(not(x)))).toEqual(not(not(x)));
  expect(
    normalizeFilter(not(not(x)), { collapseDoubleNegation: true }),
  ).toEqual(x);
  expect(
    normalizeFilter(not(not(not(x))), { collapseDoubleNegation: true }),
  ).toEqual(not(x));
});

it('requires exactly one child for not and reports paths', () => {
  expect(validateFilterNode({ type: 'not' }, fields).valid).toBe(false);
  const many = validateFilterNode(
    { type: 'not', child: leaf('a', 'eq', 1), children: [] },
    fields,
  );
  expect(many.valid).toBe(false);
  const bad = validateFilterNode(
    { type: 'and', children: [leaf('a', 'eq', 1), { field: 'zz', op: 'eq' }] },
    fields,
  );
  expect(bad.errors[0]?.path).toBe('filter.children[1].field');
  expect(validateFilterNode({ type: 'xor', children: [] }, fields).valid).toBe(
    false,
  );
  expect(validateFilterNode({ type: 'and', children: 'x' }, fields).valid).toBe(
    false,
  );
});

it('accepts an empty root and enforces maxFilterDepth', () => {
  const empty = validateFilterNode(and(), fields);
  expect(empty.valid).toBe(true);
  expect(normalizeFilter(empty.node as FilterNode)).toBeUndefined();
  const x = leaf('a', 'eq', 1);
  const deep = not(not(not(x)));
  expect(validateFilterNode(deep, fields, { maxFilterDepth: 3 }).valid).toBe(
    true,
  );
  const tooDeep = validateFilterNode(deep, fields, { maxFilterDepth: 2 });
  expect(tooDeep.valid).toBe(false);
  expect(tooDeep.errors[0]?.message).toContain('maxFilterDepth 2');
  expect(() => validateFilterNode(x, fields, { maxFilterDepth: 0 })).toThrow(
    GridConfigError,
  );
});
