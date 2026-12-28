import { afterEach, describe, expect, it } from 'vitest';
import { createGrid, getRow } from './property-grid-test-utils.js';
import type { WarPropertyGrid } from './war-property-grid.js';

afterEach(() => {
  document.body.innerHTML = '';
});

type Theme = { accent?: string | null; radius?: number; size?: number };

const open = async (value: Theme, props: Partial<WarPropertyGrid> = {}) => {
  const grid = await createGrid({
    value,
    descriptors: {
      accent: { type: 'string', defaultValue: 'blueish' },
      radius: { type: 'number', defaultValue: 4 },
      size: { type: 'number', defaultValue: 14 },
    },
    updateStrategy: 'mutate',
    resetMode: 'unset',
    highlightNonDefault: true,
    ...props,
  });
  await grid.updateComplete;
  return grid;
};

const getRows = (grid: WarPropertyGrid) =>
  [...grid.shadowRoot!.querySelectorAll('[part~="row"][data-row]')].map(
    (row) => (JSON.parse(row.getAttribute('data-row')!) as string[])[0],
  );

describe('war-property-grid: unset properties', () => {
  it('PROP-A15-F21 a missing key shows and counts as its default', async () => {
    const grid = await open({ radius: 8 });
    expect(getRows(grid)).toEqual(['accent', 'radius', 'size']);
    expect(grid.isExplicitlySet('accent')).toBe(false);
    expect(grid.isExplicitlySet('radius')).toBe(true);
    expect(grid.getNonDefaultPaths({ format: 'dot' })).toEqual(['radius']);
    expect(grid.getDirtyPaths()).toEqual([]);
    expect(getRow(grid, 'size').querySelector('[part="unset"]')).not.toBeNull();
    expect(getRow(grid, 'size').querySelector('input')!.value).toBe('14');
  });

  it('PROP-A15-F21 reset takes the key away, undo brings it back', async () => {
    const value: Theme = { radius: 8 };
    const grid = await open(value);
    await grid.resetToDefault('radius');
    await grid.updateComplete;
    expect(Object.hasOwn(value, 'radius')).toBe(false);
    expect(getRows(grid)).toEqual(['accent', 'radius', 'size']);
    expect(grid.getNonDefaultPaths()).toEqual([]);
    expect(grid.isPathDirty('radius')).toBe(true);
    await grid.undo();
    expect(value).toEqual({ radius: 8 });
  });

  it('PROP-A15-F21 a new key goes away with its undo and revert', async () => {
    const value: Theme = {};
    const grid = await open(value);
    await grid.setValue('size', 14, { record: true });
    expect(grid.isExplicitlySet('size')).toBe(true);
    await grid.undo();
    expect(Object.hasOwn(value, 'size')).toBe(false);
    await grid.redo();
    expect(value.size).toBe(14);
    await grid.revertToOriginal('size');
    expect(Object.hasOwn(value, 'size')).toBe(false);
    expect(grid.isDirty).toBe(false);
  });

  it('PROP-A15-F21 `assignDefault` writes the value', async () => {
    const value: Theme = { radius: 8 };
    const grid = await open(value, { resetMode: 'assignDefault' });
    await grid.resetToDefault('radius');
    expect(value.radius).toBe(4);
  });

  it('PROP-A15-F21 `null` can stand for the default', async () => {
    const grid = await open({ accent: null });
    expect(grid.isNonDefault('accent')).toBe(true);
    grid.nullMeansDefault = true;
    await grid.updateComplete;
    expect(grid.isNonDefault('accent')).toBe(false);
  });

  it('PROP-A15-F21 marks a key set to its default when asked', async () => {
    const grid = await open({ radius: 4 }, { showExplicitDefaults: true });
    const mark = getRow(grid, 'radius').querySelector('[part="explicit"]');
    expect(mark).not.toBeNull();
    expect(getRow(grid, 'size').querySelector('[part="explicit"]')).toBeNull();
  });

  it('PROP-A15-F21 frozen and inherited keys', async () => {
    const frozen = Object.freeze({ radius: 8 });
    const grid = await open(frozen, {
      updateStrategy: undefined,
    });
    await grid.resetToDefault('radius');
    expect(frozen.radius).toBe(8);
    const child = Object.create({ radius: 9 }) as Theme;
    const other = await open(child);
    expect(other.isExplicitlySet('radius')).toBe(false);
  });

  it('PROP-A15-F21 a key set to its default goes too', async () => {
    const value: Theme = { radius: 4, size: 20 };
    const grid = await open(value, { showResetButton: 'always' });
    expect(getRow(grid, 'radius').querySelector('[part="reset"]')).toBeTruthy();
    expect(grid.isNonDefault('radius')).toBe(false);
    const counts: number[] = [];
    await grid.resetAll({
      confirm: ({ count }) => (counts.push(count), true),
    });
    expect(counts).toEqual([1]);
    expect(value).toEqual({});
    expect(Object.keys(value)).toEqual([]);
  });

  it('PROP-A15-F21 several objects: unset only when none has it', async () => {
    const objects: Theme[] = [{ size: 3 }, { radius: 8 }];
    const grid = await createGrid({
      objects,
      descriptors: {
        radius: { type: 'number', defaultValue: 4 },
        size: { type: 'number', defaultValue: 14 },
      },
      updateStrategy: 'mutate',
      resetMode: 'unset',
      highlightNonDefault: true,
    });
    expect(getRow(grid, 'radius').querySelector('[part="unset"]')).toBeNull();
    expect(grid.isNonDefault('radius')).toBe(true);
  });
});
