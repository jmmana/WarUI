import { afterEach, expect, it, vi } from 'vitest';
import { WarKanban } from './full.js';
import type { KanbanCard } from './kanban-types.js';
import { applyEntries, createChangeEntries } from './interact-changes.js';

interface Detail {
  card: KanbanCard;
  selectedIds: string[];
  waitUntil(result: Promise<boolean>): void;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const columns = [
  { id: 'todo', title: 'To Do' },
  { id: 'doing', title: 'Doing', limit: 1 },
];
const cards: readonly KanbanCard[] = [
  { id: 'a', title: 'Alpha', columnId: 'todo', labels: ['Bug'] },
  { id: 'b', title: 'Beta', columnId: 'todo' },
  { id: 'c', title: 'Gamma', columnId: 'doing' },
];

/** Mounts an interactive board and waits for its features. */
async function mount(options: Partial<WarKanban> = {}): Promise<WarKanban> {
  const board = new WarKanban();
  Object.assign(board, {
    columns,
    cards,
    reorderable: true,
    editable: true,
    ...options,
  });
  document.body.append(board);
  await board.updateComplete;
  return board;
}

/** Returns the card ids of one column. */
const idsOf = (board: WarKanban, column: string): string =>
  board.cards
    .filter((card) => card['columnId'] === column)
    .map((card) => card.id)
    .join();

/** Presses a key on a card. */
async function press(
  board: WarKanban,
  id: string,
  key: string,
  init: KeyboardEventInit = {},
): Promise<void> {
  board.shadowRoot!.querySelector(`[data-card-id="${id}"]`)!.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      ...init,
    }),
  );
  await board.updateComplete;
}

/** Moves card `a` to the next column with the keyboard. */
async function moveRight(board: WarKanban): Promise<void> {
  await press(board, 'a', ' ');
  await press(board, 'a', 'ArrowRight');
  await press(board, 'a', ' ');
}

it('puts changed items back without touching the others', () => {
  const before = [{ id: '1' }, { id: '2' }, { id: '3' }];
  const after = [{ id: '2' }, { id: '3' }, { id: '1' }];
  const change = createChangeEntries(before, after, ['1']);
  expect(applyEntries(before, change, 'after')).toEqual(after);
  expect(applyEntries(after, change, 'before')).toEqual(before);
  expect(applyEntries([...after, { id: '4' }], change, 'before')).toHaveLength(
    4,
  );
});

it('moves a card with the keyboard, reports it and undoes it', async () => {
  const board = await mount();
  const moved = vi.fn();
  board.addEventListener('war-card-move', (event) => {
    moved((event as CustomEvent<Detail>).detail);
  });
  await moveRight(board);
  expect(idsOf(board, 'doing')).toBe('a,c');
  expect(moved).toHaveBeenCalledWith(
    expect.objectContaining({
      cardIds: ['a'],
      fromColumnId: 'todo',
      toColumnId: 'doing',
      index: 0,
    }),
  );
  expect(board.undo()).toBe(true);
  expect(idsOf(board, 'todo')).toBe('a,b');
  expect(board.redo()).toBe(true);
  expect(idsOf(board, 'doing')).toBe('a,c');
});

it('keeps the board when a move or an undo is cancelled', async () => {
  const board = await mount();
  const cancel = (event: Event): void => event.preventDefault();
  board.addEventListener('war-card-move', cancel);
  await moveRight(board);
  expect(idsOf(board, 'todo')).toBe('a,b');
  board.removeEventListener('war-card-move', cancel);
  await moveRight(board);
  board.addEventListener('war-history-change', cancel);
  expect(board.undo()).toBe(false);
  expect(idsOf(board, 'doing')).toBe('a,c');
});

it('rolls back a move the app rejects and steps over it in the history', async () => {
  const board = await mount();
  const rejected = vi.fn();
  board.addEventListener('war-change-rejected', rejected);
  board.addEventListener('war-card-move', (event) =>
    (event as CustomEvent<Detail>).detail.waitUntil(Promise.resolve(false)),
  );
  await moveRight(board);
  await vi.waitFor(() => expect(idsOf(board, 'todo')).toBe('a,b'));
  expect(rejected).toHaveBeenCalledTimes(1);
  expect(board.undo()).toBe(false);
});

it('refuses a move over a blocking limit', async () => {
  const board = await mount({ wipMode: 'block' });
  await moveRight(board);
  expect(idsOf(board, 'doing')).toBe('c');
});

it('changes nothing when read-only', async () => {
  const board = await mount({ readOnly: true });
  await moveRight(board);
  await press(board, 'a', 'Delete');
  expect(board.cards).toHaveLength(3);
  expect(
    board.shadowRoot!.querySelector('[data-action="add-card"]'),
  ).toBeNull();
});

it('selects with the keyboard and deletes the selection', async () => {
  const board = await mount({ selectionMode: 'multiple', reorderable: false });
  const selected = vi.fn();
  board.addEventListener('war-selection-change', (event) => {
    selected((event as CustomEvent<Detail>).detail.selectedIds);
  });
  await press(board, 'a', ' ');
  await press(board, 'b', ' ');
  expect(selected).toHaveBeenLastCalledWith(['a', 'b']);
  await press(board, 'a', 'Delete');
  expect(idsOf(board, 'todo')).toBe('');
  expect(board.selectedIds).toEqual([]);
});

it('adds a card through the quick-add input and lets the app set its id', async () => {
  const board = await mount();
  board.addEventListener('war-card-add', (event) => {
    const detail = (event as CustomEvent<Detail>).detail;
    detail.card = { ...detail.card, id: 'server-1' };
  });
  board
    .shadowRoot!.querySelector<HTMLButtonElement>('[data-action="add-card"]')!
    .click();
  await board.updateComplete;
  const input =
    board.shadowRoot!.querySelector<HTMLInputElement>('[data-editor]')!;
  input.value = 'New';
  input.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
  );
  expect(board.cards.at(-1)).toEqual({
    id: 'server-1',
    title: 'New',
    columnId: 'todo',
  });
});

it('filters by search text and shows matches of the total', async () => {
  const board = await mount({ searchable: true, searchText: 'alp' });
  expect(board.shadowRoot!.querySelectorAll('[data-card-id]')).toHaveLength(1);
  expect(
    board.shadowRoot!.querySelector('[part="column-count"]')!.textContent,
  ).toContain('1 of 2');
});

it('collapses a column and reorders columns from the handle', async () => {
  const board = await mount({ collapsible: true });
  board
    .shadowRoot!.querySelector<HTMLButtonElement>(
      '[data-action="toggle-column"]',
    )!
    .click();
  await board.updateComplete;
  expect(board.collapsedColumnIds).toEqual(['todo']);
  const handle = board.shadowRoot!.querySelector(
    '[data-column-id="doing"] [data-handle]',
  )!;
  handle.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }),
  );
  expect(board.columns.map((column) => column.id)).toEqual(['doing', 'todo']);
});

it('groups cards in lanes and shows loading, error and empty states', async () => {
  const board = await mount({
    swimlaneField: 'team',
    cards: [
      { id: 'a', title: 'A', columnId: 'todo', team: 'North' },
      { id: 'b', title: 'B', columnId: 'todo' },
    ],
  });
  const root = board.shadowRoot!;
  expect(
    Array.from(root.querySelectorAll('[part="lane"]'), (lane) =>
      lane.getAttribute('aria-label'),
    ),
  ).toEqual(['North', 'Unassigned']);
  board.loading = true;
  await board.updateComplete;
  expect(root.querySelector('[aria-busy="true"]')).not.toBeNull();
  board.loading = false;
  board.errorText = 'Broken';
  await board.updateComplete;
  const retry = vi.fn();
  board.addEventListener('war-retry', retry);
  root.querySelector<HTMLButtonElement>('[data-action="retry"]')!.click();
  expect(retry).toHaveBeenCalledTimes(1);
  board.errorText = undefined;
  board.columns = [];
  await board.updateComplete;
  expect(root.textContent).toContain('No columns');
});

it('mounts only part of a long column', async () => {
  const many = Array.from({ length: 1000 }, (_, at) => ({
    id: String(at),
    title: `T${at}`,
    columnId: 'todo',
  }));
  const board = await mount({ cards: many });
  expect(
    board.shadowRoot!.querySelectorAll('[data-card-id]').length,
  ).toBeLessThan(100);
});
