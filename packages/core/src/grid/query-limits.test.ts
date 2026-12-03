import { expect, it } from 'vitest';
import { GridConfigError } from './create-grid.js';
import { checkQueryLimits, defaultQueryLimits } from './query-limits.js';

const leaf = (value: unknown = 'x') => ({ field: 'a', op: 'eq', value });

it('documents conservative defaults and accepts a small tree', () => {
  expect(defaultQueryLimits).toEqual({
    maxDepth: 8,
    maxNodes: 100,
    maxInListSize: 100,
    maxStringLength: 1000,
    maxGroupKeys: 5,
  });
  const r = checkQueryLimits({ type: 'and', children: [leaf(), leaf()] });
  expect(r.ok).toBe(true);
  expect(r.stats).toEqual({ depth: 2, nodes: 3 });
  expect(checkQueryLimits(undefined).ok).toBe(true);
});

it('stops early on a very deep not chain without overflowing the stack', () => {
  let node: unknown = leaf();
  for (let i = 0; i < 10000; i++) node = { type: 'not', child: node };
  const r = checkQueryLimits(node);
  expect(r.ok).toBe(false);
  expect(r.issues[0]).toMatchObject({
    code: 'LIMIT_EXCEEDED',
    limit: 'maxDepth',
    actual: 9,
    max: 8,
  });
  expect(r.stats.depth).toBe(9);
});

it('rejects a 10,000 branch OR tree before visiting it', () => {
  const tree = {
    type: 'or',
    children: Array.from({ length: 10000 }, () => leaf()),
  };
  const r = checkQueryLimits(tree);
  expect(r.issues[0]).toMatchObject({ limit: 'maxNodes', actual: 10001 });
  expect(r.stats.nodes).toBe(1);
  expect(checkQueryLimits(tree, { limits: { maxNodes: 10001 } }).ok).toBe(true);
  expect(checkQueryLimits(tree, { limits: { maxNodes: 10000 } }).ok).toBe(
    false,
  );
});

it('checks list size first and then string length', () => {
  const long = 'x'.repeat(50);
  const both = leaf(Array.from({ length: 20 }, () => long));
  const r = checkQueryLimits(both, {
    limits: { maxInListSize: 10, maxStringLength: 10 },
  });
  expect(r.issues[0]).toMatchObject({ limit: 'maxInListSize', actual: 20 });
  const s = checkQueryLimits(both, { limits: { maxStringLength: 10 } });
  expect(s.issues[0]).toMatchObject({
    limit: 'maxStringLength',
    actual: 50,
    path: 'filter.value[0]',
  });
  expect(
    checkQueryLimits(leaf(long), { limits: { maxStringLength: 49 } }).ok,
  ).toBe(false);
});

it('limits group keys and supports limits of 0', () => {
  const keys = ['a', 'b', 'c'];
  expect(checkQueryLimits(undefined, { groupKeys: keys }).ok).toBe(true);
  expect(
    checkQueryLimits(undefined, {
      groupKeys: keys,
      limits: { maxGroupKeys: 2 },
    }).issues[0],
  ).toMatchObject({ limit: 'maxGroupKeys', actual: 3, max: 2 });
  expect(
    checkQueryLimits(undefined, {
      groupKeys: keys,
      limits: { maxGroupKeys: 0 },
    }).ok,
  ).toBe(false);
  expect(
    checkQueryLimits(leaf(), { limits: { maxNodes: 0 } }).issues[0],
  ).toMatchObject({ limit: 'maxNodes', actual: 1 });
  expect(
    checkQueryLimits(leaf(), { limits: { maxDepth: 0 } }).issues[0],
  ).toMatchObject({ limit: 'maxDepth', actual: 1 });
});

it('rejects invalid limit values', () => {
  expect(() => checkQueryLimits(leaf(), { limits: { maxNodes: -1 } })).toThrow(
    GridConfigError,
  );
  expect(() => checkQueryLimits(leaf(), { limits: { maxDepth: 1.5 } })).toThrow(
    'limits.maxDepth',
  );
});
