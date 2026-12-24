import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGrid } from './property-grid-test-utils.js';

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

describe('war-property-grid history of several objects', () => {
  const objects = () => [start(), { a: 100, b: 200 }] as const;

  /** A grid whose app keeps the copy the grid writes. */
  async function open(history: object) {
    const [one, two] = objects();
    const kept: Record<string, object> = { one, two };
    let shown = 'one';
    const grid = await createGrid({ value: one, history });
    const seen = listen(grid, 'war-value-change');
    grid.addEventListener('war-value-change', (e) => {
      const { value } = (e as CustomEvent<{ value: object }>).detail;
      if (grid.value === value) kept[shown] = value;
    });
    const show = async (name: string) => {
      shown = name;
      grid.value = kept[name];
      await draw(grid);
    };
    return { grid, kept, show, seen };
  }

  it('PROP-A16-F07 starts over on another object unless told', async () => {
    const { grid, show } = await open({});
    await grid.setValue('a', 2, { record: true });
    await show('two');
    expect(grid.canUndo).toBe(false);
  });

  it('PROP-A16-F07 keeps one stack per object', async () => {
    const { grid, show } = await open({ perObject: true });
    await grid.setValue('a', 2, { record: true });
    const seen = vi.fn();
    grid.addEventListener('war-history-change', seen);
    await show('two');
    expect([grid.canUndo, seen.mock.calls.length]).toEqual([false, 1]);
    await grid.setValue('a', 101, { record: true });
    await show('one');
    expect(grid.getHistoryLength()).toBe(1);
    await grid.undo();
    expect(grid.value).toEqual(start());
    await show('two');
    await grid.undo();
    expect(grid.value).toEqual({ a: 100, b: 200 });
  });

  it('PROP-A16-F07 gives a selection of two one stack of its own', async () => {
    const [one, two] = objects();
    const onValueChange = vi.fn();
    const grid = await createGrid({
      objects: [one, two],
      history: { perObject: true },
      onValueChange,
    });
    await grid.setValue('a', 7, { record: true });
    const both = [...grid.objects!];
    expect(grid.getHistoryLength()).toBe(1);
    grid.objects = [both[0]!];
    await draw(grid);
    expect(grid.getHistoryLength()).toBe(0);
    grid.objects = both;
    await draw(grid);
    expect(grid.getHistoryLength()).toBe(1);
  });

  it('PROP-A16-F07 undoes an object that is no longer shown', async () => {
    const { grid, show, seen } = await open({ resetOn: 'never' });
    await grid.setValue('a', 2, { record: true });
    const written = grid.value;
    await show('two');
    const shown = grid.value;
    const onValueChange = vi.fn();
    grid.onValueChange = onValueChange;
    expect(await grid.undo()).toBe(true);
    expect(grid.value).toBe(shown);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(seen.at(-1)).toMatchObject({
      source: 'undo',
      newValue: 1,
      targets: [start()],
    });
    expect(written).toEqual({ a: 2, b: 2 });
    expect(await grid.redo()).toBe(true);
    expect(seen.at(-1)).toMatchObject({ targets: [{ a: 2, b: 2 }] });
    expect(grid.value).toBe(shown);
  });

  /** A controlled grid: the app hands the copy back. */
  async function control(wrap = (copy: object) => copy, later = false) {
    const [one, two] = objects();
    const grid = await createGrid({
      value: one,
      history: { perObject: true },
      onValueChange: (next: object) => {
        const back = () => (grid.value = wrap(next));
        if (later) setTimeout(back);
        else back();
      },
    });
    const show = async (value: object) => {
      grid.value = value;
      await draw(grid);
    };
    return { grid, two, show };
  }

  it.each([false, true])(
    'PROP-A16-F07 keeps the steps of a controlled grid, copy back later: %s',
    async (later) => {
      const { grid, two, show } = await control(undefined, later);
      await grid.setValue('a', 2, { record: true });
      await draw(grid);
      await grid.setValue('b', 3, { record: true });
      await draw(grid);
      expect(grid.getHistoryLength()).toBe(2);
      const one = grid.value!;
      await show(two);
      expect(grid.getHistoryLength()).toBe(0);
      await show(one);
      expect(grid.getHistoryLength()).toBe(2);
      await grid.undo();
      await draw(grid);
      await grid.undo();
      await draw(grid);
      expect(grid.value).toEqual(start());
    },
  );

  it('PROP-A16-F07 keeps a transaction of a controlled grid across draws', async () => {
    const { grid } = await control();
    await grid.beginTransaction();
    await grid.setValue('a', 2, { record: true });
    await draw(grid);
    await grid.setValue('b', 3, { record: true });
    await draw(grid);
    expect(await grid.commitTransaction()).toBe(true);
    expect(grid.getHistoryLength()).toBe(1);
    await grid.undo();
    expect(grid.value).toEqual(start());
  });

  it.each<[boolean, number]>([
    [false, 1],
    [true, 0],
  ])(
    'PROP-A16-F07 reads a clone handed back as another object, later: %s',
    async (later, left) => {
      const { grid } = await control((copy) => ({ ...copy }), later);
      await grid.setValue('a', 2, { record: true });
      await draw(grid);
      await grid.setValue('b', 3, { record: true });
      await draw(grid);
      expect([grid.getHistoryLength(), grid.value]).toEqual([
        left,
        { a: 2, b: 3 },
      ]);
    },
  );

  it('PROP-A16-F07 keeps one stack for a store, which is one document', async () => {
    let data = start();
    let tell = () => {};
    const grid = await createGrid({
      history: { perObject: true },
      store: {
        getSnapshot: () => data,
        subscribe: (listener: () => void) => {
          tell = listener;
          return () => {};
        },
        update: (path: (string | number)[], value: unknown) => {
          data = { ...data, [path[0]!]: value };
          tell();
        },
      },
    });
    await grid.beginTransaction();
    await grid.setValue('a', 2, { record: true });
    await draw(grid);
    await grid.setValue('b', 3, { record: true });
    await draw(grid);
    expect(await grid.commitTransaction()).toBe(true);
    await draw(grid);
    expect(grid.getHistoryLength()).toBe(1);
    await grid.undo();
    expect(data).toEqual(start());
  });
});
