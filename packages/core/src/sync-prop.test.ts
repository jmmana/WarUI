import { expect, test } from 'vitest';
import { syncListProp, syncProp } from './sync-prop.js';

test('a cleared prop gets the default back, and only when the wrapper set it', () => {
  const node: { label?: string } = { label: 'own' };
  syncProp(node, 'label', undefined);
  syncProp(node, 'label', 'a');
  syncProp(node, 'label', undefined);
  expect(node.label).toBe('own');
  node.label = 'typed';
  syncProp(node, 'label', undefined);
  expect(node.label).toBe('typed');
});

test('a value the wrapper wrote is never remembered as the default', () => {
  // Not upgraded yet: the property does not exist on the first write.
  const node: { label?: string } = {};
  syncProp(node, 'label', 'first');
  syncProp(node, 'label', 'second');
  syncProp(node, 'label', undefined);
  expect(node.label).toBe('second');
  syncProp(node, 'label', 'third');
  syncProp(node, 'label', undefined);
  expect(node.label).toBe('third');
});

test('a list the element appended to is not overwritten by the same array', () => {
  const node: { items?: string[] } = { items: [] };
  const items = ['a'];
  syncListProp(node, 'items', items);
  node.items = [...node.items!, 'added'];
  syncListProp(node, 'items', items);
  expect(node.items).toEqual(['a', 'added']);
  items.push('b');
  syncListProp(node, 'items', items);
  expect(node.items).toBe(items);
  const next = ['c'];
  syncListProp(node, 'items', next);
  expect(node.items).toBe(next);
  syncListProp(node, 'items', undefined);
  expect(node.items).toEqual([]);
  syncListProp(node, 'items', next);
  expect(node.items).toBe(next);
});
