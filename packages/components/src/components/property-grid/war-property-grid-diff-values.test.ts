import { afterEach, expect, it } from 'vitest';
import { createGrid } from './property-grid-test-utils.js';

afterEach(() => {
  document.body.innerHTML = '';
});

it('counts every property that changed to the same value', async () => {
  const value = { a: 0, b: 0, c: false, d: false };
  const grid = await createGrid({ value, updateStrategy: 'mutate' });
  await grid.setValue('a', 1);
  await grid.setValue('b', 1);
  await grid.setValue('c', true);
  await grid.setValue('d', true);
  await grid.updateComplete;
  expect(grid.getDirtyPaths({ format: 'dot' })).toEqual(['a', 'b', 'c', 'd']);
  expect(grid.getDiff()).toHaveLength(4);
});
