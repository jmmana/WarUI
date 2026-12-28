import { vi } from 'vitest';
import { WarKanban } from '../full.js';
import type { KanbanCard, KanbanDataAdapter } from '../kanban-types.js';

export const columns = [
  { id: 'todo', title: 'To Do' },
  { id: 'done', title: 'Done' },
];
export const rows: KanbanCard[] = [
  { id: 'a', title: 'Alpha', columnId: 'todo' },
  { id: 'b', title: 'Beta', columnId: 'done' },
];

/** Builds an adapter over the sample rows; `changes` replaces its methods. */
export function createAdapter(changes: Partial<KanbanDataAdapter> = {}) {
  return {
    loadColumns: vi.fn(() => Promise.resolve(columns)),
    loadItems: vi.fn(({ columnId }: { columnId: string }) =>
      Promise.resolve(rows.filter((card) => card['columnId'] === columnId)),
    ),
    moveItem: vi.fn(() => Promise.resolve()),
    createItem: vi.fn((item: KanbanCard) => ({ ...item, id: 'server-1' })),
    updateItem: vi.fn(() => Promise.resolve()),
    deleteItem: vi.fn(() => Promise.resolve()),
    ...changes,
  };
}

/** Lets loads, saves and renders finish. */
export async function settle(board: WarKanban): Promise<void> {
  for (let turn = 0; turn < 6; turn += 1) {
    await new Promise((resolve) => setTimeout(resolve));
    await board.updateComplete;
  }
}

/** Mounts a board with the given properties. */
export async function mountBoard(
  options: Partial<WarKanban>,
): Promise<WarKanban> {
  const board = new WarKanban();
  Object.assign(board, options);
  document.body.append(board);
  await settle(board);
  return board;
}

export const findAll = (board: WarKanban, selector: string): HTMLElement[] =>
  Array.from(board.shadowRoot!.querySelectorAll<HTMLElement>(selector));

/** Presses keys on a card, one after another. */
export async function press(board: WarKanban, id: string, ...keys: string[]) {
  for (const key of keys) {
    findAll(board, `[data-card-id="${id}"]`)[0]!.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
    );
    await board.updateComplete;
  }
}

export const readColumn = (
  board: WarKanban,
  id: string,
): (string | undefined)[] =>
  findAll(board, `[data-column="${id}"] [data-card-id]`).map(
    (card) => card.dataset['cardId'],
  );
