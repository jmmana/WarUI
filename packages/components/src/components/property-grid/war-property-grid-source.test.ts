import { afterEach, describe, expect, it } from 'vitest';
import { createGrid, getRow } from './property-grid-test-utils.js';
import type { WarPropertyGrid } from './war-property-grid.js';

afterEach(() => {
  document.body.innerHTML = '';
});

type Data = Record<string, unknown>;

const makeData = (): Data => ({ title: 'a', size: 1, tags: ['x'] });

const open = async (props: Partial<WarPropertyGrid> = {}) => {
  const grid = await createGrid({
    value: makeData(),
    updateStrategy: 'mutate',
    ...props,
  });
  await grid.updateComplete;
  const events: unknown[] = [];
  grid.addEventListener('war-conflict', (event) =>
    events.push((event as CustomEvent).detail),
  );
  return { grid, events };
};

const read = (grid: WarPropertyGrid) => grid.value as Data;

const getMark = (grid: WarPropertyGrid, key: string) =>
  getRow(grid, key).querySelector<HTMLElement>('[part="source-conflict"]');

const edit = async (grid: WarPropertyGrid, key: string, value: unknown) => {
  await grid.setValue(key, value);
  await grid.updateComplete;
};

const send = async (
  grid: WarPropertyGrid,
  data: Data,
  policy?: 'rebaseClean' | 'replaceAll' | 'keepLocal',
) => {
  await grid.updateSource(data, policy && { policy });
  await grid.updateComplete;
};

describe('war-property-grid: updateSource', () => {
  it('takes new values into clean rows and gives them a new copy', async () => {
    const { grid, events } = await open();
    await edit(grid, 'title', 'mine');
    await send(grid, { ...makeData(), size: 5 });
    expect(read(grid)).toEqual({ title: 'mine', size: 5, tags: ['x'] });
    expect(grid.getOriginalValue('size')).toBe(5);
    expect(grid.getDirtyPaths({ format: 'dot' })).toEqual(['title']);
    expect(events).toEqual([]);
    expect(grid.getConflicts()).toEqual([]);
  });

  it('raises a conflict where both sides changed', async () => {
    const { grid, events } = await open();
    await edit(grid, 'title', 'mine');
    await send(grid, { ...makeData(), title: 'theirs' });
    const clash = {
      path: 'title',
      original: 'a',
      local: 'mine',
      remote: 'theirs',
    };
    expect(read(grid)['title']).toBe('mine');
    expect(events).toEqual([clash]);
    expect(grid.getConflicts()).toEqual([clash]);
    expect(getMark(grid, 'title')!.textContent).toContain('theirs');
  });

  it('keeps the local value and stays dirty', async () => {
    const { grid } = await open();
    await edit(grid, 'title', 'mine');
    await send(grid, { ...makeData(), title: 'theirs' });
    getMark(grid, 'title')!
      .querySelector<HTMLButtonElement>('[part="keep-local"]')!
      .click();
    await grid.updateComplete;
    expect(getMark(grid, 'title')).toBeNull();
    expect(grid.getConflicts()).toEqual([]);
    expect(read(grid)['title']).toBe('mine');
    expect(grid.getOriginalValue('title')).toBe('theirs');
    expect(grid.isDirty).toBe(true);
  });

  it('takes the source value and is clean', async () => {
    const { grid } = await open();
    await edit(grid, 'title', 'mine');
    await send(grid, { ...makeData(), title: 'theirs' });
    expect(await grid.resolveConflict('title', 'remote')).toBe(true);
    await grid.updateComplete;
    expect(read(grid)['title']).toBe('theirs');
    expect(grid.isDirty).toBe(false);
    expect(await grid.resolveConflict('title', 'remote')).toBe(false);
  });

  it('resolves alone when the two values meet', async () => {
    const { grid, events } = await open();
    await edit(grid, 'title', 'same');
    await send(grid, { ...makeData(), title: 'same' });
    expect(events).toEqual([]);
    expect(grid.isDirty).toBe(false);
    await edit(grid, 'title', 'mine');
    await send(grid, { ...makeData(), title: 'theirs' });
    await edit(grid, 'title', 'theirs');
    expect(grid.getConflicts()).toEqual([]);
    expect(grid.isDirty).toBe(false);
  });

  it('follows several updates and a key the source took away', async () => {
    const { grid } = await open();
    await edit(grid, 'title', 'mine');
    await edit(grid, 'size', 2);
    await send(grid, { ...makeData(), title: 'b' });
    await send(grid, { title: 'c', tags: ['x'] });
    expect(grid.getConflicts()).toEqual([
      { path: 'title', original: 'a', local: 'mine', remote: 'c' },
      { path: 'size', original: 1, local: 2, remote: undefined },
    ]);
    await grid.resolveConflict('size', 'remote');
    expect('size' in read(grid)).toBe(false);
    // The source goes back to the original: nothing to choose any more.
    await send(grid, { title: 'a', tags: ['x'] });
    expect(grid.getConflicts()).toEqual([]);
    expect(grid.getDirtyPaths({ format: 'dot' })).toEqual(['title']);
  });

  it('removes a clean key the source no longer has', async () => {
    const { grid } = await open();
    await send(grid, { title: 'a', size: 1 });
    expect(read(grid)).toEqual({ title: 'a', size: 1 });
    expect(grid.isDirty).toBe(false);
  });

  it('keeps the edits quietly, or drops them, as the policy says', async () => {
    const { grid, events } = await open();
    await edit(grid, 'title', 'mine');
    await send(grid, { ...makeData(), title: 'theirs' }, 'keepLocal');
    expect([read(grid)['title'], events.length]).toEqual(['mine', 0]);
    expect(grid.getOriginalValue('title')).toBe('theirs');
    await send(grid, { ...makeData(), title: 'new' }, 'replaceAll');
    expect(read(grid)['title']).toBe('new');
    expect(grid.isDirty).toBe(false);
  });

  it('ends a conflict that is accepted or whose data is replaced', async () => {
    const { grid } = await open();
    await edit(grid, 'title', 'mine');
    await edit(grid, 'size', 2);
    await send(grid, { ...makeData(), title: 'theirs', size: 3 });
    grid.acceptChanges(['title']);
    expect(grid.getConflicts().map((one) => one.path)).toEqual(['size']);
    grid.markClean();
    expect(grid.getConflicts()).toEqual([]);
    await edit(grid, 'size', 5);
    await send(grid, { ...makeData(), size: 4 });
    grid.value = makeData();
    await grid.updateComplete;
    expect(grid.getConflicts()).toEqual([]);
    expect(grid.isDirty).toBe(false);
  });

  it.each(['revertToOriginal', 'revertAll', 'discard', 'undo'])(
    'takes the source value once %s dropped the edit',
    async (way) => {
      const manual = way === 'discard';
      const { grid } = await open({
        ...(manual && { commitMode: 'manual' }),
        history: {},
        descriptors: { title: { defaultValue: 'a' }, size: {}, tags: {} },
      });
      if (manual) {
        // Only an edit made in the editor waits for `apply()`.
        const input = getRow(grid, 'title').querySelector<HTMLInputElement>(
          '[part="editor"]',
        )!;
        input.value = 'mine';
        input.dispatchEvent(new Event('change'));
        await grid.updateComplete;
      } else await grid.setValue('title', 'mine', { record: true });
      await send(grid, { ...makeData(), title: 'theirs' });
      if (way === 'revertToOriginal') await grid.revertToOriginal('title');
      else if (way === 'discard') grid.discard();
      else if (way === 'undo') await grid.undo();
      else await grid.resetAll({ target: 'original' });
      await grid.updateComplete;
      expect(read(grid)['title']).toBe('theirs');
      expect(grid.getOriginalValue('title')).toBe('theirs');
      expect(grid.getConflicts()).toEqual([]);
      expect(grid.isDirty).toBe(false);
      expect(getMark(grid, 'title')).toBeNull();
    },
  );

  it('keeps the conflict when a reset to default chose the value', async () => {
    for (const initial of ['Untitled', 'a']) {
      const { grid } = await open({
        descriptors: { title: { defaultValue: initial }, size: {}, tags: {} },
      });
      await edit(grid, 'title', 'mine');
      await send(grid, { ...makeData(), title: 'theirs' });
      await grid.resetToDefault('title');
      await grid.updateComplete;
      await send(grid, { ...makeData(), title: 'newer' });
      expect(read(grid)['title']).toBe(initial);
      expect(grid.getConflicts()).toEqual([
        { path: 'title', original: 'a', local: initial, remote: 'newer' },
      ]);
      expect(grid.isDirty).toBe(true);
      grid.remove();
    }
  });

  it('counts the dirty rows right in the draw that takes their value', async () => {
    const { grid } = await open({ showChangeSummary: true });
    const dirty: boolean[] = [];
    grid.addEventListener('war-dirty-change', (event) =>
      dirty.push((event as CustomEvent<{ dirty: boolean }>).detail.dirty),
    );
    await edit(grid, 'title', 'mine');
    await send(grid, { ...makeData(), title: 'theirs' });
    await edit(grid, 'title', 'a');
    expect(read(grid)['title']).toBe('theirs');
    expect(grid.getDirtyPaths({ format: 'dot' })).toEqual([]);
    expect(dirty).toEqual([true, false]);
  });

  it('compares a list whole', async () => {
    const { grid } = await open();
    await edit(grid, 'tags.0', 'mine');
    await send(grid, { ...makeData(), tags: ['x', 'y'] });
    expect(grid.getConflicts()).toEqual([
      { path: 'tags', original: ['x'], local: ['mine'], remote: ['x', 'y'] },
    ]);
  });

  it('sees an edit that still waits for apply()', async () => {
    const { grid } = await open({ commitMode: 'manual' });
    await edit(grid, 'title', 'mine');
    await send(grid, { ...makeData(), title: 'theirs' });
    expect(grid.getConflicts()).toEqual([
      { path: 'title', original: 'a', local: 'mine', remote: 'theirs' },
    ]);
  });

  it('leaves prototype keys of the new data alone', async () => {
    const { grid } = await open();
    const text = '{"title":"a","size":1,"tags":["x"],"__proto__":{"p":1}}';
    await send(grid, JSON.parse(text) as Data);
    expect(Object.getPrototypeOf(read(grid))).toBe(Object.prototype);
    expect(Object.keys(read(grid))).toEqual(['title', 'size', 'tags']);
    expect(({} as { p?: number }).p).toBeUndefined();
  });

  it('tells the undo steps about a value taken from the source', async () => {
    const { grid } = await open({
      history: { onExternalConflict: 'invalidate' },
    });
    await grid.setValue('title', 'mine', { record: true });
    await send(grid, { ...makeData(), title: 'theirs' });
    expect(grid.getHistoryLength()).toBe(1);
    await grid.resolveConflict('title', 'remote');
    expect(grid.getHistoryLength()).toBe(0);
  });
});
