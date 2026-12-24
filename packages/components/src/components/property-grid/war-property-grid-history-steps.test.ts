import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import {
  createGrid,
  getEditor,
  setEditorValue,
} from './property-grid-test-utils.js';
import type {
  WarPropertyEditorContext,
  WarPropertyHistoryOptions,
} from './property-grid-types.js';

afterEach(() => {
  document.body.innerHTML = '';
  setDevMode(false);
  vi.restoreAllMocks();
});

type Grid = Awaited<ReturnType<typeof createGrid>>;

interface Detail {
  records: { key?: string; path: unknown; batchId?: string; target?: number }[];
  oldValues: unknown[];
  batchId?: string;
}

async function draw(grid: Grid): Promise<void> {
  await grid.updateComplete;
  await new Promise((done) => setTimeout(done));
  await grid.updateComplete;
}

const listen = (grid: Grid) => {
  const seen: Detail[] = [];
  grid.addEventListener('war-value-change', (e) =>
    seen.push((e as CustomEvent<Detail>).detail),
  );
  return seen;
};

/** A grid whose `size` has an editor that commits when the test says so. */
async function open(history: WarPropertyHistoryOptions = {}) {
  let context!: WarPropertyEditorContext;
  const editor = (given: WarPropertyEditorContext) => {
    context = given;
    return given.previous ?? document.createElement('b');
  };
  const grid = await createGrid({
    descriptors: { size: { editor }, other: {} },
    value: { size: 1, other: 1 },
    history,
  });
  await vi.waitFor(() => expect(context).toBeDefined());
  const commit = async (value: number) => {
    context.commit(value);
    await draw(grid);
  };
  return { grid, commit, context: () => context };
}

const at = (time: number) => vi.spyOn(Date, 'now').mockReturnValue(time);

describe('war-property-grid history steps', () => {
  it('PROP-A16-F10 makes one step of a compound edit, with one batch id', async () => {
    const { grid, commit, context } = await open();
    const seen = listen(grid);
    context().beginGroup('Font');
    await commit(2);
    await grid.setValue('other', 5, { record: true });
    context().endGroup();
    expect(grid.getHistoryLength()).toBe(1);
    expect(seen).toHaveLength(2);
    expect(seen[0]!.batchId).toBeDefined();
    expect(seen[1]!.batchId).toBe(seen[0]!.batchId);
    await grid.undo();
    expect(grid.value).toEqual({ size: 1, other: 1 });
  });

  it('PROP-A16-F10 keeps every commit apart when told', async () => {
    const { grid, commit, context } = await open({ autoGroupCompound: false });
    context().beginGroup('Font');
    await commit(2);
    await commit(3);
    context().endGroup();
    expect(grid.getHistoryLength()).toBe(2);
  });

  it('PROP-A16-F10 leaves a vetoed write out of the group', async () => {
    const { grid, commit, context } = await open();
    grid.addEventListener('war-change', (e) => {
      const { value } = (e as CustomEvent<{ value: number }>).detail;
      if (value === 3) e.preventDefault();
    });
    context().beginGroup();
    await commit(2);
    await commit(3);
    await grid.setValue('other', 4, { record: true });
    context().endGroup();
    expect(grid.getHistoryLength()).toBe(1);
    await grid.undo();
    expect(grid.value).toEqual({ size: 1, other: 1 });
    await grid.redo();
    expect(grid.value).toEqual({ size: 2, other: 4 });
  });

  it('PROP-A16-F10 joins the transaction around it', async () => {
    const { grid, commit, context } = await open();
    const seen = listen(grid);
    await grid.beginTransaction('All');
    context().beginGroup('Font');
    await commit(2);
    context().endGroup();
    await grid.setValue('other', 4, { record: true });
    await grid.commitTransaction();
    expect(grid.getHistory().map((entry) => entry.label)).toEqual(['All']);
    expect(new Set(seen.map((detail) => detail.batchId)).size).toBe(1);
  });

  it.each([
    ['inside the window', 500, {}, 1],
    ['past the window', 1500, {}, 2],
    ['with a window of 0', 0, { mergeWindowMs: 0 }, 2],
  ])('PROP-A16-F11 counts edits %s', async (_, gap, history, steps) => {
    const grid = await createGrid({
      value: { a: 1 },
      history: { mergeWindowMs: 1000, ...history },
    });
    at(10_000);
    await grid.setValue('a', 2, { record: true });
    at(10_000 + gap);
    await grid.setValue('a', 3, { record: true });
    expect(grid.getHistoryLength()).toBe(steps);
    await grid.undo();
    expect(grid.value).toEqual({ a: steps === 1 ? 1 : 2 });
  });

  it('PROP-A16-F11 lets a property choose, and does not merge across', async () => {
    const grid = await createGrid({
      descriptors: {
        never: { historyMerge: 'never' },
        long: { historyMerge: 60_000 },
        auto: { historyMerge: 'auto' },
      },
      value: { never: 0, long: 0, auto: 0 },
    });
    at(1);
    for (const path of ['never', 'auto', 'long'])
      for (const value of [1, 2])
        await grid.setValue(path, value, { record: true });
    expect(grid.getHistoryLength()).toBe(5);
    await grid.setValue('never', 9, { record: true });
    await grid.setValue('long', 9, { record: true });
    expect(grid.getHistoryLength()).toBe(7);
  });

  it('PROP-A16-F11 drops a step that ends where it began, and keeps undone ones', async () => {
    const grid = await createGrid({
      value: { a: 1 },
      history: { mergeWindowMs: 1000 },
    });
    at(1);
    await grid.setValue('a', 2, { record: true });
    await grid.setValue('a', 1, { record: true });
    expect(grid.getHistoryLength()).toBe(0);
    await grid.setValue('a', 2, { record: true });
    await grid.undo();
    await grid.redo();
    await grid.setValue('a', 3, { record: true });
    expect(grid.getHistoryLength()).toBe(2);
  });

  it('PROP-A16-F11 ends a slider drag when the pointer goes up', async () => {
    const grid = await createGrid({
      descriptors: { a: { editor: 'slider', min: 0, max: 100 } },
      value: { a: 1 },
      history: { mergeWindowMs: 60_000 },
    });
    await draw(grid);
    const slide = async (value: string) => {
      await setEditorValue(grid, getEditor(grid, 'a'), value);
      await draw(grid);
    };
    await slide('10');
    await slide('20');
    getEditor(grid, 'a').dispatchEvent(new Event('pointerup'));
    await draw(grid);
    await slide('30');
    expect(grid.getHistoryLength()).toBe(2);
    await grid.undo();
    expect(grid.value).toEqual({ a: 20 });
  });

  it('PROP-A16-F12 keeps the old value of each selected object', async () => {
    const objects = [{ w: 50 }, { w: 80 }, { w: 120 }];
    const grid = await createGrid({ objects });
    const seen = listen(grid);
    await grid.setValue('w', 100, { record: true });
    expect(grid.getHistoryLength()).toBe(1);
    expect(seen[0]!.oldValues).toEqual([50, 80, 120]);
    await grid.undo();
    expect(seen[1]!.oldValues).toEqual([100, 100, 100]);
    expect(seen[1]!.records.map((record) => record.target)).toEqual([0, 1, 2]);
    expect(grid.objects).toEqual(objects);
  });

  it('PROP-A16-F12 skips an object that lost what held the property', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const objects = [{ at: { x: 1 } }, { at: { x: 2 } }];
    const grid = await createGrid({ objects });
    await grid.setValue('at.x', 9, { record: true });
    const now = grid.objects as { at?: { x: number } }[];
    delete now[1]!.at;
    expect(await grid.undo()).toBe(true);
    expect(grid.objects).toEqual([{ at: { x: 1 } }, {}]);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('is gone'));
  });
});

describe('war-property-grid slider drag', () => {
  it.each([true, false])(
    'PROP-A16-F11 keeps the dragged value through a draw, history %s',
    async (history) => {
      const grid = await createGrid({
        descriptors: { a: { editor: 'slider', min: 0, max: 100 } },
        value: { a: 1 },
        history,
      });
      await draw(grid);
      const slider = getEditor(grid, 'a');
      slider.value = '40';
      slider.dispatchEvent(new Event('input'));
      grid.requestUpdate();
      await draw(grid);
      expect(slider.value).toBe('40');
      slider.dispatchEvent(new Event('change'));
      await draw(grid);
      expect(grid.value).toEqual({ a: 40 });
      expect(await grid.undo()).toBe(history);
      await draw(grid);
      expect(slider.value).toBe(history ? '1' : '40');
    },
  );
});
