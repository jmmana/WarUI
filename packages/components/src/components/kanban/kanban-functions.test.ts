import { afterEach, expect, it } from 'vitest';
import { WarKanban } from './full.js';

afterEach(() => document.body.replaceChildren());

const columns = [
  { id: 'todo', title: 'To Do' },
  { id: 'doing', title: 'Doing' },
];
const cards = [
  { id: 'a', title: 'Alpha', columnId: 'todo', labels: ['Bug', { text: 'Ops', color: 'var(--war-color-success)' }] },
  { id: 'b', title: 'Beta', columnId: 'todo' },
  { id: 'c', title: 'Gamma', columnId: 'todo' },
];

/** Mounts an editable board and waits for its features. */
async function mount(options: Partial<WarKanban> = {}): Promise<WarKanban> {
  const board = new WarKanban();
  Object.assign(board, { columns, cards, editable: true, reorderable: true, ...options });
  document.body.append(board);
  await board.updateComplete;
  return board;
}

const find = <T extends Element = HTMLElement>(board: WarKanban, selector: string): T =>
  board.shadowRoot!.querySelector<T>(selector)!;

/** Clicks an element of the board and waits for the render. */
async function click(board: WarKanban, selector: string, init: MouseEventInit = {}): Promise<void> {
  find(board, selector).dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, ...init }));
  await board.updateComplete;
}

/** Writes a title into the open editor and saves it with Enter. */
async function submit(board: WarKanban, title: string): Promise<void> {
  await board.updateComplete;
  const input = find<HTMLInputElement>(board, '[data-editor]');
  input.value = title;
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  await board.updateComplete;
}

it('draws the labels of a card as chips, with their color', async () => {
  const board = await mount();
  const chips = [...board.shadowRoot!.querySelectorAll('[data-card-id="a"] .war-kanban-label')];
  expect(chips.map((chip) => chip.textContent?.trim())).toEqual(['Bug', 'Ops']);
  expect(chips[0]!.querySelector('i')).toBeNull();
  expect(chips[1]!.querySelector('i')!.getAttribute('style')).toContain('var(--war-color-success)');
});

it('renames a card, and adds, renames and deletes a column', async () => {
  const board = await mount();
  await click(board, '[data-card-id="a"] [data-action="edit-card"]');
  await submit(board, 'Renamed');
  expect(board.cards[0]!.title).toBe('Renamed');
  await click(board, '[data-action="add-column"]');
  await submit(board, 'Done');
  expect(board.columns.map((column) => column.title)).toEqual(['To Do', 'Doing', 'Done']);
  await click(board, '[data-column-id="doing"] [data-action="edit-column"]');
  await submit(board, 'Review');
  expect(board.columns[1]!.title).toBe('Review');
  await click(board, '[data-column-id="todo"] [data-action="delete-column"]');
  expect(board.columns.map((column) => column.title)).toEqual(['Review', 'Done']);
  expect(board.cards).toEqual([]);
});

it('selects several cards with Ctrl or Cmd click and moves them together', async () => {
  const board = await mount({ selectionMode: 'multiple' });
  await click(board, '[data-card-id="a"]', { ctrlKey: true });
  await click(board, '[data-card-id="c"]', { metaKey: true });
  expect(board.selectedIds).toEqual(['a', 'c']);
  const list = find<HTMLSelectElement>(board, '[data-move-to]');
  list.value = 'doing';
  list.dispatchEvent(new Event('change', { bubbles: true }));
  await board.updateComplete;
  expect(board.cards.filter((card) => card['columnId'] === 'doing').map((card) => card.id)).toEqual(['a', 'c']);
});

it('filters as the person types and clears the search', async () => {
  const board = await mount({ searchable: true });
  const shown = () => board.shadowRoot!.querySelectorAll('[data-card-id]').length;
  const input = find<HTMLInputElement>(board, '[data-search]');
  input.value = 'gam';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await board.updateComplete;
  expect(shown()).toBe(1);
  await click(board, '[data-action="clear-filters"]');
  expect(shown()).toBe(3);
});
