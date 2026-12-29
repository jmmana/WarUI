import { afterEach, expect, it } from 'vitest';
import { findAll, mountBoard, settle } from './__fixtures__/kanban-adapter.js';
import type { WarKanban } from './full.js';

afterEach(() => document.body.replaceChildren());

const columns = [
  { id: 'todo', title: 'To Do' },
  { id: 'doing', title: 'Doing' },
  { id: 'done', title: 'Done' },
];
const cards = [
  { id: 'a', title: 'Alpha', columnId: 'todo' },
  { id: 'c', title: 'Gamma', columnId: 'done' },
];
const mount = (options: Partial<WarKanban> = {}) =>
  mountBoard({ columns, cards, reorderable: true, ...options });
const readActive = (board: WarKanban): HTMLElement =>
  board.shadowRoot!.activeElement as HTMLElement;
async function key(board: WarKanban, name: string): Promise<void> {
  readActive(board).dispatchEvent(
    new KeyboardEvent('keydown', { key: name, bubbles: true, composed: true }),
  );
  await settle(board);
}
const focusHandle = (board: WarKanban, id: string): void =>
  findAll(board, `[data-column-id="${id}"] [data-handle]`)[0]!.focus();
const readOrder = (board: WarKanban): string[] =>
  board.columns.map((column) => column.id);

it('reaches the column header above the first card and moves along headers', async () => {
  const board = await mount({ keyboard: { headerFocusable: true } });
  findAll(board, '[data-card-id="a"]')[0]!.focus();
  await key(board, 'ArrowUp');
  expect(readActive(board).dataset['columnId']).toBe('todo');
  await key(board, 'ArrowRight');
  expect(readActive(board).dataset['columnId']).toBe('doing');
  await key(board, 'ArrowRight');
  expect(readActive(board).dataset['columnId']).toBe('done');
  await key(board, 'ArrowDown');
  expect(readActive(board).dataset['cardId']).toBe('c');
});

it('focuses the placeholder of an empty column and leaves it again', async () => {
  const board = await mount({ keyboard: { skipEmptyColumns: false } });
  findAll(board, '[data-card-id="a"]')[0]!.focus();
  await key(board, 'ArrowRight');
  expect(readActive(board).textContent.trim()).not.toBe('');
  expect(readActive(board).classList).toContain('war-kanban-none');
  await key(board, 'ArrowRight');
  expect(readActive(board).dataset['cardId']).toBe('c');
});

it('says the place of a moved column and puts it back with Escape', async () => {
  const board = await mount();
  focusHandle(board, 'todo');
  await key(board, 'ArrowRight');
  await new Promise((resolve) => setTimeout(resolve, 150));
  expect(document.querySelector('[aria-live="polite"]')!.textContent).toContain(
    'position 2 of 3',
  );
  await key(board, 'ArrowRight');
  expect(readOrder(board)).toEqual(['doing', 'done', 'todo']);
  await key(board, 'Escape');
  expect(readOrder(board)).toEqual(['todo', 'doing', 'done']);
});

it('does not move past a locked column and says so', async () => {
  const board = await mount({
    columns: [columns[0]!, { ...columns[1]!, locked: true }, columns[2]!],
  });
  focusHandle(board, 'todo');
  await key(board, 'ArrowRight');
  expect(readOrder(board)).toEqual(['todo', 'doing', 'done']);
  await new Promise((resolve) => setTimeout(resolve, 150));
  expect(document.querySelector('[aria-live="polite"]')!.textContent).toContain(
    'Doing is locked',
  );
});

it('draws columns as grids whose rows say if they are selected', async () => {
  const board = await mount({
    keyboard: { semantics: 'grid' },
    selectionMode: 'multiple',
  });
  const grids = findAll(board, '[role="grid"]');
  expect(grids.map((grid) => grid.getAttribute('aria-label'))).toEqual([
    'To Do',
    'Done',
  ]);
  const row = findAll(board, '[data-card-id="a"]')[0]!;
  expect(row.getAttribute('role')).toBe('row');
  expect(row.querySelector(':scope > [role="gridcell"]')).not.toBeNull();
  expect(row.getAttribute('aria-selected')).toBe('false');
  row.focus();
  readActive(board).dispatchEvent(
    new KeyboardEvent('keydown', {
      key: ' ',
      ctrlKey: true,
      bubbles: true,
      composed: true,
    }),
  );
  await settle(board);
  expect(row.getAttribute('aria-selected')).toBe('true');
});

it('is one Tab stop with headers reachable, and Enter goes into a header', async () => {
  const board = await mount({
    editable: true,
    keyboard: { headerFocusable: true },
  });
  const readStops = () =>
    findAll(board, '[part="board"] *').filter(
      (item) =>
        item.matches('button, input, select, a[href], [tabindex]') &&
        item.tabIndex >= 0 &&
        // A board action with no column of its own keeps its Tab stop.
        item.dataset['action'] !== 'add-column' &&
        !item.closest('[hidden]'),
    );
  expect(readStops().map((item) => item.dataset['cardId'])).toEqual(['a']);
  findAll(board, '[data-card-id="a"]')[0]!.focus();
  await key(board, 'ArrowUp');
  await key(board, 'Enter');
  expect(readActive(board).matches('button')).toBe(true);
  await key(board, 'Escape');
  expect(readActive(board).dataset['columnId']).toBe('todo');
  expect(readStops().map((item) => item.dataset['cardId'])).toEqual(['a']);
  board.keyboard = { headerFocusable: false };
  await settle(board);
  expect(readStops().length).toBeGreaterThan(1);
});
