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
  { id: 'done', title: 'Done' },
];
const cards = [
  { id: 'a', title: 'Alpha', columnId: 'todo', team: 'n' },
  { id: 'b', title: 'Beta', columnId: 'todo', team: 's' },
  { id: 'c', title: 'Gamma', columnId: 'todo', team: 's' },
];
const mount = (options: Partial<WarKanban> = {}) =>
  mountBoard({ columns, cards, reorderable: true, ...options });
const card = (board: WarKanban, id: string) =>
  findAll(board, `[data-card-id="${id}"]`)[0]!;
const readFocus = (board: WarKanban): string | undefined =>
  (board.shadowRoot!.activeElement as HTMLElement | null)?.dataset['cardId'];
async function key(
  board: WarKanban,
  name: string,
  init: KeyboardEventInit = {},
) {
  board.shadowRoot!.activeElement!.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: name,
      bubbles: true,
      composed: true,
      ...init,
    }),
  );
  await settle(board);
}
const readLive = async (): Promise<string> => {
  await new Promise((resolve) => setTimeout(resolve, 150));
  return document.querySelector('[aria-live="polite"]')!.textContent ?? '';
};

it('crosses lanes with the arrows and jumps between them', async () => {
  const board = await mount({ swimlaneField: 'team' });
  card(board, 'a').focus();
  await key(board, 'ArrowDown');
  expect(readFocus(board)).toBe('b');
  await key(board, 'ArrowUp', { ctrlKey: true });
  expect(readFocus(board)).toBe('a');
  await key(board, 'ArrowDown', { ctrlKey: true });
  expect(readFocus(board)).toBe('b');
});

it('extends the selection with Shift and the arrows', async () => {
  const board = await mount({ selectionMode: 'multiple' });
  card(board, 'a').focus();
  await key(board, 'ArrowDown', { shiftKey: true });
  await key(board, 'ArrowDown', { shiftKey: true });
  expect([...board.selectedIds!].sort()).toEqual(['a', 'b', 'c']);
  expect(readFocus(board)).toBe('c');
});

it('keeps focus on the board when the focused card goes away', async () => {
  const board = await mount();
  const seen = vi.fn();
  board.addEventListener('war-focus-restored', (event) => {
    seen((event as CustomEvent<unknown>).detail);
  });
  card(board, 'b').focus();
  board.cards = cards.filter((item) => item.id !== 'b');
  await settle(board);
  expect(readFocus(board)).toBe('c');
  expect(seen).toHaveBeenCalledWith({
    oldId: 'b',
    newId: 'c',
    reason: 'removed',
  });
});

it('gives the controls of a card their own tab stops on request', async () => {
  const board = await mount({
    editable: true,
    keyboard: { interiorFocusKey: 'F2' },
  });
  card(board, 'a').focus();
  await key(board, 'F2');
  const active = board.shadowRoot!.activeElement as HTMLElement;
  expect(active.getAttribute('data-action')).toBe('edit-card');
  expect(card(board, 'a').tabIndex).toBe(-1);
  await key(board, 'Escape');
  expect(readFocus(board)).toBe('a');
  expect(card(board, 'a').tabIndex).toBe(0);
  expect(active.getAttribute('tabindex')).toBe('-1');
});

it('announces the app message, asked before the board code arrives', async () => {
  const board = await mount();
  board.announce('Saved by the server');
  await settle(board);
  expect(await readLive()).toContain('Saved by the server');
});

it('reverts a move the server does not answer in time', async () => {
  const board = await mount({ moveTimeout: 20 });
  const seen = vi.fn();
  board.addEventListener('war-move-timeout', seen);
  board.addEventListener('war-card-move', (event) => {
    (
      event as CustomEvent<{ waitUntil(p: Promise<unknown>): void }>
    ).detail.waitUntil(new Promise(() => {}));
  });
  await press(board, 'a', ' ', 'ArrowRight', ' ');
  expect(board.cards.find((item) => item.id === 'a')?.['columnId']).toBe(
    'done',
  );
  await new Promise((resolve) => setTimeout(resolve, 60));
  await settle(board);
  expect(seen).toHaveBeenCalledTimes(1);
  expect(board.cards.find((item) => item.id === 'a')?.['columnId']).toBe(
    'todo',
  );
});

it('limits the history and refuses to undo a card that is gone', async () => {
  const board = await mount({ keyboard: { historyLimit: 1 } });
  await press(board, 'a', ' ', 'ArrowRight', ' ');
  await settle(board);
  await press(board, 'b', ' ', 'ArrowRight', ' ');
  await settle(board);
  board.cards = board.cards.filter((item) => item.id !== 'b');
  await settle(board);
  expect(board.undo()).toBe(false);
  expect(await readLive()).toContain('no longer on the board');
});

it('reads out the reason the app refuses with', async () => {
  const board = await mount();
  board.addEventListener('war-card-move', (event) => {
    (event as CustomEvent<{ waitUntil(p: Promise<unknown>): void }>).detail
      // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors
      .waitUntil(Promise.reject('The sprint is closed'));
  });
  await press(board, 'a', ' ', 'ArrowRight', ' ');
  await settle(board);
  await new Promise((resolve) => setTimeout(resolve, 150));
  expect(document.querySelector('[aria-live="assertive"]')!.textContent).toBe(
    'Move failed, Alpha returned to To Do. The sprint is closed',
  );
});
