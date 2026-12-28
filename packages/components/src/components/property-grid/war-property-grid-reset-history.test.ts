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

describe('war-property-grid: resets answered later', () => {
  const later = () =>
    new Promise<'accept'>((done) => setTimeout(() => done('accept'), 10));
  const settle = () => new Promise((done) => setTimeout(done, 60));
  const bind = async (beforeChange: WarPropertyGrid['beforeChange']) => {
    const value = { size: 20, gap: 16 };
    const grid = await createGrid({
      value,
      descriptors: { size: { defaultValue: 14 }, gap: { defaultValue: 8 } },
      updateStrategy: 'mutate',
      beforeChange,
    });
    await grid.updateComplete;
    return { grid, value };
  };

  it('keeps a bulk reset as one named step', async () => {
    const { grid, value } = await bind(later);
    await grid.resetAll();
    await settle();
    expect(grid.getHistory().map((step) => step.label)).toEqual(['Reset all']);
    await grid.undo();
    await settle();
    expect(value).toEqual({ size: 20, gap: 16 });
  });

  it('leaves no step when unrecorded', async () => {
    const { grid } = await bind(later);
    await grid.resetAll({ undoable: false });
    await settle();
    expect(grid.canUndo).toBe(false);
  });

  it('records what is written while an unrecorded reset waits', async () => {
    let isSlow = true;
    const { grid, value } = await bind(() => (isSlow ? later() : 'accept'));
    const done = grid.resetToDefault('size', { undoable: false });
    isSlow = false;
    await grid.setValue('gap', 99, { record: true });
    await done;
    await grid.undo();
    expect(value).toEqual({ size: 14, gap: 16 });
  });

  it('keeps only the writes of the page in its transaction', async () => {
    const { grid, value } = await bind(undefined);
    await grid.transaction(() => {
      void grid.setValue('gap', 50);
      void grid.resetToDefault('size', { undoable: false });
    });
    await grid.undo();
    expect(value).toEqual({ size: 14, gap: 16 });
  });
});

it('reports a path refused later once every answer is in', async () => {
  const value = { size: 20, gap: 16 };
  const grid = await createGrid({
    value,
    descriptors: { size: { defaultValue: 14 }, gap: { defaultValue: 8 } },
    updateStrategy: 'mutate',
    beforeChange: ({ path }) =>
      new Promise((done) =>
        setTimeout(() => done(path[0] === 'gap' ? 'reject' : 'accept'), 5),
      ),
  });
  await grid.updateComplete;
  expect(await grid.resetAll()).toBe(false);
  expect(grid.getResetResult()).toMatchObject({
    reset: ['size'],
    failed: ['gap'],
  });
});
