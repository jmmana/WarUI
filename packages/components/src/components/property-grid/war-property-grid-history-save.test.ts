import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGrid } from './property-grid-test-utils.js';
import type { WarPropertyHistoryOptions } from './property-grid-types.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const RECORD = { record: true };

async function open(history: WarPropertyHistoryOptions = {}) {
  const value = { width: 1, name: 'a' };
  const grid = await createGrid({ value, history, updateStrategy: 'mutate' });
  await grid.updateComplete;
  const told = vi.fn();
  grid.addEventListener('war-dirty-change', (e) => {
    told((e as CustomEvent<{ dirty: boolean }>).detail.dirty);
  });
  const set = async (width: number) => {
    await grid.setValue('width', width, RECORD);
    await grid.updateComplete;
  };
  return { grid, value, told, set };
}

describe('war-property-grid save point', () => {
  it('PROP-A16-F25 is clean at the save point and when back at it', async () => {
    const { grid, told, set } = await open();
    await set(2);
    grid.markSavePoint();
    expect(grid.isDirty).toBe(false);
    await grid.updateComplete;
    await set(3);
    await set(4);
    await grid.undo();
    expect(grid.isDirty).toBe(true);
    await grid.undo();
    expect(grid.isDirty).toBe(false);
    await grid.undo();
    await grid.updateComplete;
    expect(grid.isDirty).toBe(true);
    await grid.redo();
    await grid.updateComplete;
    expect(grid.isDirty).toBe(false);
    expect(told.mock.calls.flat()).toEqual([
      true,
      false,
      true,
      false,
      true,
      false,
    ]);
  });

  it('PROP-A16-F25 stays dirty when the same values come another way', async () => {
    const { grid, set } = await open();
    grid.markSavePoint();
    await set(2);
    await set(1);
    expect(grid.isDirty).toBe(true);
  });

  it('PROP-A16-F25 does not merge later typing into the saved step', async () => {
    const { grid, set } = await open({ mergeWindowMs: 60_000 });
    await set(2);
    grid.markSavePoint();
    await set(3);
    await grid.undo();
    expect(grid.isDirty).toBe(false);
  });

  it.each([
    ['the saved step is evicted', 1],
    ['the start it was saved at is evicted', 0],
  ])('PROP-A16-F25 stays dirty once %s', async (_, before) => {
    const { grid, set } = await open({ limit: 2 });
    for (let i = 0; i < before; i++) await set(5);
    grid.markSavePoint();
    await set(6);
    await set(7);
    await set(8);
    await grid.undo();
    await grid.undo();
    expect(grid.isDirty).toBe(true);
    grid.markSavePoint();
    expect(grid.isDirty).toBe(false);
  });

  it('PROP-A16-F25 is dirty after a redo step saved at is dropped', async () => {
    const { grid, set } = await open();
    await set(2);
    grid.markSavePoint();
    await grid.undo();
    await set(2);
    expect(grid.isDirty).toBe(true);
  });

  it('PROP-A16-F25 follows clearHistory after a save', async () => {
    const { grid, set } = await open();
    await set(2);
    grid.markSavePoint();
    await grid.clearHistory();
    expect(grid.isDirty).toBe(false);
    await set(3);
    await grid.undo();
    expect(grid.isDirty).toBe(false);
    await set(4);
    grid.markSavePoint();
    await grid.undo();
    await grid.clearHistory();
    await set(4);
    expect(grid.isDirty).toBe(true);
  });

  it('PROP-A16-F25 compares values after markClean', async () => {
    const { grid, set } = await open();
    await set(2);
    grid.markClean();
    await set(3);
    await set(2);
    expect(grid.isDirty).toBe(false);
  });

  it('PROP-A16-F25 ends the save point with markClean', async () => {
    const { grid, set } = await open();
    await set(2);
    grid.markSavePoint();
    await set(3);
    grid.markClean();
    await set(4);
    await set(3);
    expect(grid.isDirty).toBe(false);
  });
});
