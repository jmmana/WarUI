import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import { createGrid, getEditor, getRoot } from './property-grid-test-utils.js';
import type { WarPropertyHistoryOptions } from './property-grid-types.js';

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

const value = () => ({ width: 120, text: 'Ok' });
const getWidth = (grid: Grid) => (grid.value as { width: number }).width;
const getRow = (grid: Grid) =>
  getRoot(grid).querySelector<HTMLElement>('[data-row]')!;
const getButton = (grid: Grid, name: string) =>
  getRoot(grid).querySelector<HTMLButtonElement>(`[aria-label="${name}"]`);

/** False when the grid took the key. */
const press = (
  target: HTMLElement,
  key: string,
  mods: KeyboardEventInit = {},
) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      ...mods,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );

async function edit(grid: Grid, ...widths: number[]): Promise<void> {
  for (const width of widths)
    await grid.setValue('width', width, { record: true });
  await draw(grid);
}

const listen = (grid: Grid, type: string) => {
  const seen: Record<string, unknown>[] = [];
  grid.addEventListener(type, (e) =>
    seen.push((e as CustomEvent<Record<string, unknown>>).detail),
  );
  return seen;
};

describe('war-property-grid undo and redo', () => {
  it('PROP-A16-F01 undoes and redoes the editor and the object', async () => {
    const grid = await createGrid({ value: value(), history: true });
    expect(await grid.undo()).toBe(false);
    await edit(grid, 200);
    expect(grid.getHistoryLength()).toBe(1);
    expect(await grid.undo()).toBe(true);
    await draw(grid);
    expect([getWidth(grid), getEditor(grid, 'width').value]).toEqual([
      120,
      '120',
    ]);
    expect(await grid.redo()).toBe(true);
    expect(getWidth(grid)).toBe(200);
  });

  it.each<[string, boolean | WarPropertyHistoryOptions]>([
    ['history: false', false],
    ['enabled: false', { enabled: false }],
  ])('PROP-A16-F01 %s records nothing and clears', async (_, off) => {
    const grid = await createGrid({ value: value() });
    await edit(grid, 200, 210);
    grid.history = off;
    await draw(grid);
    expect([grid.getHistoryLength(), grid.canUndo]).toEqual([0, false]);
    await edit(grid, 220);
    expect(await grid.undo()).toBe(false);
    expect(await grid.redo()).toBe(false);
    expect(getWidth(grid)).toBe(220);
    grid.history = true;
    await draw(grid);
    expect(grid.getHistoryLength()).toBe(0);
  });

  it('PROP-A16-F02 takes the default keys and passes them on when empty', async () => {
    const grid = await createGrid({ value: value() });
    expect(press(getRow(grid), 'z', { ctrlKey: true })).toBe(true);
    await edit(grid, 200);
    expect(press(getRow(grid), 'z', { metaKey: true })).toBe(false);
    await draw(grid);
    expect(getWidth(grid)).toBe(120);
    expect(press(getRow(grid), 'Z', { ctrlKey: true, shiftKey: true })).toBe(
      false,
    );
    await draw(grid);
    expect(getWidth(grid)).toBe(200);
    press(getRow(grid), 'z', { ctrlKey: true });
    await draw(grid);
    expect(press(getRow(grid), 'y', { ctrlKey: true })).toBe(false);
    await draw(grid);
    expect(getWidth(grid)).toBe(200);
  });

  it('PROP-A16-F02 takes a custom map in place of the defaults', async () => {
    const grid = await createGrid({
      value: value(),
      history: { keyboard: { undo: 'Alt+Backspace' } },
    });
    await edit(grid, 200);
    expect(press(getRow(grid), 'z', { ctrlKey: true })).toBe(true);
    expect(press(getRow(grid), 'Backspace', { altKey: true })).toBe(false);
    await draw(grid);
    expect(getWidth(grid)).toBe(120);
    const table = getRoot(grid).querySelector('[part="grid"]')!;
    expect(table.getAttribute('aria-keyshortcuts')).toBe('Alt+Backspace');
    // With nothing left to undo the row does not take it as Delete.
    expect(press(getRow(grid), 'Backspace', { altKey: true })).toBe(true);
    grid.history = { keyboard: false };
    await edit(grid, 300);
    expect(press(getRow(grid), 'z', { ctrlKey: true })).toBe(true);
    expect(table.hasAttribute('aria-keyshortcuts')).toBe(false);
    expect(getWidth(grid)).toBe(300);
  });

  it('PROP-A16-F02 reads other alphabets and leaves IME typing alone', async () => {
    const grid = await createGrid({ value: value() });
    await edit(grid, 200);
    const cyrillic = { ctrlKey: true, code: 'KeyZ' };
    press(getRow(grid), 'я', { ...cyrillic, isComposing: true });
    await draw(grid);
    expect(getWidth(grid)).toBe(200);
    // AZERTY: the key that says `w` sits where `z` is elsewhere.
    expect(press(getRow(grid), 'w', cyrillic)).toBe(true);
    expect(press(getRow(grid), 'я', cyrillic)).toBe(false);
    await draw(grid);
    expect(getWidth(grid)).toBe(120);
  });

  it('PROP-A16-F02 warns once about a key it cannot read', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const grid = await createGrid({
      value: value(),
      history: { keyboard: { undo: 'Hyper+Q', redo: 'Ctrl+' } },
    });
    await edit(grid, 200);
    press(getRow(grid), 'q', { ctrlKey: true });
    press(getRow(grid), 'q', { ctrlKey: true });
    const said = warn.mock.calls.filter(([text]) =>
      String(text).includes('key shortcut'),
    );
    expect(said).toHaveLength(2);
    expect(getWidth(grid)).toBe(200);
  });

  it('PROP-A16-F03 has its own buttons, marked while there is no step', async () => {
    const grid = await createGrid({
      value: value(),
      history: { showToolbar: true },
    });
    await draw(grid);
    expect([grid.canUndo, grid.canRedo]).toEqual([false, false]);
    expect(getRoot(grid).querySelector('[part="search"]')).toBeNull();
    const undo = () => getButton(grid, 'Undo')!;
    expect(undo().getAttribute('aria-disabled')).toBe('true');
    undo().click();
    await edit(grid, 200);
    expect(undo().getAttribute('aria-disabled')).toBe('false');
    undo().click();
    await draw(grid);
    expect(getWidth(grid)).toBe(120);
    expect(getButton(grid, 'Redo')!.getAttribute('aria-disabled')).toBe(
      'false',
    );
  });

  it('PROP-A16-F03 does not undo inside a transaction', async () => {
    const grid = await createGrid({ value: value() });
    await edit(grid, 200);
    let done: Promise<boolean> | undefined;
    await grid.transaction(() => {
      done = grid.undo();
    });
    expect(await done).toBe(false);
    expect(getWidth(grid)).toBe(200);
  });

  it('PROP-A16-F04 tells old and new values, targets and source', async () => {
    const start = value();
    const grid = await createGrid({ value: start });
    const before = listen(grid, 'war-change');
    const after = listen(grid, 'war-value-change');
    await edit(grid, 200);
    await edit(grid, 200);
    await grid.undo();
    await grid.redo();
    expect(after.map((e) => [e['oldValue'], e['newValue']])).toEqual([
      [120, 200],
      [200, 120],
      [120, 200],
    ]);
    for (const seen of [before, after])
      expect(seen.map((e) => e['source'])).toEqual(['api', 'undo', 'redo']);
    const targets = after.at(-1)!['targets'] as object[];
    expect(targets).toEqual([{ width: 200, text: 'Ok' }]);
    targets.length = 0;
    expect(await grid.undo()).toBe(true);
  });

  it('PROP-A16-F04 keeps no step of a vetoed change, and keeps a new value', async () => {
    const grid = await createGrid({
      value: value(),
      beforeChange: ({ next }) =>
        Number(next) > 500
          ? { value: 500 }
          : Number(next) < 0
            ? 'reject'
            : 'accept',
    });
    await edit(grid, -1);
    expect([getWidth(grid), grid.getHistoryLength()]).toEqual([120, 0]);
    await edit(grid, 900);
    expect([getWidth(grid), grid.getHistoryLength()]).toEqual([500, 1]);
  });

  it('PROP-A16-F04 gives an old object that later writes do not reach', async () => {
    const tags = ['a'];
    const grid = await createGrid({ value: { tags } });
    const seen = listen(grid, 'war-value-change');
    await grid.setValue('tags', ['b'], { record: true });
    tags.push('z');
    expect(seen[0]!['oldValue']).toEqual(['a']);
  });

  it('PROP-A16-F05 drops the oldest steps and says how many', async () => {
    const grid = await createGrid({ value: value(), history: { limit: 5 } });
    const evicted = listen(grid, 'war-history-evicted');
    await edit(grid, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10);
    expect(evicted.reduce((sum, e) => sum + Number(e['count']), 0)).toBe(5);
    while (await grid.undo());
    expect(getWidth(grid)).toBe(5);
    evicted.length = 0;
    grid.history = { limit: 1 };
    await draw(grid);
    expect(evicted).toEqual([{ count: 4, past: 0, future: 1 }]);
    await grid.redo();
    // The redo that is left is the next one.
    expect(getWidth(grid)).toBe(6);
  });

  it('PROP-A16-F05 keeps every step with 0', async () => {
    const grid = await createGrid({ value: value(), history: { limit: 0 } });
    const widths = Array.from({ length: 120 }, (_, i) => i);
    for (const width of widths)
      await grid.setValue('width', width, { record: true });
    expect(grid.getHistoryLength()).toBe(120);
  });

  it.each([-1, 2.5, Number.NaN])(
    'PROP-A16-F05 takes the default for a limit of %s',
    async (limit) => {
      setDevMode(true);
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const grid = await createGrid({ value: value(), history: { limit } });
      for (let width = 0; width < 110; width++)
        await grid.setValue('width', width, { record: true });
      expect(grid.getHistoryLength()).toBe(100);
      const said = warn.mock.calls.filter(([text]) =>
        String(text).includes('history.limit'),
      );
      expect(said).toHaveLength(1);
    },
  );
});
