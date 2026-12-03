import { expect, test } from 'vitest';
import {
  count,
  effective,
  limitsFor,
  parseList,
  refusal,
  sameList,
  serialize,
} from './group-selection.js';

test('BUTTO-A02-F07 serialize covers strings, numbers, objects and empty values', () => {
  expect(serialize('a')).toBe('a');
  expect(serialize(3)).toBe('3');
  expect(serialize({ id: 1 })).toBe('{"id":1}');
  expect(serialize(null)).toBe('');
  const loop: Record<string, unknown> = {};
  loop.self = loop;
  expect(serialize(loop)).toBe('');
});

test('BUTTO-A02-F05 limitsFor handles equal limits, zero and invalid input', () => {
  expect(limitsFor('multiple', 2, 2, false)).toEqual({ min: 2, max: 2 });
  expect(limitsFor('multiple', 0, 0, false)).toEqual({ min: 0, max: 0 });
  expect(limitsFor('multiple', 5, 2, false)).toEqual({ min: 2, max: 2 });
  expect(limitsFor('multiple', 'x', -3, true)).toEqual({ min: 1, max: 0 });
  expect(limitsFor('single', 4, 9, false)).toEqual({ min: 0, max: 1 });
  expect(limitsFor('action', 4, 9, true)).toEqual({ min: 0, max: 0 });
  expect(count(2.7, 0)).toBe(2);
  expect(count(Infinity, 7)).toBe(7);
});

test('BUTTO-A02-F11 effective ignores unknown values and duplicates and keeps button order', () => {
  expect(effective(['c', 'a', 'zzz', 'a'], ['a', 'b', 'c'], 0)).toEqual([
    'a',
    'c',
  ]);
  expect(effective(['a', 'b', 'c'], ['a', 'a', 'b', 'c'], 2)).toEqual([
    'a',
    'b',
  ]);
  expect(effective([], ['a'], 0)).toEqual([]);
});

test('BUTTO-A02-F05 refusal reports min and max', () => {
  const limits = { min: 1, max: 2 };
  expect(refusal(['a', 'b'], true, limits, 'multiple')).toBe('max');
  expect(refusal(['a'], true, limits, 'multiple')).toBeUndefined();
  expect(refusal(['a'], false, limits, 'multiple')).toBe('min');
  expect(refusal(['a', 'b'], false, limits, 'multiple')).toBeUndefined();
  expect(refusal(['a'], true, { min: 0, max: 1 }, 'single')).toBeUndefined();
});

test('BUTTO-A02-F02 list helpers', () => {
  expect(parseList(null)).toBeUndefined();
  expect(parseList(' a, ,b ')).toEqual(['a', 'b']);
  expect(sameList([1, NaN], [1, NaN])).toBe(true);
  expect(sameList([1], [1, 2])).toBe(false);
});
