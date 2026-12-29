import { afterEach, expect, it } from 'vitest';
import { findAll, mountBoard } from './__fixtures__/kanban-adapter.js';
import type { WarKanban } from './full.js';

afterEach(() => document.body.replaceChildren());

const columns = [
  { id: 'todo', title: 'To Do' },
  { id: 'done', title: 'Done' },
];
const cards = [
  { id: 'a', title: 'Alpha', columnId: 'todo' },
  { id: 'b', title: 'Beta', columnId: 'todo' },
  { id: 'c', title: 'Gamma', columnId: 'todo' },
];
const mount = (options: Partial<WarKanban> = {}) =>
  mountBoard({ columns, cards, reorderable: true, ...options });
const card = (board: WarKanban, id: string) =>
  findAll(board, `[data-card-id="${id}"]`)[0]!;
const readFocus = (board: WarKanban): string | undefined =>
  (board.shadowRoot!.activeElement as HTMLElement | null)?.dataset['cardId'];
const press = async (board: WarKanban, id: string, key: string) => {
  card(board, id).dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
  );
  await board.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 0));
};
const getOrder = (board: WarKanban) =>
  board.cards.map((item) => `${item.id}:${String(item.columnId)}`).join(' ');

it('draws the chosen placeholder and marks the target column of a move', async () => {
  const board = await mount();
  board.reorderable = true;
  board.keyboard = { movePlaceholder: 'outline' };
  await board.updateComplete;
  card(board, 'a').focus();
  await press(board, 'a', ' ');
  await press(board, 'a', 'ArrowDown');
  const find = (selector: string) =>
    board.renderRoot.querySelector<HTMLElement>(selector);
  expect(find('.war-kanban-drop')!.style.borderStyle).toBe('dashed');
  expect(find('.war-kanban-drop')!.getAttribute('aria-hidden')).toBe('true');
  expect(find('[data-move-target]')!.dataset['columnId']).toBe('todo');
  await press(board, 'a', 'Escape');
  expect(find('[data-move-target]')).toBeNull();
});

it('cancels a move when focus leaves the board, and can turn moves off', async () => {
  const board = await mount();
  board.reorderable = true;
  const ends: boolean[] = [];
  board.addEventListener('war-card-drag-end', (event) =>
    ends.push((event as CustomEvent<{ isDropped: boolean }>).detail.isDropped),
  );
  await board.updateComplete;
  const before = getOrder(board);
  card(board, 'a').focus();
  await press(board, 'a', ' ');
  await press(board, 'a', 'ArrowDown');
  card(board, 'a').blur();
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(ends).toEqual([false]);
  expect(getOrder(board)).toBe(before);
  board.keyboard = { keyboardMove: false };
  card(board, 'a').focus();
  await press(board, 'a', ' ');
  expect(board.renderRoot.querySelector('.war-kanban-drop')).toBeNull();
});

it('applies each step of a live move and puts the card back on Escape', async () => {
  const board = await mount();
  board.reorderable = true;
  board.keyboard = { commitMode: 'live' };
  board.addEventListener('war-card-move', () => undefined);
  await board.updateComplete;
  const before = getOrder(board);
  card(board, 'a').focus();
  await press(board, 'a', ' ');
  await press(board, 'a', 'ArrowDown');
  expect(getOrder(board)).not.toBe(before);
  expect(readFocus(board)).toBe('a');
  await press(board, 'a', 'Escape');
  expect(getOrder(board)).toBe(before);
});

it('says why a target refuses a move, or passes it with skip', async () => {
  const board = await mount();
  board.columns = [
    { id: 'todo', title: 'To do' },
    { id: 'doing', title: 'Doing' },
    { id: 'done', title: 'Done' },
  ];
  board.reorderable = true;
  board.canDrop = ({ toColumnId }) => toColumnId !== 'doing' || 'Doing is full';
  await board.updateComplete;
  const find = (selector: string) =>
    board.renderRoot.querySelector<HTMLElement>(selector);
  const said = async () => {
    await new Promise((resolve) => setTimeout(resolve, 250));
    return document.querySelector('[data-war-live-region="polite"]')!
      .textContent;
  };
  card(board, 'a').focus();
  await press(board, 'a', ' ');
  await press(board, 'a', 'ArrowRight');
  expect(find('[data-move-target]')!.dataset['columnId']).toBe('doing');
  expect(find('.war-kanban-drop')!.textContent).toBe('\u26D4');
  expect(await said()).toContain('Doing is full');
  await press(board, 'a', 'Escape');
  board.keyboard = { blockedTargetBehavior: 'skip' };
  card(board, 'a').focus();
  await press(board, 'a', ' ');
  await press(board, 'a', 'ArrowRight');
  expect(find('[data-move-target]')!.dataset['columnId']).toBe('done');
  expect(await said()).toContain('Doing is full');
});

it('leaves typed letters and Shift+F10 alone until the page asks', async () => {
  const board = await mount();
  card(board, 'a').focus();
  const isKept = async (name: string, shiftKey = false): Promise<boolean> => {
    const event = new KeyboardEvent('keydown', {
      key: name,
      shiftKey,
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    card(board, 'a').dispatchEvent(event);
    await board.updateComplete;
    return event.defaultPrevented;
  };
  expect(await isKept('b')).toBe(false);
  expect(await isKept('F10', true)).toBe(false);
  board.keyboard = { typeahead: true, moveMenu: { button: true } };
  await board.updateComplete;
  expect(await isKept('b')).toBe(true);
  card(board, 'a').focus();
  // Still inside the typing pause, so the query is now "bz": no match.
  expect(await isKept('z')).toBe(false);
  card(board, 'a').focus();
  expect(await isKept('F10', true)).toBe(true);
});
