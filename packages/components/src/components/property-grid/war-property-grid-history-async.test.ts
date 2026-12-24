import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createGrid,
  getEditor,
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
});

interface Call {
  readonly value: unknown;
  readonly accept: () => void;
  readonly refuse: () => void;
}

async function open(history: WarPropertyHistoryOptions = {}, extra = {}) {
  const calls: Call[] = [];
  const setValueAsync = (value: unknown) =>
    new Promise<void>((done, fail) => {
      const refuse = () => fail(new Error('offline'));
      calls.push({ value, accept: () => done(), refuse });
    });
  const grid = await createGrid({
    descriptors: { speed: { label: 'Speed', setValueAsync }, name: {} },
    value: { speed: 1, name: 'a' },
    history,
    ...extra,
  });
  await grid.updateComplete;
  return { grid, calls };
}

const tick = () => new Promise((done) => setTimeout(done, 5));
const read = (grid: { value?: object | undefined }) =>
  grid.value as { speed: number; name: string };
const RECORD = { record: true };

describe('war-property-grid history of async setters', () => {
  it('PROP-A16-F22 records only what the app accepted', async () => {
    const { grid, calls } = await open();
    const saved = grid.setValue('speed', 2, RECORD);
    await tick();
    expect([read(grid).speed, grid.getHistoryLength()]).toEqual([1, 0]);
    expect(getRow(grid, 'speed').getAttribute('aria-busy')).toBe('true');
    expect(getRow(grid, 'speed').getAttribute('part')).toContain('pending');
    expect(getEditor(grid, 'speed').value).toBe('2');
    calls[0]!.accept();
    expect(await saved).toBe(true);
    await grid.updateComplete;
    expect([read(grid).speed, grid.getHistoryLength()]).toEqual([2, 1]);
    expect(getRow(grid, 'speed').getAttribute('aria-busy')).toBeNull();
  });

  it('PROP-A16-F22 puts a refused value back and says so at once', async () => {
    const { grid, calls } = await open();
    const failed = vi.fn();
    grid.addEventListener('war-history-operation-failed', failed);
    const saved = grid.setValue('speed', 2, RECORD);
    await tick();
    calls[0]!.refuse();
    expect(await saved).toBe(false);
    await grid.updateComplete;
    expect([read(grid).speed, grid.getHistoryLength()]).toEqual([1, 0]);
    expect(getEditor(grid, 'speed').value).toBe('1');
    expect((failed.mock.calls[0]![0] as CustomEvent).detail).toMatchObject({
      path: ['speed'],
      operation: 'record',
    });
    await new Promise((done) => setTimeout(done, 200));
    const region = document.querySelector('[data-war-live-region="assertive"]');
    expect(region?.textContent).toBe('Speed could not be saved');
  });

  it('PROP-A16-F22 queues undos and keeps the order', async () => {
    const { grid, calls } = await open();
    void grid.setValue('speed', 2, RECORD);
    void grid.setValue('speed', 3, RECORD);
    await tick();
    expect(calls.map((c) => c.value)).toEqual([2]);
    calls[0]!.accept();
    await tick();
    calls[1]!.accept();
    await tick();
    const first = grid.undo();
    const second = grid.undo();
    await tick();
    expect(calls.map((c) => c.value)).toEqual([2, 3, 2]);
    calls[2]!.accept();
    await tick();
    calls[3]!.accept();
    expect([await first, await second]).toEqual([true, true]);
    expect([read(grid).speed, calls[3]!.value]).toEqual([1, 1]);
  });

  it('PROP-A16-F22 keeps the step of a refused undo', async () => {
    const { grid, calls } = await open();
    void grid.setValue('speed', 2, RECORD);
    await tick();
    calls[0]!.accept();
    await tick();
    const undone = grid.undo();
    await tick();
    calls[1]!.refuse();
    expect(await undone).toBe(false);
    expect([read(grid).speed, grid.canUndo, grid.canRedo]).toEqual([
      2,
      true,
      false,
    ]);
  });

  it('PROP-A16-F22 turns undo off while pending with block', async () => {
    const { grid, calls } = await open(
      { asyncMode: 'block' },
      {
        toolbar: true,
      },
    );
    await grid.setValue('name', 'b', RECORD);
    void grid.setValue('speed', 2, RECORD);
    await tick();
    expect(grid.canUndo).toBe(false);
    expect(await grid.undo()).toBe(false);
    const button = getRoot(grid).querySelector('[aria-label="Undo"]')!;
    expect(button.getAttribute('aria-disabled')).toBe('true');
    calls[0]!.accept();
    await tick();
    expect(grid.canUndo).toBe(true);
    expect(read(grid).name).toBe('b');
  });

  it('PROP-A16-F22 keeps a later edit behind a queued undo', async () => {
    const { grid, calls } = await open();
    void grid.setValue('speed', 2, RECORD);
    const undone = grid.undo();
    const later = grid.setValue('name', 'b', RECORD);
    await tick();
    calls[0]!.accept();
    await tick();
    calls[1]!.accept();
    await Promise.all([undone, later]);
    expect(read(grid)).toEqual({ speed: 1, name: 'b' });
    expect(grid.getHistoryLength()).toBe(1);
  });

  it('PROP-A16-F22 goes through the steps of a jump one by one', async () => {
    const { grid, calls } = await open();
    await grid.setValue('name', 'b', RECORD);
    void grid.setValue('speed', 2, RECORD);
    await tick();
    calls[0]!.accept();
    await tick();
    const jumped = grid.goTo(0);
    await tick();
    calls[1]!.accept();
    expect(await jumped).toBe(true);
    expect(read(grid)).toEqual({ speed: 1, name: 'a' });
  });

  it('PROP-A16-F22 ends a write that takes too long', async () => {
    const { grid } = await open({}, { loadTimeoutMs: 20 });
    expect(await grid.setValue('speed', 2, RECORD)).toBe(false);
    expect(read(grid).speed).toBe(1);
  });

  it('PROP-A16-F22 aborts and drops what is pending when the grid goes', async () => {
    const signals: AbortSignal[] = [];
    const grid = await createGrid({
      descriptors: {
        speed: {
          setValueAsync: (_: unknown, { signal }) =>
            new Promise<void>((_done, fail) => {
              signals.push(signal);
              signal.addEventListener('abort', () => fail(new Error('gone')));
            }),
        },
      },
      value: { speed: 1 },
      loadTimeoutMs: 5000,
    });
    const first = grid.setValue('speed', 2);
    const second = grid.setValue('speed', 3);
    await tick();
    grid.remove();
    expect([await first, await second, signals.length]).toEqual([
      false,
      false,
      1,
    ]);
    expect(signals[0]!.aborted).toBe(true);
  });

  it('PROP-A16-F22 answers an adapter command with a promise', async () => {
    const commands: WarPropertyHistoryCommand[] = [];
    const adapter: WarPropertyHistoryAdapter = {
      record: (command) => void commands.push(command),
      undo: () => commands[0]?.revert(),
      redo: () => commands[0]?.apply(),
      canUndo: () => true,
      canRedo: () => true,
      subscribe: () => () => {},
    };
    const { grid, calls } = await open({ adapter });
    void grid.setValue('speed', 2, RECORD);
    await tick();
    calls[0]!.accept();
    await tick();
    const reverted = commands[0]!.revert();
    await tick();
    calls[1]!.accept();
    expect(await reverted).toBe(true);
    expect(read(grid).speed).toBe(1);
  });

  it('PROP-A16-F22 lets an adapter wait before it takes a queued step back', async () => {
    const commands: WarPropertyHistoryCommand[] = [];
    const adapter: WarPropertyHistoryAdapter = {
      record: (command) => void commands.push(command),
      undo: async () => {
        await tick();
        await commands.at(-1)!.revert();
      },
      redo: () => {},
      canUndo: () => true,
      canRedo: () => true,
      subscribe: () => () => {},
    };
    const { grid, calls } = await open({ adapter });
    await grid.setValue('name', 'b', RECORD);
    void grid.setValue('speed', 2, RECORD);
    await tick();
    const undone = grid.undo();
    const later = grid.setValue('speed', 5, RECORD);
    calls[0]!.accept();
    await tick();
    await tick();
    expect(calls.map((c) => c.value)).toEqual([2, 1]);
    calls[1]!.accept();
    expect(await undone).toBe(true);
    await tick();
    calls[2]!.accept();
    expect([await later, read(grid).speed]).toEqual([true, 5]);
  });

  it('PROP-A16-F22 gives a command the app calls a turn of its own', async () => {
    const commands: WarPropertyHistoryCommand[] = [];
    const adapter: WarPropertyHistoryAdapter = {
      record: (command) => void commands.push(command),
      undo: () => {},
      redo: () => {},
      canUndo: () => true,
      canRedo: () => true,
      subscribe: () => () => {},
    };
    const { grid, calls } = await open({ adapter });
    void grid.setValue('speed', 2, RECORD);
    await tick();
    calls[0]!.accept();
    await tick();
    void grid.setValue('speed', 3, RECORD);
    await tick();
    const reverted = commands[0]!.revert();
    let isDone = false;
    void Promise.resolve(reverted).then(() => (isDone = true));
    await tick();
    expect(isDone).toBe(false);
    calls[1]!.accept();
    // Its turn came after the write, which left nothing for it to take back.
    expect(await reverted).toBe(false);
  });
});
