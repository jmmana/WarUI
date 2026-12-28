import { afterEach, describe, expect, it } from 'vitest';
import { createGrid } from './property-grid-test-utils.js';
import type { WarPropertyGrid } from './war-property-grid.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const create = () => ({
  size: 1,
  'a/b~c': 'x',
  box: { w: 1, h: 2 },
  tags: ['a', 'b'],
  when: new Date(0),
});

const open = async (props: Partial<WarPropertyGrid> = {}) => {
  const value: ReturnType<typeof create> & Record<string, unknown> = create();
  const grid = await createGrid({
    value,
    descriptors: {
      size: { defaultValue: 1 },
      box: { defaultValue: { w: 1, h: 2 } },
      tags: { defaultValue: ['a', 'b'] },
    },
    updateStrategy: 'mutate',
    ...props,
  });
  await grid.updateComplete;
  return { grid, value };
};

const edit = async (grid: WarPropertyGrid) => {
  await grid.setValue('size', 3);
  await grid.setValue(['a/b~c'], 'y');
  await grid.setValue('box.w', 9);
  await grid.setValue(['tags', '1'], 'c');
};

describe('war-property-grid: changes and patches', () => {
  it('PROP-A15-F17 gives the changes in three shapes', async () => {
    const { grid } = await open();
    await edit(grid);
    expect(grid.getChanges()).toEqual({
      size: 3,
      'a/b~c': 'y',
      box: { w: 9 },
      tags: ['a', 'c'],
    });
    expect(grid.getChanges({ format: 'jsonPatch' })).toContainEqual({
      op: 'replace',
      path: '/a~1b~0c',
      value: 'y',
    });
    expect(grid.getChanges({ format: 'list' })).toContainEqual({
      path: 'box.w',
      op: 'replace',
      previousValue: 1,
      value: 9,
    });
  });

  it('PROP-A15-F17 leaves out what is at its default', async () => {
    const { grid } = await open();
    expect(grid.getNonDefaultValues()).toEqual({});
    await grid.setValue('box.w', 9);
    await grid.setValue('size', 3);
    await grid.setValue('size', 1);
    expect(grid.getNonDefaultValues()).toEqual({ box: { w: 9 } });
    expect(grid.getChanges({ against: 'default' })).toEqual({ box: { w: 9 } });
  });

  it.each(['object', 'jsonPatch'] as const)(
    'PROP-A15-F17 an export as %s imports to the same state',
    async (format) => {
      const first = await open();
      await edit(first.grid);
      await first.grid.setValue('when', new Date(5));
      const patch: unknown = JSON.parse(
        JSON.stringify(first.grid.getChanges({ format })),
      );
      const second = await open();
      expect(await second.grid.applyPatch(patch)).toBe(true);
      expect(second.value).toEqual(first.value);
      expect(second.grid.isPathDirty('box.w')).toBe(true);
      await second.grid.undo();
      expect(second.value).toEqual(create());
    },
  );

  it.each([
    ['a missing path', { op: 'replace', path: '/nope', value: 1 }],
    ['a list place too far', { op: 'add', path: '/tags/9', value: 'z' }],
    ['an unknown operation', { op: 'swap', path: '/size' }],
    ['a failed test', { op: 'test', path: '/size', value: 7 }],
    ['a prototype key', { op: 'add', path: '/__proto__/x', value: 1 }],
  ])('PROP-A15-F17 refuses the whole patch for %s', async (_, bad) => {
    const { grid, value } = await open();
    const good = { op: 'replace', path: '/size', value: 4 };
    expect(await grid.applyPatch([good, bad])).toBe(false);
    expect(value).toEqual(create());
  });

  it('PROP-A15-F17 writes nothing over a read-only property', async () => {
    const { grid, value } = await open({
      descriptors: { size: { readOnly: true } },
    });
    expect(await grid.applyPatch({ size: 4, 'a/b~c': 'z' })).toBe(false);
    expect(value).toEqual(create());
  });

  it('PROP-A15-F17 a refusal of the app puts back the rest', async () => {
    const { grid, value } = await open({
      beforeChange: (change) => (change.next === 4 ? 'reject' : 'accept'),
    });
    const patch = { 'a/b~c': 'z', size: 4 };
    expect(await grid.applyPatch(patch)).toBe(false);
    expect(value).toEqual(create());
  });

  it('PROP-A15-F17 adds, removes and moves', async () => {
    const { grid, value } = await open();
    const done = await grid.applyPatch([
      { op: 'add', path: '/extra', value: 1 },
      { op: 'remove', path: '/box/h' },
      { op: 'move', from: '/tags/0', path: '/tags/-' },
    ]);
    expect(done).toBe(true);
    expect(value['extra']).toBe(1);
    expect(value.box).toEqual({ w: 1 });
    expect(value.tags).toEqual(['b', 'a']);
    await grid.undo();
    expect(value.box).toEqual({ w: 1, h: 2 });
    expect(value.tags).toEqual(['a', 'b']);
  });

  it.each(['mutate', undefined] as const)(
    'PROP-A15-F17 undo takes an added key away (%s)',
    async (updateStrategy) => {
      const { grid } = await open({ updateStrategy });
      const patch = [{ op: 'add', path: '/extra', value: 1 }];
      expect(await grid.applyPatch(patch)).toBe(true);
      await grid.undo();
      expect(Object.hasOwn(grid.value as object, 'extra')).toBe(false);
      expect(grid.isDirty).toBe(false);
      expect(grid.getChanges()).toEqual({});
      expect(grid.getChanges({ format: 'jsonPatch' })).toEqual([]);
      expect(grid.getChanges({ format: 'list' })).toEqual([]);
      await grid.redo();
      expect((grid.value as Record<string, unknown>)['extra']).toBe(1);
    },
  );

  it('PROP-A15-F17 a key only one bound object has', async () => {
    const objects: Record<string, number>[] = [{ a: 1, b: 2 }, { a: 1 }];
    const grid = await createGrid({ objects, updateStrategy: 'mutate' });
    expect(await grid.applyPatch([{ op: 'remove', path: '/b' }])).toBe(true);
    expect(objects).toEqual([{ a: 1 }, { a: 1 }]);
    await grid.undo();
    expect(objects[0]).toEqual({ a: 1, b: 2 });
    expect(Object.hasOwn(objects[1]!, 'b')).toBe(false);
  });

  it('PROP-A15-F17 a key that cannot be deleted', async () => {
    const value = Object.defineProperty({ a: 1 }, 'b', {
      value: 2,
      enumerable: true,
      writable: true,
    });
    const grid = await createGrid({ value, updateStrategy: 'mutate' });
    const patch = { a: 5, b: null };
    expect(await grid.applyPatch(patch)).toBe(false);
    expect(value.a).toBe(1);
  });

  it('PROP-A15-F17 the app is asked about a removal', async () => {
    const asked: unknown[] = [];
    const { grid, value } = await open({
      beforeChange: (change) => {
        asked.push(change.next);
        return change.next === undefined ? 'reject' : 'accept';
      },
    });
    const patch = [
      { op: 'replace', path: '/size', value: 4 },
      { op: 'remove', path: '/box/h' },
    ];
    expect(await grid.applyPatch(patch)).toBe(false);
    expect(asked).toContain(undefined);
    expect(value).toEqual(create());
  });

  it('PROP-A15-F17 refuses text that is not a date', async () => {
    const { grid, value } = await open();
    expect(await grid.applyPatch({ when: 'nonsense' })).toBe(false);
    expect(value).toEqual(create());
  });

  it('PROP-A15-F17 a value answered to a removal is written', async () => {
    const { grid, value } = await open({
      beforeChange: (change) =>
        change.next === undefined ? { value: 'kept' } : 'accept',
    });
    expect(await grid.applyPatch([{ op: 'remove', path: '/box/h' }])).toBe(
      true,
    );
    expect(value.box).toEqual({ w: 1, h: 'kept' });
    await grid.undo();
    expect(value.box).toEqual({ w: 1, h: 2 });
  });
});
