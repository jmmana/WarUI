import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import { createGrid, getRow } from './property-grid-test-utils.js';
import type { WarPropertyGrid } from './war-property-grid.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const asColor = (value: unknown) => {
  const text = String(value).toLowerCase();
  return text.length === 3 ? text.replace(/[0-9a-f]/g, '$&$&') : text;
};
const isSameColor = (a: unknown, b: unknown) => asColor(a) === asColor(b);

const open = async (props: Partial<WarPropertyGrid> = {}) => {
  const value = { ink: 'abc', ratio: 0.3, tags: ['a'] };
  const grid = await createGrid({
    value,
    descriptors: {
      ink: { type: 'string', defaultValue: 'ABC' },
      ratio: { type: 'number', defaultValue: 0.1 + 0.2 },
      tags: { defaultValue: ['a'] },
    },
    updateStrategy: 'mutate',
    highlightNonDefault: true,
    ...props,
  });
  await grid.updateComplete;
  return { grid, value };
};

const getAway = (grid: WarPropertyGrid) =>
  grid.getNonDefaultPaths({ format: 'dot' });

const openNested = async (
  props: Partial<WarPropertyGrid> = {},
  child: object = {},
) => {
  const create = () => ({
    tags: ['a'],
    box: { w: 1 },
    when: new Date(5),
    map: new Map([['a', { b: 1 }]]),
  });
  const given = create();
  const grid = await createGrid({
    value: create(),
    descriptors: {
      tags: { defaultValue: given.tags },
      box: { defaultValue: given.box, properties: { w: child } },
      when: { defaultValue: given.when },
      map: { defaultValue: given.map },
    },
    updateStrategy: 'mutate',
    highlightNonDefault: true,
    ...props,
  });
  await grid.updateComplete;
  return { grid };
};

describe('war-property-grid: comparers', () => {
  it('PROP-A15-F12 deep by default; `strict` compares with `===`', async () => {
    const { grid } = await open();
    expect(getAway(grid)).toEqual(['ink', 'ratio']);
    grid.defaultComparer = 'strict';
    await grid.updateComplete;
    expect(getAway(grid)).toEqual(['ink', 'ratio', 'tags']);
  });

  it('PROP-A15-F12 the property wins over its type', async () => {
    const equals = vi.fn(() => false);
    const { grid } = await open({
      typeComparers: { string: isSameColor, number: () => false },
    });
    expect(getAway(grid)).toEqual(['ratio']);
    grid.descriptors = { ink: { type: 'string', defaultValue: 'x', equals } };
    await grid.updateComplete;
    expect(equals).toHaveBeenCalled();
  });

  it('PROP-A15-F12 a tolerance for numbers', async () => {
    const { grid } = await open({
      floatTolerance: 1e-9,
      defaultComparer: 'strict',
    });
    expect(grid.isNonDefault('ratio')).toBe(false);
  });

  it('PROP-A15-F12 dirty follows the comparer', async () => {
    const { grid } = await open({ typeComparers: { string: isSameColor } });
    await grid.setValue('ink', 'ABC');
    await grid.updateComplete;
    expect(grid.isPathDirty('ink')).toBe(false);
    expect(grid.getDirtyPaths()).toEqual([]);
    expect(grid.isDirty).toBe(false);
    expect(getRow(grid, 'ink').querySelector('.war-pg-dirty')).toBeNull();
  });

  it('PROP-A15-F12 an `equals` above a changed key decides for it', async () => {
    const value = { box: { w: 1, note: 'a' } };
    const grid = await createGrid({
      value,
      descriptors: {
        box: {
          equals: (a, b) =>
            (a as typeof value.box).w === (b as typeof value.box).w,
          properties: { w: {}, note: {} },
        },
      },
      updateStrategy: 'mutate',
    });
    await grid.setValue('box.note', 'b');
    expect(grid.getDirtyPaths()).toEqual([]);
    expect(grid.isDirty).toBe(false);
  });

  it('PROP-A15-F12 `strict`: nothing edited is not dirty', async () => {
    const { grid } = await openNested({
      defaultComparer: 'strict',
      showRevertButton: true,
    });
    expect(grid.isDirty).toBe(false);
    expect(grid.getDirtyPaths()).toEqual([]);
    for (const path of ['tags', 'box', 'when', 'map'])
      expect(grid.isPathDirty(path)).toBe(false);
    const root = grid.shadowRoot!;
    expect(root.querySelectorAll('[part=revert]')).toHaveLength(0);
    await grid.setModifiedFilter('dirty');
    await grid.updateComplete;
    expect(root.querySelectorAll('[part~=row][data-row]')).toHaveLength(0);
  });

  it('PROP-A15-F12 dates and maps of equal content are the same', async () => {
    const { grid } = await openNested();
    expect(getAway(grid)).toEqual([]);
  });

  it('PROP-A15-F12 cycles do not hang', async () => {
    type Loop = { n: number; self?: Loop };
    const [a, b]: Loop[] = [{ n: 1 }, { n: 1 }];
    a!.self = a!;
    b!.self = b!;
    const grid = await createGrid({
      value: { a },
      descriptors: { a: { defaultValue: b } },
      updateStrategy: 'mutate',
      floatTolerance: 0.1,
    });
    expect(grid.isPathDirty('a')).toBe(false);
    expect(grid.isDirty).toBe(false);
  });

  it.each<[string, Partial<WarPropertyGrid>, object]>([
    ['a tolerance', { floatTolerance: 0.1 }, {}],
    ['a type comparer', { typeComparers: { number: () => true } }, {}],
    ['`equals`', {}, { equals: () => true }],
  ])('PROP-A15-F12 %s on a child decides for the parent', async (...given) => {
    const [, props, child] = given;
    const { grid } = await openNested(props, child);
    await grid.setValue('box.w', 1.05);
    await grid.updateComplete;
    expect(grid.isPathDirty('box.w')).toBe(false);
    expect(grid.isPathDirty('box')).toBe(false);
    expect(grid.isDirty).toBe(false);
    expect(grid.getDirtyPaths()).toEqual([]);
    expect(getAway(grid)).toEqual([]);
    expect(grid.shadowRoot!.querySelector('.war-pg-dirty')).toBeNull();
  });

  it('PROP-A15-F12 a comparer that throws says "not the same"', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    const { grid } = await open({
      typeComparers: {
        string: () => {
          throw new Error('no');
        },
      },
    });
    expect(grid.isNonDefault('ink')).toBe(true);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
    setDevMode(false);
  });
});
