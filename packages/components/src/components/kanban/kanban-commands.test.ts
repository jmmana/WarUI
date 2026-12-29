import { afterEach, expect, it, vi } from 'vitest';
import {
  findAll,
  mountBoard,
  readColumn,
  settle,
} from './__fixtures__/kanban-adapter.js';
import { withKanbanFocusReturn } from './focus-return.js';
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
      cancelable: true,
      ...init,
    }),
  );
  await settle(board);
}
const listen = (board: WarKanban, name: string): unknown[] => {
  const seen: unknown[] = [];
  board.addEventListener(name, (event) =>
    seen.push((event as CustomEvent).detail),
  );
  return seen;
};
const items = (board: WarKanban) => findAll(board, '[role="menuitem"]');
const choose = async (board: WarKanban, label: string) => {
  items(board)
    .find((item) => item.textContent.trim() === label)!
    .click();
  await settle(board);
};

it('focuses a card from code and rejects an unknown id', async () => {
  const board = await mount();
  const seen = listen(board, 'war-command');
  await board.focusCard('b');
  expect(readFocus(board)).toBe('b');
  expect(seen).toEqual([
    { commandId: 'focus.card', cardId: 'b', source: 'api' },
  ]);
  await expect(board.focusCard('nope')).rejects.toMatchObject({
    code: 'CARD_NOT_FOUND',
  });
});

it('tells the same command from a key and from code apart by its source', async () => {
  const board = await mount();
  const seen = listen(board, 'war-command');
  card(board, 'a').focus();
  await key(board, 'ArrowDown');
  await board.executeCommand('focus.down', 'a');
  expect(seen).toEqual([
    { commandId: 'focus.down', cardId: 'a', source: 'keyboard' },
    { commandId: 'focus.down', cardId: 'a', source: 'api' },
  ]);
});

it('rebinds keys, reports a taken one and lets the author take it', async () => {
  const board = await mount({
    keyboard: { keymap: { 'focus.down': 'j', 'focus.up': 'Enter' } },
  });
  const conflicts = listen(board, 'war-keymap-conflict');
  card(board, 'a').focus();
  await key(board, 'j');
  expect(readFocus(board)).toBe('b');
  await key(board, 'ArrowDown');
  expect(readFocus(board)).toBe('b');
  await key(board, 'Enter');
  expect(readFocus(board)).toBe('b');
  board.keyboard = {
    keymap: { 'focus.up': 'Enter' },
    keymapOverride: true,
  };
  await settle(board);
  await key(board, 'Enter');
  expect(readFocus(board)).toBe('a');
  expect(conflicts.at(-1)).toEqual({
    binding: 'Enter',
    commandIds: ['card.open', 'focus.up'],
  });
});

it('moves a card from the menu and gives focus back on Escape', async () => {
  const board = await mount();
  const moves = listen(board, 'war-card-move');
  card(board, 'a').focus();
  await key(board, 'F10', { shiftKey: true });
  expect(items(board)[0]!.getAttribute('aria-disabled')).toBe('true');
  await key(board, 'Escape');
  expect(items(board)).toHaveLength(0);
  expect(readFocus(board)).toBe('a');
  await key(board, 'ContextMenu');
  await choose(board, 'Done');
  expect(readColumn(board, 'done')).toEqual(['a']);
  expect(moves).toMatchObject([{ toColumnId: 'done', reason: 'menu' }]);
});

it('moves to a position, and refuses a number outside the column', async () => {
  const board = await mount();
  card(board, 'c').focus();
  await board.executeCommand('card.moveToTop', 'c');
  await settle(board);
  expect(readColumn(board, 'todo')).toEqual(['c', 'a', 'b']);
  const moves = listen(board, 'war-card-move');
  await board.executeCommand('card.moveUp', 'c');
  expect(moves).toHaveLength(0);
  await board.executeCommand('card.moveMenu', 'c');
  await choose(board, 'Move to position…');
  const input = findAll(board, 'input[type="number"]')[0] as HTMLInputElement;
  const form = input.closest('form')!;
  input.value = '9';
  form.dispatchEvent(new Event('submit', { cancelable: true }));
  expect(form.querySelector('[role="alert"]')!.textContent).toContain('1 to 3');
  input.value = '2';
  form.dispatchEvent(new Event('submit', { cancelable: true }));
  await settle(board);
  expect(readColumn(board, 'todo')).toEqual(['a', 'c', 'b']);
});

it('jumps by typing, wrapping around, with the app matcher', async () => {
  const board = await mount();
  card(board, 'b').focus();
  await key(board, 'a');
  expect(readFocus(board)).toBe('a');
  const matcher = vi.fn(
    (item: { id: string }, query: string) => item.id === query,
  );
  board.keyboard = { typeahead: { matcher, timeout: 0 } };
  await settle(board);
  await new Promise((resolve) => setTimeout(resolve, 5));
  await key(board, 'c');
  expect(readFocus(board)).toBe('c');
  expect(matcher).toHaveBeenCalled();
});

it('draws a menu button when asked, with its items, events and place', async () => {
  const board = await mount({
    cards: [...cards, { id: 'd', title: 'Delta', columnId: 'done' }],
    keyboard: {
      moveMenu: {
        button: true,
        insertPosition: 'top',
        includeCurrent: false,
        items: (_, all) => [
          ...all,
          { id: 'mine', label: 'Archive', action: () => undefined },
        ],
      },
    },
  });
  const events = listen(board, 'war-move-menu-open');
  const closed = listen(board, 'war-move-menu-close');
  const button = findAll(
    board,
    '[data-card-id="a"] [data-action="move-menu"]',
  )[0]!;
  expect(button.getAttribute('aria-label')).toBe('Move Alpha');
  expect(button.getAttribute('aria-haspopup')).toBe('menu');
  button.click();
  await settle(board);
  expect(button.getAttribute('aria-expanded')).toBe('true');
  expect(items(board).map((item) => item.dataset['item'])).not.toContain(
    'column:todo',
  );
  expect(items(board).at(-1)!.textContent!.trim()).toBe('Archive');
  await choose(board, 'Done');
  expect(readColumn(board, 'done')).toEqual(['a', 'd']);
  expect(events).toEqual([{ cardId: 'a' }]);
  expect(closed).toEqual([{ cardId: 'a' }]);
});

it('closes the menu of a card that is deleted and keeps focus on the board', async () => {
  const board = await mount();
  card(board, 'a').focus();
  await key(board, 'ContextMenu');
  board.cards = cards.slice(1);
  await settle(board);
  expect(items(board)).toHaveLength(0);
  expect(readFocus(board)).toBe('b');
});

it('moves to a column and a place from the dialog and from code', async () => {
  const board = await mount();
  card(board, 'a').focus();
  await board.executeCommand('card.positionDialog', 'a');
  const column = findAll(board, 'select')[0] as HTMLSelectElement;
  column.value = 'done';
  const input = findAll(board, 'input[type="number"]')[0] as HTMLInputElement;
  input.value = '2';
  const form = input.closest('form')!;
  form.dispatchEvent(new Event('submit', { cancelable: true }));
  expect(form.querySelector('[role="alert"]')!.textContent).toContain('1 to 1');
  input.value = '1';
  form.dispatchEvent(new Event('submit', { cancelable: true }));
  await settle(board);
  expect(readColumn(board, 'done')).toEqual(['a']);
  expect(readFocus(board)).toBe('a');
  await board.executeCommand('card.move', 'b', { columnId: 'done', index: 0 });
  await settle(board);
  expect(readColumn(board, 'done')).toEqual(['b', 'a']);
  expect(await board.executeCommand('card.move', 'b', { index: 0 })).toBe(
    false,
  );
});

it('keeps Tab and Escape, honours the platform and turns a command off', async () => {
  const board = await mount({
    keyboard: {
      platform: 'mac',
      keymap: {
        'focus.down': 'Tab',
        'selection.clear': false,
        'card.moveToTop': 'Mod+m',
        'focus.right': false,
      },
    },
  });
  const conflicts = listen(board, 'war-keymap-conflict');
  board.keyboard = { ...board.keyboard };
  await settle(board);
  expect(conflicts).toEqual([
    { binding: 'Tab', commandIds: ['focus.down'], reason: 'reserved' },
  ]);
  card(board, 'c').focus();
  await key(board, 'm', { ctrlKey: true });
  expect(readColumn(board, 'todo')).toEqual(['a', 'b', 'c']);
  await key(board, 'm', { metaKey: true });
  expect(readColumn(board, 'todo')).toEqual(['c', 'a', 'b']);
});

it('drives the column, the active item and a keyboard move from code', async () => {
  const board = await mount({
    collapsible: true,
    collapsedColumnIds: ['done'],
    cards: [...cards, { id: 'd', title: 'Delta', columnId: 'done' }],
  });
  await board.focusCard('d');
  expect(board.collapsedColumnIds).not.toContain('done');
  expect(readFocus(board)).toBe('d');
  expect(board.activeItem).toBe('d');
  expect(
    await board.executeCommand('focus.column', undefined, { columnId: 'todo' }),
  ).toBe(true);
  expect(
    (board.shadowRoot!.activeElement as HTMLElement).dataset['columnId'],
  ).toBe('todo');
  expect(await board.executeCommand('move.start', 'a')).toBe(true);
  expect(await board.executeCommand('move.cancel')).toBe(true);
  expect(await board.executeCommand('move.cancel')).toBe(false);
  expect(readColumn(board, 'todo')).toEqual(['a', 'b', 'c']);
});

it('returns focus after an overlay of the app, to a copy or a neighbour', async () => {
  const board = await mount();
  card(board, 'b').focus();
  const outside = document.body.appendChild(document.createElement('button'));
  await withKanbanFocusReturn(board, () => outside.focus());
  expect(readFocus(board)).toBe('b');
  await withKanbanFocusReturn(board, () => {
    outside.focus();
    board.cards = cards.filter((item) => item.id !== 'b');
  });
  expect(readFocus(board)).toBe('c');
  await withKanbanFocusReturn(board, () => {
    outside.focus();
    board.cards = [
      ...board.cards,
      { id: 'copy', title: 'Copy', columnId: 'todo' },
    ];
  });
  expect(readFocus(board)).toBe('copy');
  board.keyboard = { restoreFocusOnClose: false };
  await withKanbanFocusReturn(board, () => outside.focus());
  expect(document.activeElement).toBe(outside);
});

const press = async (board: WarKanban, id: string, key: string) => {
  card(board, id).dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
  );
  await board.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 0));
};
const getOrder = (board: WarKanban) =>
  board.cards.map((item) => `${item.id}:${item.columnId}`).join(' ');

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
