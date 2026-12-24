import { afterEach, expect, it, vi } from 'vitest';
import { WarKanban } from './full.js';

afterEach(() => document.body.replaceChildren());

const columns = [
  { id: 'todo', title: 'To Do', width: 200, minWidth: 100, maxWidth: 300 },
  { id: 'doing', title: 'Doing', pinned: 'end' as const },
];
const cards = [
  { id: 'a', title: 'Alpha', columnId: 'todo' },
  { id: 'b', title: 'Beta', columnId: 'todo' },
  { id: 'c', title: 'Gamma', columnId: 'doing' },
];

/** Mounts a vertical board, ready for the keyboard. */
async function mount(options: Partial<WarKanban> = {}): Promise<WarKanban> {
  const board = new WarKanban();
  Object.assign(board, {
    columns,
    cards,
    orientation: 'vertical',
    reorderable: true,
    resizableColumns: true,
    ...options,
  });
  document.body.append(board);
  await board.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 0));
  return board;
}

const find = (board: WarKanban, selector: string): HTMLElement =>
  board.shadowRoot!.querySelector<HTMLElement>(selector)!;

/** Sends a key to the focused element of the board and waits. */
async function press(board: WarKanban, key: string): Promise<void> {
  (board.shadowRoot!.activeElement as HTMLElement).dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
  );
  await board.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 0));
}

const focused = (board: WarKanban): string | undefined => {
  const element = board.shadowRoot!.activeElement as HTMLElement;
  return element.dataset['cardId'] ?? element.dataset['columnId'];
};

/** Returns the text that describes the board region. */
const describeBoard = (board: WarKanban): string | undefined => {
  const id = find(board, '[part="board"]').getAttribute('aria-describedby');
  return id
    ? board.shadowRoot!.getElementById(id)?.textContent?.trim()
    : undefined;
};

it('puts no attribute the region role does not allow, and tells the orientation', async () => {
  const board = await mount({ orientation: 'horizontal' });
  const region = find(board, '[part="board"]');
  expect(region.getAttribute('role')).toBe('region');
  expect(region.hasAttribute('aria-orientation')).toBe(false);
  expect(describeBoard(board)).toBeUndefined();
  board.orientation = 'vertical';
  await board.updateComplete;
  expect(region.hasAttribute('aria-orientation')).toBe(false);
  expect(describeBoard(board)).toBe('Columns are stacked vertically.');
  board.orientation = 'horizontal';
  await board.updateComplete;
  expect(describeBoard(board)).toBeUndefined();
});

it('maps the width options to lane height and marks the board', async () => {
  const board = await mount({ laneHeight: 150 });
  const lane = find(board, '[data-column-id="todo"]');
  expect(lane.style.blockSize).toBe('200px');
  expect([lane.style.minBlockSize, lane.style.maxBlockSize]).toEqual([
    '100px',
    '300px',
  ]);
  expect(find(board, '[data-column-id="doing"]').style.blockSize).toBe('150px');
  expect(describeBoard(board)).toBe('Columns are stacked vertically.');
  expect(board.shadowRoot!.querySelector('[data-resize]')).toBeNull();
  expect(board.shadowRoot!.querySelector('[data-pinned]')).toBeNull();
});

it('toggles the orientation with an event and keeps every card', async () => {
  const board = await mount({ orientation: 'horizontal' });
  const seen = vi.fn();
  board.addEventListener('war-orientation-change', (event) => {
    seen((event as CustomEvent<unknown>).detail);
  });
  board.orientation = 'vertical';
  await board.updateComplete;
  expect(board.shadowRoot!.querySelectorAll('[data-card-id]')).toHaveLength(3);
  expect(seen).toHaveBeenCalledWith({
    previous: 'horizontal',
    orientation: 'vertical',
  });
  expect(seen).toHaveBeenCalledTimes(1);
});

it('moves focus across lanes with Up and Down and across cards with Left and Right', async () => {
  const board = await mount();
  find(board, '[data-column-id="todo"]').focus();
  await press(board, 'ArrowDown');
  expect(focused(board)).toBe('doing');
  await press(board, 'ArrowUp');
  await press(board, 'ArrowRight');
  expect(focused(board)).toBe('a');
  await press(board, 'ArrowRight');
  expect(focused(board)).toBe('b');
  await press(board, 'ArrowDown');
  expect(focused(board)).toBe('c');
});

it('moves a lifted card to the next lane with Down', async () => {
  const board = await mount();
  find(board, '[data-card-id="a"]').focus();
  await press(board, ' ');
  await press(board, 'ArrowDown');
  await press(board, ' ');
  expect(board.cards.find((card) => card.id === 'a')!['columnId']).toBe(
    'doing',
  );
});
