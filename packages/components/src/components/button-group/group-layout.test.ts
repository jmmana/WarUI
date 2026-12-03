import { expect, test } from 'vitest';
import {
  overflowIndices,
  positionsFor,
  priorityOf,
  releaseInherited,
  syncInherited,
} from './group-layout.js';

test('BUTTO-A01-F01 positions: one button is only, many are first/middle/last', () => {
  expect(positionsFor(0)).toEqual([]);
  expect(positionsFor(1)).toEqual(['only']);
  expect(positionsFor(2)).toEqual(['first', 'last']);
  expect(positionsFor(4)).toEqual(['first', 'middle', 'middle', 'last']);
  expect(positionsFor(Number.NaN)).toEqual([]);
  expect(positionsFor(-3)).toEqual([]);
});

test('BUTTO-A01-F07 overflow keeps everything that fits', () => {
  const items = [30, 30, 30].map((width) => ({ width, priority: 0 }));
  expect([...overflowIndices(items, 90, 20)]).toEqual([]);
  expect([...overflowIndices(items, 100, 20, 5)]).toEqual([]);
});

test('BUTTO-A01-F07 overflow hides the last buttons first and reserves room for the trigger', () => {
  const items = [30, 30, 30, 30].map((width) => ({ width, priority: 0 }));
  // 120 > 100: hide index 3 -> 90 + 20 trigger = 110 > 100 -> hide index 2 -> 60 + 20 = 80
  expect([...overflowIndices(items, 100, 20)].sort()).toEqual([2, 3]);
});

test('BUTTO-A01-F07 overflow respects priority, gaps and the reserve', () => {
  const items = [
    { width: 30, priority: 5 },
    { width: 30, priority: 0 },
    { width: 30, priority: 9 },
  ];
  expect([...overflowIndices(items, 80, 10)]).toEqual([1]);
  expect([...overflowIndices(items, 80, 10, 4)]).toEqual([1]);
  expect([...overflowIndices(items, 80, 10, 0, 20)].sort()).toEqual([0, 1]);
});

test('BUTTO-A01-F07 overflow never hides the only visible button and ignores bad numbers', () => {
  const single = [{ width: 500, priority: 0 }];
  expect(overflowIndices(single, 10, 20).size).toBe(0);
  const two = [
    { width: 500, priority: 0 },
    { width: 500, priority: 0 },
  ];
  expect([...overflowIndices(two, 10, 20)]).toEqual([1]);
  expect(overflowIndices(two, Number.NaN, 20).size).toBe(0);
  expect(overflowIndices(two, 0, 20).size).toBe(0);
  const odd = [
    { width: Number.NaN, priority: Number.NaN },
    { width: -5, priority: 0 },
  ];
  expect(overflowIndices(odd, 10, 20).size).toBe(0);
});

test('BUTTO-A01-F07 priority is read from data-priority and invalid values are 0', () => {
  const el = document.createElement('div');
  expect(priorityOf(el)).toBe(0);
  el.setAttribute('data-priority', '3');
  expect(priorityOf(el)).toBe(3);
  el.setAttribute('data-priority', 'x');
  expect(priorityOf(el)).toBe(0);
});

test('BUTTO-A01-F05 inheritance applies, updates, removes and never overwrites own values', () => {
  const applied = new WeakMap<Element, Map<string, string>>();
  const own = document.createElement('div');
  own.setAttribute('size', 'lg');
  const plain = document.createElement('div');
  syncInherited(own, { size: 'sm', tone: 'danger' }, applied);
  syncInherited(plain, { size: 'sm', tone: 'danger' }, applied);
  expect(own.getAttribute('size')).toBe('lg');
  expect(own.getAttribute('tone')).toBe('danger');
  expect(plain.getAttribute('size')).toBe('sm');
  syncInherited(plain, { size: 'md', tone: undefined }, applied);
  expect(plain.getAttribute('size')).toBe('md');
  expect(plain.hasAttribute('tone')).toBe(false);
  plain.setAttribute('size', 'lg');
  syncInherited(plain, { size: 'sm' }, applied);
  expect(plain.getAttribute('size')).toBe('lg');
  releaseInherited(own, applied);
  expect(own.getAttribute('size')).toBe('lg');
  expect(own.hasAttribute('tone')).toBe(false);
});

test('BUTTO-A01-F05 a reflected default (size md) counts as unset but another value is an override', () => {
  const applied = new WeakMap<Element, Map<string, string>>();
  const child = document.createElement('div');
  child.setAttribute('size', 'md');
  syncInherited(child, { size: 'lg' }, applied, { size: 'md' });
  expect(child.getAttribute('size')).toBe('lg');
  const own = document.createElement('div');
  own.setAttribute('size', 'sm');
  syncInherited(own, { size: 'lg' }, applied, { size: 'md' });
  expect(own.getAttribute('size')).toBe('sm');
});
