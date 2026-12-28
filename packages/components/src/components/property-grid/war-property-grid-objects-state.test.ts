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

  it('counts a path when any object differs from its own copy', async () => {
    // The first object already holds the value: only the second is written.
    const shapes = [
      { opacity: 0.5, stroke: 'a' },
      { opacity: 0.2, stroke: 'a' },
    ];
    const grid = await open(shapes);
    const reported: string[][] = [];
    grid.addEventListener('war-dirty-paths-change', (event) =>
      reported.push((event as CustomEvent<{ paths: string[] }>).detail.paths),
    );
    await grid.setValue('opacity', 0.5);
    await grid.updateComplete;
    const change = {
      path: 'opacity',
      op: 'replace',
      previousValue: 0.2,
      value: 0.5,
    };
    expect(grid.getDirtyPaths({ format: 'dot' })).toEqual(['opacity']);
    expect(grid.getDirtyPaths({ perObject: true, format: 'dot' })).toEqual([
      [],
      ['opacity'],
    ]);
    expect(reported).toEqual([['opacity']]);
    expect(grid.getChanges({ format: 'list' })).toEqual([change]);
    expect(grid.getChanges()).toEqual({ opacity: 0.5 });
    const patch = [{ op: 'replace', path: '/opacity', value: 0.5 }];
    expect(grid.getChanges({ format: 'jsonPatch' })).toEqual(patch);
    expect(grid.getDiff('jsonPatch')).toEqual(patch);
    expect(grid.getDiff('mergePatch')).toEqual({ opacity: 0.5 });
    expect(grid.getDiff()).toEqual([['opacity']]);
    const [entry] = grid.getChangeSummary()!;
    expect(entry).toMatchObject({ previousText: 'Mixed values', text: '0.5' });
    grid.acceptChanges();
    expect(grid.getDirtyPaths()).toEqual([]);
    expect(grid.isDirty).toBe(false);
  });

  it('gives what is away from the default in any object', async () => {
    const shapes = [{ opacity: 1 }, { opacity: 0.4 }];
    const grid = await open(shapes);
    expect(grid.getNonDefaultValues()).toEqual({ opacity: 0.4 });
    expect(grid.getChanges({ against: 'default', format: 'list' })).toEqual([
      { path: 'opacity', op: 'replace', previousValue: 1, value: 0.4 },
    ]);
  });

  it('keeps each list and each key with the object that changed it', async () => {
    const shapes = [
      { tags: ['a'], meta: { x: 1, y: 1 } },
      { tags: ['b'], meta: { x: 1, y: 1 } },
    ];
    const grid = await createGrid({
      objects: shapes,
      updateStrategy: 'mutate',
    });
    await grid.updateComplete;
    shapes[0]!.tags = ['a', 'c'];
    shapes[1]!.tags = ['d'];
    shapes[1]!.meta.y = 2;
    grid.refresh();
    await grid.updateComplete;
    expect(grid.getChanges()).toEqual({ tags: ['a', 'c'], meta: { y: 2 } });
    expect(grid.getDirtyPaths({ perObject: true, format: 'dot' })).toEqual([
      ['tags.1'],
      ['meta.y', 'tags.0'],
    ]);
    expect(grid.getDirtyPaths({ format: 'dot' })).toEqual([
      'meta.y',
      'tags.0',
      'tags.1',
    ]);
  });

  it('never takes a prototype from a key of the data', async () => {
    const text = '{"a":1,"__proto__":{"p":1},"constructor":1}';
    const shapes = [JSON.parse(text) as object, JSON.parse(text) as object];
    const grid = await createGrid({
      objects: shapes,
      updateStrategy: 'mutate',
    });
    await grid.updateComplete;
    Reflect.deleteProperty(shapes[1]!, '__proto__');
    Reflect.deleteProperty(shapes[1]!, 'constructor');
    grid.refresh();
    await grid.updateComplete;
    for (const found of [grid.getDiff('mergePatch'), grid.getChanges()]) {
      expect(Object.getPrototypeOf(found)).toBe(Object.prototype);
      expect(Object.keys(found as object)).toEqual([]);
    }
    expect(({} as { p?: number }).p).toBeUndefined();
  });
});
