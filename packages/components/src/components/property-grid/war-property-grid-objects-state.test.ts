import { afterEach, describe, expect, it } from 'vitest';
import { createGrid, getRow } from './property-grid-test-utils.js';
import type { WarPropertyGrid } from './war-property-grid.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const open = async (shapes: object[]) => {
  const grid = await createGrid({
    objects: shapes,
    descriptors: { opacity: { defaultValue: 1 }, stroke: {} },
    updateStrategy: 'mutate',
    dirtyIndicator: 'dot',
  });
  await grid.updateComplete;
  return grid;
};

const makeShapes = () => [
  { opacity: 0.5, stroke: 'a' },
  { opacity: 0.8, stroke: 'a' },
  { opacity: 1, stroke: 'a' },
];

const getText = (grid: WarPropertyGrid, key: string) =>
  getRow(grid, key).querySelector('[part="value"]')!;

describe('war-property-grid: several objects', () => {
  it('tells a partial state from a full one', async () => {
    const grid = await open(makeShapes());
    expect(grid.isNonDefault('opacity')).toBe(true);
    expect(grid.isNonDefault('opacity', { mode: 'all' })).toBe(false);
    const cell = getText(grid, 'opacity');
    expect(cell.getAttribute('aria-description')).toContain(
      'modified on 2 of 3 objects',
    );
    expect(getRow(grid, 'opacity').querySelector('.partial')).not.toBeNull();
  });

  it('resets every object in one step and clears the marks', async () => {
    const shapes = makeShapes();
    const grid = await open(shapes);
    await grid.resetToDefault('opacity');
    await grid.updateComplete;
    expect(shapes.map((one) => one.opacity)).toEqual([1, 1, 1]);
    expect(grid.isNonDefault('opacity')).toBe(false);
    await grid.undo();
    expect(shapes.map((one) => one.opacity)).toEqual([0.5, 0.8, 1]);
  });

  it('lists the dirty paths of each object', async () => {
    const grid = await open(makeShapes());
    await grid.resetToDefault('opacity');
    await grid.updateComplete;
    expect(grid.getDirtyPaths({ perObject: true, format: 'dot' })).toEqual([
      ['opacity'],
      ['opacity'],
      [],
    ]);
  });

  it('works out the state again for another selection', async () => {
    const grid = await open(makeShapes());
    grid.objects = [{ opacity: 1, stroke: 'a' }, { stroke: 'b' }];
    await grid.updateComplete;
    expect(grid.isNonDefault('opacity')).toBe(false);
  });
});
