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
