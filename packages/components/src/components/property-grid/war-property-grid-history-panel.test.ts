import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createGrid,
  emitKey,
  getRoot,
  getRow,
} from './property-grid-test-utils.js';
import type { WarPropertyHistoryOptions } from './property-grid-types.js';

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

type Grid = Awaited<ReturnType<typeof createGrid>>;

async function draw(grid: Grid): Promise<void> {
  await grid.updateComplete;
  await new Promise((done) => setTimeout(done));
  await grid.updateComplete;
}

const listen = (grid: Grid, type: string) => {
  const seen: Record<string, unknown>[] = [];
  grid.addEventListener(type, (e) =>
    seen.push((e as CustomEvent<Record<string, unknown>>).detail),
  );
  return seen;
};

const getOptions = (grid: Grid) => [
  ...getRoot(grid).querySelectorAll<HTMLElement>('[role="option"]'),
];

async function open(history: WarPropertyHistoryOptions = {}) {
  const grid = await createGrid({
    descriptors: { a: { label: 'Width' }, b: {} },
    value: { a: 0, b: 0 },
    history,
  });
  await draw(grid);
  await grid.setValue('a', 1, { record: true });
  await grid.setValue('b', 2, { record: true });
  await grid.setValue('a', 3, { record: true });
  await draw(grid);
  return grid;
}

describe('war-property-grid history list and jumps', () => {
  it('PROP-A16-F13 lists frozen entries, the newest first', async () => {
    const grid = await open();
    await grid.undo();
    const entries = grid.getHistory();
    expect(entries.map((e) => [e.kind, e.index])).toEqual([
      ['redo', 3],
      ['undo', 2],
      ['undo', 1],
    ]);
    expect(entries[0]!.label).toContain('Width');
    expect(entries[0]!.changes).toEqual([
      { path: ['a'], oldValue: 1, newValue: 3 },
    ]);
    expect(Object.isFrozen(entries) && Object.isFrozen(entries[0])).toBe(true);
    expect(Object.isFrozen(entries[0]!.changes[0])).toBe(true);
    grid.history = {
      labelFormatter: ({ changes: [c] }) =>
        [c!.oldValue, c!.newValue].join('>'),
    };
    expect(grid.getHistory().map((e) => e.label)).toEqual([
      '1>3',
      '0>2',
      '0>1',
    ]);
  });

  it('PROP-A16-F13 shows a listbox that marks where the data is', async () => {
    const grid = await open({ showPanel: true });
    const list = getRoot(grid).querySelector('[role="listbox"]')!;
    expect(list.getAttribute('aria-label')).toBe('Change history');
    await grid.undo();
    await draw(grid);
    const options = getOptions(grid);
    expect(options.map((o) => o.getAttribute('aria-current'))).toEqual([
      null,
      'step',
      null,
    ]);
    expect(options[0]!.getAttribute('aria-describedby')).toBe('history-undone');
    expect(options[0]!.title).toBe(options[0]!.textContent.trim());
    expect(options.map((o) => o.tabIndex)).toEqual([-1, 0, -1]);
  });

  it('PROP-A16-F14 jumps from the list with the keyboard, and stays there', async () => {
    const grid = await open({ showPanel: true, focusOnUndo: 'editor' });
    const [first, , last] = getOptions(grid);
    first!.focus();
    await emitKey(grid, first!, 'End');
    expect(getRoot(grid).activeElement).toBe(last);
    await emitKey(grid, last!, 'Enter');
    await draw(grid);
    expect(grid.value).toEqual({ a: 1, b: 0 });
    expect(getRoot(grid).activeElement?.getAttribute('role')).toBe('option');
  });

  it('PROP-A16-F14 reports one change and one history event', async () => {
    const grid = await open();
    const changes = listen(grid, 'war-value-change');
    const events = listen(grid, 'war-history-change');
    expect(await grid.goTo(3)).toBe(false);
    expect(await grid.goTo(4)).toBe(false);
    expect(await grid.goTo(-1)).toBe(false);
    expect(await grid.goTo(0)).toBe(true);
    expect(grid.value).toEqual({ a: 0, b: 0 });
    expect(events.map((e) => e['reason'])).toEqual(['jump']);
    expect(changes).toHaveLength(1);
    const records = changes[0]!['records'] as { prev: number; next: number }[];
    expect(records.map((r) => [r.prev, r.next])).toEqual([
      [2, 0],
      [3, 0],
    ]);
    expect(new Set(records.map((r) => (r as never)['batchId'])).size).toBe(1);
    await grid.goTo(2);
    expect(grid.value).toEqual({ a: 1, b: 2 });
  });

  it('PROP-A16-F14 writes nothing when the change is canceled', async () => {
    const grid = await open();
    grid.addEventListener('war-change', (e) => e.preventDefault());
    expect(await grid.goTo(0)).toBe(false);
    expect(grid.value).toEqual({ a: 3, b: 2 });
    expect(grid.getHistory().every((e) => e.kind === 'undo')).toBe(true);
  });

  it('PROP-A16-F14 ends where single steps end, past an outdated one', async () => {
    const run = async (jump: boolean) => {
      const grid = await open();
      (grid.value as { b: number }).b = 99;
      if (jump) await grid.goTo(0);
      else for (let i = 0; i < 3; i++) await grid.undo();
      const after = [{ ...(grid.value as object) }, grid.getHistory().length];
      if (jump) await grid.goTo(2);
      else while (await grid.redo());
      return [...after, grid.value];
    };
    expect(await run(true)).toEqual(await run(false));
  });

  it('PROP-A16-F14 jumps over steps of an object not shown', async () => {
    const one = { a: 1 };
    const grid = await createGrid({
      value: one,
      history: { resetOn: 'never' },
    });
    await grid.setValue('a', 2, { record: true });
    const kept = grid.value;
    grid.value = { a: 10 };
    await draw(grid);
    await grid.setValue('a', 11, { record: true });
    const changes = listen(grid, 'war-value-change');
    await grid.goTo(0);
    expect(grid.value).toEqual({ a: 10 });
    expect(changes.map((c) => c['value'])).toContainEqual({ a: 1 });
    expect(kept).toBeDefined();
    await grid.goTo(2);
    expect(grid.value).toEqual({ a: 11 });
  });

  it('PROP-A16-F15 opens the category, focuses and marks the row', async () => {
    const grid = await createGrid({
      descriptors: { a: { category: 'Advanced' } },
      value: { a: 0 },
      history: {
        revealOnUndo: true,
        focusOnUndo: 'editor',
        highlightDuration: 20,
      },
    });
    await grid.setValue('a', 1, { record: true });
    await grid.collapseCategory('Advanced');
    await draw(grid);
    await grid.undo();
    await draw(grid);
    const row = getRow(grid, 'a');
    expect(row.getAttribute('part')).toContain('revealed');
    expect(getRoot(grid).activeElement?.getAttribute('part')).toBe('editor');
    await new Promise((done) => setTimeout(done, 40));
    await draw(grid);
    expect(getRow(grid, 'a').getAttribute('part')).not.toContain('revealed');
  });

  it('PROP-A16-F15 leaves focus and search alone unless asked', async () => {
    const grid = await open();
    grid.search = 'b';
    await draw(grid);
    grid.history = { revealOnUndo: true };
    await grid.undo();
    await draw(grid);
    expect(grid.search).toBe('b');
    expect(getRoot(grid).activeElement).toBeNull();
    await grid.redo();
    grid.search = '';
    await draw(grid);
    expect(getRow(grid, 'a').getAttribute('part')).not.toContain('revealed');
  });
});
