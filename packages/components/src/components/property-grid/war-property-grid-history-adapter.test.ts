import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import {
  createGrid,
  emitKey,
  getRoot,
  getRow,
} from './property-grid-test-utils.js';
import type {
  WarPropertyHistoryAdapter,
  WarPropertyHistoryCommand,
  WarPropertyHistoryOptions,
} from './property-grid-types.js';

afterEach(() => {
  document.body.innerHTML = '';
  setDevMode(false);
  vi.restoreAllMocks();
});

type Grid = Awaited<ReturnType<typeof createGrid>>;

async function draw(grid: Grid): Promise<void> {
  await grid.updateComplete;
  await new Promise((done) => setTimeout(done));
  await grid.updateComplete;
}

/** A small manager of the app, with a source per command. */
function createManager() {
  const past: WarPropertyHistoryCommand[] = [];
  const future: WarPropertyHistoryCommand[] = [];
  let listener = () => {};
  const stop = vi.fn();
  const last = (list: WarPropertyHistoryCommand[], source?: HTMLElement) =>
    list.map((one) => !source || one.source === source).lastIndexOf(true);
  const move = (
    from: WarPropertyHistoryCommand[],
    to: WarPropertyHistoryCommand[],
    direction: 'apply' | 'revert',
    source?: HTMLElement,
  ) => {
    const at = last(from, source);
    if (at < 0) return;
    const [command] = from.splice(at, 1);
    void command![direction]();
    to.push(command!);
    listener();
  };
  const adapter: WarPropertyHistoryAdapter = {
    record: vi.fn((command: WarPropertyHistoryCommand) => {
      past.push(command);
      future.length = 0;
      listener();
    }),
    undo(source) {
      move(past, future, 'revert', source);
    },
    redo(source) {
      move(future, past, 'apply', source);
    },
    canUndo(source) {
      return last(past, source) >= 0;
    },
    canRedo(source) {
      return last(future, source) >= 0;
    },
    subscribe: vi.fn((given: () => void) => {
      listener = given;
      return stop;
    }),
  };
  return { adapter, past, stop };
}

async function open(history: WarPropertyHistoryOptions, markup?: string) {
  const grid = await createGrid(
    { value: { a: 1, b: 1 }, history, toolbar: true },
    markup,
  );
  await draw(grid);
  return grid;
}

const getUndo = (grid: Grid) =>
  getRoot(grid).querySelector('[aria-label="Undo"]')!;

describe('war-property-grid with a history adapter', () => {
  it('PROP-A16-F19 records each step once and leaves its own stack empty', async () => {
    const { adapter, past } = createManager();
    const grid = await open({ adapter });
    await grid.setValue('a', 2, { record: true });
    await grid.transaction('Both', () => {
      void grid.setValue('a', 3, { record: true });
      void grid.setValue('b', 3, { record: true });
    });
    expect(past.map((command) => command.label)).toEqual(['A', 'Both']);
    expect(grid.getHistoryLength()).toBe(0);
    expect(grid.getHistory()).toEqual([]);
  });

  it('PROP-A16-F19 delegates keys and buttons and follows subscribe', async () => {
    const { adapter, stop } = createManager();
    const grid = await open({ adapter });
    expect(getUndo(grid).getAttribute('aria-disabled')).toBe('true');
    await grid.setValue('a', 2, { record: true });
    await draw(grid);
    expect(getUndo(grid).getAttribute('aria-disabled')).toBe('false');
    await emitKey(grid, getRow(grid, 'a'), 'z', { ctrlKey: true });
    await draw(grid);
    expect(grid.value).toEqual({ a: 1, b: 1 });
    expect(grid.canRedo).toBe(true);
    expect(await grid.redo()).toBe(true);
    expect(grid.value).toEqual({ a: 2, b: 1 });
    grid.remove();
    expect(stop).toHaveBeenCalledTimes(1);
  });

  it('PROP-A16-F19 has commands that may be called twice', async () => {
    const { adapter, past } = createManager();
    const grid = await open({ adapter });
    await grid.setValue('a', 2, { record: true });
    const [command] = past;
    expect(command!.revert() && command!.revert()).toBe(true);
    expect(grid.value).toEqual({ a: 1, b: 1 });
    expect(command!.apply() && command!.apply()).toBe(true);
    expect(grid.value).toEqual({ a: 2, b: 1 });
  });

  it('PROP-A16-F19 keeps the edit when record throws, with one warning', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { adapter } = createManager();
    adapter.record = () => {
      throw new Error('full');
    };
    const grid = await open({ adapter, limit: 5 });
    await grid.setValue('a', 2, { record: true });
    await grid.setValue('a', 3, { record: true });
    expect(grid.value).toEqual({ a: 3, b: 1 });
    const messages = warn.mock.calls.map((call) => String(call[0]));
    expect(messages.filter((text) => text.includes('record'))).toHaveLength(1);
    expect(messages.some((text) => text.includes('ignored: limit'))).toBe(true);
  });

  it('PROP-A16-F19 follows an adapter swapped while running', async () => {
    const first = createManager();
    const second = createManager();
    const grid = await open({ adapter: first.adapter });
    grid.history = { adapter: second.adapter };
    await draw(grid);
    expect(first.stop).toHaveBeenCalled();
    await grid.setValue('a', 2, { record: true });
    expect(second.past).toHaveLength(1);
    grid.history = true;
    await draw(grid);
    expect(second.stop).toHaveBeenCalled();
    await grid.setValue('a', 3, { record: true });
    expect(grid.getHistoryLength()).toBe(1);
  });

  it('PROP-A16-F20 reverts an object whose grid is gone', async () => {
    const { adapter, past } = createManager();
    const grid = await open({ adapter });
    let saved = grid.value;
    grid.addEventListener('war-value-change', (e) => {
      saved = (e as CustomEvent<{ value: object }>).detail.value;
    });
    await grid.setValue('a', 2, { record: true });
    grid.remove();
    expect(past[0]!.revert()).toBe(true);
    expect(saved).toEqual({ a: 1, b: 1 });
  });

  it('PROP-A16-F20 reverts the object a command was made on', async () => {
    const { adapter } = createManager();
    const grid = await open({ adapter });
    const values: unknown[] = [];
    grid.addEventListener('war-value-change', (e) =>
      values.push((e as CustomEvent<{ value: unknown }>).detail.value),
    );
    await grid.setValue('a', 2, { record: true });
    grid.value = { a: 10, b: 10 };
    await draw(grid);
    await grid.undo();
    expect(grid.value).toEqual({ a: 10, b: 10 });
    expect(values.at(-1)).toEqual({ a: 1, b: 1 });
  });

  it('PROP-A16-F20 shares one history, or keeps to itself in local scope', async () => {
    for (const scope of ['global', 'local'] as const) {
      const { adapter } = createManager();
      const one = await open(
        { adapter, scope },
        '<war-property-grid></war-property-grid><war-property-grid></war-property-grid>',
      );
      const two = document.querySelectorAll('war-property-grid')[1]!;
      Object.assign(two, { value: { a: 1 }, history: { adapter, scope } });
      await draw(two);
      await one.setValue('a', 2, { record: true });
      await two.setValue('a', 3, { record: true });
      await one.undo();
      const after = [
        (one.value as { a: number }).a,
        (two.value as { a: number }).a,
      ];
      expect(after).toEqual(scope === 'global' ? [2, 1] : [1, 3]);
    }
  });

  it('PROP-A16-F20 falls back to global, saying so, without undo(source)', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { adapter } = createManager();
    adapter.canUndo = () => true;
    const grid = await open({ adapter, scope: 'local' });
    await grid.setValue('a', 2, { record: true });
    await grid.undo();
    await grid.undo();
    const said = warn.mock.calls.filter((call) =>
      String(call[0]).includes('takes no source'),
    );
    expect(said).toHaveLength(1);
  });
});
