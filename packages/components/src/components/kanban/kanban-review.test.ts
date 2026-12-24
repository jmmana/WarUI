import { afterEach, expect, it, vi } from 'vitest';
import { WarKanban } from './full.js';

afterEach(() => document.body.replaceChildren());

const columns = [
  { id: 'todo', title: 'To Do' },
  { id: 'doing', title: 'Doing' },
];
const cards = [
  { id: 'a', title: 'Alpha', columnId: 'todo', team: 'North' },
  { id: 'b', title: 'Beta', columnId: 'doing', team: 'North' },
  { id: 'c', title: 'Gamma', columnId: 'doing', team: 'South' },
];

/** Mounts a board, recording the details of the named events. */
async function mount(options: Partial<WarKanban> = {}, names: string[] = []) {
  const board = new WarKanban();
  const seen: [string, Record<string, unknown>][] = [];
  for (const name of names)
    board.addEventListener(`war-${name}`, (event) => seen.push([name, (event as CustomEvent<Record<string, unknown>>).detail]));
  Object.assign(board, { columns, cards, ...options });
  document.body.append(board);
  await board.updateComplete;
  return { board, seen };
}

const find = <T extends Element = HTMLElement>(board: WarKanban, selector: string): T =>
  board.shadowRoot!.querySelector<T>(selector)!;

/** Presses keys on a card, one after another. */
async function press(board: WarKanban, id: string, ...keys: string[]): Promise<void> {
  for (const key of keys) {
    find(board, `[data-card-id="${id}"]`).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true }));
    await board.updateComplete;
  }
}

/** Returns what a screen reader reads in a column header. */
const readHeader = (board: WarKanban): string => {
  const header = find(board, '[data-column-id="todo"] header').cloneNode(true) as HTMLElement;
  header.querySelectorAll('[aria-hidden="true"]').forEach((node) => node.remove());
  return header.textContent.replace(/\s+/g, ' ').trim();
};

it('reads the count of a column header once', async () => {
  const { board } = await mount({ showColumnCount: true });
  expect(readHeader(board)).toBe('To Do, 1 card');
  board.columns = [{ ...columns[0]!, limit: 3 }, columns[1]!];
  await board.updateComplete;
  expect(readHeader(board)).toBe('To Do 1 of 3 allowed');
});

it('cancels a pointer drag when the board is removed', async () => {
  const { board, seen } = await mount({ reorderable: true }, ['card-drag-end', 'card-move']);
  const remove = vi.spyOn(window, 'removeEventListener');
  const card = find(board, '[data-card-id="a"]');
  card.dispatchEvent(new PointerEvent('pointerdown', { button: 0, pointerId: 1, pointerType: 'mouse', bubbles: true, composed: true }));
  window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, clientX: 40, clientY: 40 }));
  await board.updateComplete;
  board.remove();
  expect(seen.map(([name]) => name)).toEqual(['card-drag-end']);
  expect(seen[0]![1]).toMatchObject({ isDropped: false });
  expect(remove.mock.calls.map(([type]) => type)).toEqual(expect.arrayContaining(['pointermove', 'pointerup']));
  expect(board.shadowRoot!.querySelector('.war-kanban-ghost')).toBeNull();
  window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1 }));
  expect(seen).toHaveLength(1);
  vi.restoreAllMocks();
});

it('keeps the keyboard position of each board apart', async () => {
  const first = await mount({ reorderable: true });
  const second = await mount({ reorderable: true });
  await press(first.board, 'a', ' ', 'ArrowRight');
  await press(second.board, 'a', ' ');
  await press(first.board, 'a', 'ArrowDown', ' ');
  expect(first.board.cards.map((card) => card.id)).toEqual(['b', 'a', 'c']);
});

it('counts the move index over the whole column, also with lanes', async () => {
  const { board, seen } = await mount({ reorderable: true, swimlaneField: 'team' }, ['card-move']);
  board.cards = [...cards.slice(1), { id: 'd', title: 'Delta', columnId: 'todo', team: 'South' }];
  await board.updateComplete;
  await press(board, 'd', ' ', 'ArrowRight', 'ArrowDown', ' ');
  expect(seen[0]![1]).toMatchObject({ toLaneId: 'South', index: 2 });
});

it('neither renames nor deletes a card that waits for the app', async () => {
  let refuse!: (value: boolean) => void;
  const answer = new Promise<boolean>((resolve) => (refuse = resolve));
  const { board, seen } = await mount({ reorderable: true, editable: true }, ['card-edit', 'card-delete', 'column-delete']);
  board.addEventListener('war-card-move', (event) => (event as CustomEvent<{ waitUntil(value: unknown): void }>).detail.waitUntil(answer));
  await press(board, 'a', ' ', 'ArrowRight', ' ');
  expect(find<HTMLButtonElement>(board, '[data-card-id="a"] [data-action="edit-card"]').disabled).toBe(true);
  await press(board, 'a', 'F2', 'Delete');
  expect(board.shadowRoot!.querySelector('[data-editor]')).toBeNull();
  find(board, '[data-column-id="doing"] [data-action="delete-column"]').click();
  expect(seen).toHaveLength(0);
  expect(board.undo()).toBe(false);
  refuse(false);
  await vi.waitFor(() => expect(board.cards.find((card) => card.id === 'a')!['columnId']).toBe('todo'));
  await board.updateComplete;
  await press(board, 'a', 'Delete');
  expect(seen.map(([name]) => name)).toEqual(['card-delete']);
});

it('points a column at its placeholder only while it is drawn', async () => {
  const { board } = await mount({ cards: [cards[0]!] });
  const column = find(board, '[data-column-id="doing"]');
  expect(column.hasAttribute('aria-describedby')).toBe(false);
  board.reorderable = true;
  await vi.waitFor(() => expect(find(board, `[id="${column.getAttribute('aria-describedby')}"]`)).not.toBeNull());
  await press(board, 'a', ' ', 'ArrowRight');
  expect(column.hasAttribute('aria-describedby')).toBe(false);
});
