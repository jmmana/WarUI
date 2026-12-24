import { afterEach, expect, it, vi } from 'vitest';
import {
  findAll,
  mountBoard,
  press,
  settle,
} from './__fixtures__/kanban-adapter.js';
import type { WarKanban } from './full.js';

afterEach(() => document.body.replaceChildren());

const columns = [
  { id: 'todo', title: 'To Do' },
  { id: 'doing', title: 'Doing' },
  { id: 'empty', title: 'Empty' },
  { id: 'done', title: 'Done' },
];
const cards = [
  ...[1, 2, 3, 4].map((n) => ({ id: `t${n}`, title: 'T', columnId: 'todo' })),
  ...[1, 2].map((n) => ({ id: `d${n}`, title: 'D', columnId: 'doing' })),
  { id: 'z1', title: 'Z', columnId: 'done' },
];
const mount = (options: Partial<WarKanban> = {}) =>
  mountBoard({ columns, cards, reorderable: true, ...options });

const readFocus = (board: WarKanban): string | undefined => {
  const element = board.shadowRoot!.activeElement as HTMLElement | null;
  // An empty column is focused on its placeholder.
  return (
    element?.dataset['cardId'] ??
    element?.closest<HTMLElement>('[data-column-id]')?.dataset['columnId']
  );
};
const readStops = (board: WarKanban): string[] =>
  findAll(board, '[data-card-id][tabindex="0"], section[tabindex="0"]').map(
    (item) => item.dataset['cardId'] ?? item.dataset['columnId']!,
  );

/** Focuses a card and presses keys on whatever has focus. */
async function walk(board: WarKanban, from: string, ...keys: string[]) {
  findAll(board, `[data-card-id="${from}"]`)[0]!.focus();
  for (const key of keys) {
    const [name, mod] = key.split('+').reverse() as [string, string?];
    board.shadowRoot!.activeElement!.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: name,
        ctrlKey: mod === 'Ctrl',
        bubbles: true,
        composed: true,
      }),
    );
    await settle(board);
  }
  return readFocus(board);
}

it('has one tab stop: a card, or the first column when there is none', async () => {
  expect(readStops(await mount())).toEqual(['t1']);
  document.body.replaceChildren();
  expect(readStops(await mount({ cards: [] }))).toEqual(['todo']);
  document.body.replaceChildren();
  const plain = await mountBoard({ columns, cards });
  expect(readStops(plain)).toEqual(['todo']);
});

it('wraps within a column only when asked', async () => {
  expect(await walk(await mount(), 't4', 'ArrowDown')).toBe('t4');
  document.body.replaceChildren();
  const board = await mount({ keyboard: { verticalWrap: true } });
  expect(await walk(board, 't4', 'ArrowDown')).toBe('t1');
  expect(await walk(board, 't1', 'ArrowUp')).toBe('t4');
});

it('returns to the card a column had with `remembered`', async () => {
  const board = await mount({
    keyboard: { horizontalTargetStrategy: 'remembered' },
  });
  expect(await walk(board, 't4', 'ArrowRight', 'ArrowLeft')).toBe('t4');
});

it('focuses an empty column when they are not skipped', async () => {
  expect(await walk(await mount(), 'd1', 'ArrowRight')).toBe('z1');
  document.body.replaceChildren();
  const board = await mount({ keyboard: { skipEmptyColumns: false } });
  expect(await walk(board, 'd1', 'ArrowRight')).toBe('empty');
});

it('jumps by page and to the ends of the board', async () => {
  const board = await mount({ keyboard: { pageSize: 2 } });
  expect(await walk(board, 't1', 'PageDown')).toBe('t3');
  expect(await walk(board, 't3', 'PageDown')).toBe('t4');
  expect(await walk(board, 't4', 'PageUp')).toBe('t2');
  expect(await walk(board, 't2', 'Ctrl+End')).toBe('z1');
  expect(await walk(board, 'z1', 'Ctrl+Home')).toBe('t1');
});

it('reports the focused card and can leave the keys to the browser', async () => {
  const board = await mount();
  const seen = vi.fn();
  board.addEventListener('war-focus-change', (event) => {
    seen((event as CustomEvent<unknown>).detail);
  });
  await walk(board, 't1', 'ArrowDown');
  expect(seen).toHaveBeenLastCalledWith({
    cardId: 't2',
    columnId: 'todo',
    previousCardId: 't1',
  });
  board.keyboard = { navigation: false };
  await settle(board);
  expect(await walk(board, 't1', 'ArrowDown')).toBe('t1');
  expect(findAll(board, '[data-card-id][tabindex="0"]')).toHaveLength(7);
  await press(board, 't1', 'x');
});
