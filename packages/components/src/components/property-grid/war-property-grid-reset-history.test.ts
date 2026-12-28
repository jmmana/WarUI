import { afterEach, describe, expect, it } from 'vitest';
import { createGrid } from './property-grid-test-utils.js';
import type { WarPropertyGrid } from './war-property-grid.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const open = async () => {
  const value = { size: 20, weight: 700 };
  const grid = await createGrid({
    value,
    descriptors: {
      size: { category: 'Typography', defaultValue: 14 },
      weight: { category: 'Typography', defaultValue: 400 },
    },
    updateStrategy: 'mutate',
    groupByCategory: true,
  });
  await grid.updateComplete;
  return { grid, value };
};

const getLabels = (grid: WarPropertyGrid) =>
  grid.getHistory().map((entry) => entry.label);

describe('war-property-grid: resets in the undo history', () => {
  it('PROP-A15-F19 a category reset is one named step', async () => {
    const { grid, value } = await open();
    await grid.resetCategory('Typography');
    expect(getLabels(grid)).toEqual(['Reset Typography']);
    await grid.undo();
    expect(value).toEqual({ size: 20, weight: 700 });
    expect(grid.isNonDefault('size')).toBe(true);
    await grid.redo();
    expect(value).toEqual({ size: 14, weight: 400 });
  });

  it('PROP-A15-F19 `resetAll` is one named step', async () => {
    const { grid } = await open();
    await grid.resetAll();
    expect(getLabels(grid)).toHaveLength(1);
  });

  it.each<[string, (grid: WarPropertyGrid) => Promise<unknown>]>([
    ['resetAll', (grid) => grid.resetAll({ undoable: false })],
    [
      'resetCategory',
      (grid) => grid.resetCategory('Typography', { undoable: false }),
    ],
    [
      'resetToDefault',
      (grid) => grid.resetToDefault('size', { undoable: false }),
    ],
  ])('PROP-A15-F19 %s with `undoable: false`', async (_, reset) => {
    const { grid, value } = await open();
    await reset(grid);
    expect(value.size).toBe(14);
    expect(grid.canUndo).toBe(false);
  });
});
