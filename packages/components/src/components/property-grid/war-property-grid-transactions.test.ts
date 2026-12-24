import { afterEach, describe, expect, it } from 'vitest';
import { createGrid, getEditor, getRoot } from './property-grid-test-utils.js';
import type { WarPropertyHistoryEntry } from './property-grid-types.js';

afterEach(() => {
  document.body.innerHTML = '';
});

type Grid = Awaited<ReturnType<typeof createGrid>>;

async function draw(grid: Grid): Promise<void> {
  await grid.updateComplete;
  await new Promise((done) => setTimeout(done));
  await grid.updateComplete;
}

const start = () => ({ a: 1, b: 2 });

const listen = (grid: Grid, type: string) => {
  const seen: Record<string, unknown>[] = [];
  grid.addEventListener(type, (e) =>
    seen.push((e as CustomEvent<Record<string, unknown>>).detail),
  );
  return seen;
};

/** A grid with the history buttons, drawn. */
async function create(history: object = {}) {
  const grid = await createGrid({ value: start(), toolbar: true, history });
  await draw(grid);
  return grid;
}

const getUndo = (grid: Grid) =>
  getRoot(grid).querySelector('[aria-label="Undo"]')!;

describe('war-property-grid history events', () => {
  it('PROP-A16-F06 tells each change once, with its reason', async () => {
    const grid = await create({ limit: 2 });
    const seen = listen(grid, 'war-history-change');
    await grid.setValue('a', 2, { record: true });
    await grid.setValue('a', 3, { record: true });
    await grid.setValue('a', 4, { record: true });
    await grid.undo();
    await grid.redo();
    grid.history = { limit: 1 };
    await draw(grid);
    await grid.clearHistory();
    await grid.clearHistory();
    await grid.undo();
    await grid.setValue('a', 4, { record: true });
    await draw(grid);
    expect(seen.map((e) => e['reason'])).toEqual([
      'record',
      'record',
      'record',
      'undo',
      'redo',
      'evict',
      'clear',
    ]);
    expect(seen.at(3)).toMatchObject({ index: 1, length: 2, canRedo: true });
    expect([grid.canUndo, grid.canRedo]).toEqual([false, false]);
  });

  it('PROP-A16-F08 tells the redo steps a new edit drops', async () => {
    let veto = false;
    const grid = await create();
    grid.addEventListener('war-change', (e) => veto && e.preventDefault());
    const dropped = listen(grid, 'war-history-branch-discarded');
    for (const a of [2, 3, 4]) await grid.setValue('a', a, { record: true });
    await grid.setValue('b', 5, { record: true });
    await grid.undo();
    await grid.undo();
    veto = true;
    await grid.setValue('a', 9, { record: true });
    expect([grid.canRedo, dropped.length]).toEqual([true, 0]);
    veto = false;
    await grid.setValue('a', 9, { record: true });
    expect(grid.canRedo).toBe(false);
    const entries = dropped[0]!['entries'] as WarPropertyHistoryEntry[];
    expect(entries.map((one) => [one.label, one.paths])).toEqual([
      ['A', [['a']]],
      ['B', [['b']]],
    ]);
    expect(entries[0]!.timestamp).toBeGreaterThan(0);
    // Frozen: a listener cannot change what the grid holds.
    expect(Object.isFrozen(entries[0]!.paths[0])).toBe(true);
    await grid.undo();
    expect(grid.value).toEqual({ a: 3, b: 2 });
  });
});

describe('war-property-grid transactions', () => {
  it('PROP-A16-F09 makes one step, and nests into the outer one', async () => {
    const grid = await create();
    expect(await grid.commitTransaction()).toBe(false);
    expect(await grid.rollbackTransaction()).toBe(false);
    await grid.beginTransaction('Theme');
    await grid.beginTransaction('Inner');
    await grid.setValue('a', 10, { record: true });
    await grid.setValue('b', 20, { record: true });
    expect(await grid.commitTransaction()).toBe(true);
    expect([grid.isInTransaction(), grid.getHistoryLength()]).toEqual([
      true,
      0,
    ]);
    expect(grid.value).toEqual({ a: 10, b: 20 });
    const seen = listen(grid, 'war-history-change');
    await grid.commitTransaction();
    expect(seen).toMatchObject([{ labels: ['Theme'], length: 1 }]);
    await grid.undo();
    expect(grid.value).toEqual(start());
    await grid.redo();
    expect(grid.value).toEqual({ a: 10, b: 20 });
    await grid.beginTransaction();
    await grid.commitTransaction();
    expect(grid.getHistoryLength()).toBe(1);
  });

  it('PROP-A16-F09 holds undo back while open, buttons and keys alike', async () => {
    const grid = await create();
    await grid.setValue('a', 2, { record: true });
    await draw(grid);
    expect(getUndo(grid).getAttribute('aria-disabled')).toBe('false');
    await grid.beginTransaction();
    await draw(grid);
    expect([grid.canUndo, grid.canRedo]).toEqual([false, false]);
    expect(getUndo(grid).getAttribute('aria-disabled')).toBe('true');
    const key = new KeyboardEvent('keydown', {
      key: 'z',
      ctrlKey: true,
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    const row = getRoot(grid).querySelector('[data-row]')!;
    expect(row.dispatchEvent(key)).toBe(true);
    expect(await grid.undo()).toBe(false);
    await grid.commitTransaction();
    await draw(grid);
    expect(getUndo(grid).getAttribute('aria-disabled')).toBe('false');
  });

  it('PROP-A16-F09 rolls back past a veto and keeps the redo steps', async () => {
    const grid = await create();
    await grid.setValue('b', 3, { record: true });
    await grid.undo();
    await grid.beginTransaction();
    await grid.beginTransaction();
    await grid.setValue('a', 10, { record: true });
    await grid.setValue('a', 11, { record: true });
    grid.addEventListener('war-change', (e) => e.preventDefault());
    expect(await grid.rollbackTransaction()).toBe(true);
    expect(grid.value).toEqual(start());
    expect([grid.isInTransaction(), grid.canUndo, grid.canRedo]).toEqual([
      false,
      false,
      true,
    ]);
  });

  it('PROP-A16-F09 ends with no step when the object or element goes', async () => {
    const grid = await create();
    await grid.beginTransaction();
    await grid.setValue('a', 10, { record: true });
    grid.value = { a: 0, b: 0 };
    expect(await grid.commitTransaction()).toBe(false);
    await grid.beginTransaction();
    await grid.setValue('a', 10, { record: true });
    grid.remove();
    document.body.append(grid);
    expect([grid.isInTransaction(), grid.getHistoryLength()]).toEqual([
      false,
      0,
    ]);
  });

  it('PROP-A16-F09 takes a label, and ends an async run when it does', async () => {
    const grid = await create();
    const seen = listen(grid, 'war-history-change');
    await grid.transaction('Preset', () => {
      void grid.setValue('a', 5, { record: true });
    });
    let release = () => {};
    const waiting = new Promise<void>((done) => (release = done));
    const done = grid.transaction('Slow', async () => {
      void grid.setValue('a', 6, { record: true });
      await waiting;
      await grid.setValue('b', 7, { record: true });
    });
    expect(grid.isInTransaction()).toBe(true);
    release();
    expect(await done).toBe(true);
    expect(seen.at(-1)).toMatchObject({ labels: ['Preset', 'Slow'] });
    const failed = grid.transaction(async () => {
      await grid.setValue('a', 100, { record: true });
      throw new Error('no');
    });
    await expect(failed).rejects.toThrow('no');
    expect(grid.value).toEqual({ a: 6, b: 7 });
    expect(grid.getHistoryLength()).toBe(2);
  });

  it('PROP-A16-F09 puts a reset of everything in one step', async () => {
    const grid = await createGrid({
      value: start(),
      descriptors: { a: { defaultValue: 0 }, b: { defaultValue: 0 } },
    });
    const seen = listen(grid, 'war-history-change');
    await grid.reset();
    expect(seen).toMatchObject([{ reason: 'record', length: 1 }]);
  });

  it('PROP-A16-F09 ends a reset of everything that threw', async () => {
    const grid = await createGrid({
      value: start(),
      descriptors: { a: { defaultValue: 0 } },
      onPropertyChange: () => {
        throw new Error('page');
      },
    });
    await expect(grid.reset()).rejects.toThrow('page');
    expect(grid.isInTransaction()).toBe(false);
  });

  it.each(['api', 'user'])(
    'PROP-A16-F09 of the writes refused in an async run, %s',
    async (source) => {
      const grid = await createGrid({
        value: start(),
        descriptors: { b: { max: 10 } },
      });
      let release = () => {};
      const waiting = new Promise<void>((done) => (release = done));
      const done = grid.transaction(async () => {
        await grid.setValue('a', 5, { record: true });
        await waiting;
      });
      await draw(grid);
      if (source === 'api') await grid.setValue('b', 50, { record: true });
      else {
        const input = getEditor(grid, 'b');
        input.value = '50';
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
      release();
      expect(await done).toBe(source === 'user');
      expect(grid.value).toEqual({ a: source === 'user' ? 5 : 1, b: 2 });
    },
  );
});
