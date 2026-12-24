import { afterEach, expect, it, vi } from 'vitest';
import { WarKanban } from './full.js';
import type { KanbanCard, KanbanDataAdapter } from './kanban-types.js';

afterEach(() => {
  document.body.replaceChildren();
  WarKanban.development = false;
  vi.restoreAllMocks();
});

const columns = [
  { id: 'todo', title: 'To Do' },
  { id: 'done', title: 'Done' },
];
const rows: KanbanCard[] = [
  { id: 'a', title: 'Alpha', columnId: 'todo' },
  { id: 'b', title: 'Beta', columnId: 'done' },
];

/** Builds an adapter over the sample rows; `changes` replaces its methods. */
function createAdapter(changes: Partial<KanbanDataAdapter> = {}) {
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
async function settle(board: WarKanban): Promise<void> {
  for (let turn = 0; turn < 6; turn += 1) {
    await new Promise((resolve) => setTimeout(resolve));
    await board.updateComplete;
  }
}

/** Mounts a board over an adapter. */
async function mount(
  adapter: KanbanDataAdapter,
  options: Partial<WarKanban> = {},
): Promise<WarKanban> {
  const board = new WarKanban();
  Object.assign(board, { dataAdapter: adapter, ...options });
  document.body.append(board);
  await settle(board);
  return board;
}

const findAll = (board: WarKanban, selector: string): HTMLElement[] =>
  Array.from(board.shadowRoot!.querySelectorAll<HTMLElement>(selector));

/** Presses keys on a card, one after another. */
async function press(board: WarKanban, id: string, ...keys: string[]) {
  for (const key of keys) {
    findAll(board, `[data-card-id="${id}"]`)[0]!.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
    );
    await board.updateComplete;
  }
}

const readColumn = (board: WarKanban, id: string): (string | undefined)[] =>
  findAll(board, `[data-column="${id}"] [data-card-id]`).map(
    (card) => card.dataset['cardId'],
  );

it('loads columns, then cards, with a signal and a logged call each', async () => {
  const adapter = createAdapter();
  const board = new WarKanban();
  const calls: string[] = [];
  board.addEventListener('war-adapter-call', (event) =>
    calls.push((event as CustomEvent<{ method: string }>).detail.method),
  );
  board.dataAdapter = adapter;
  document.body.append(board);
  await settle(board);
  expect(calls).toEqual(['loadColumns', 'loadItems', 'loadItems']);
  expect(readColumn(board, 'todo')).toEqual(['a']);
  expect(adapter.loadColumns).toHaveBeenCalledWith({
    signal: expect.any(AbortSignal) as AbortSignal,
  });
  expect(adapter.loadItems).toHaveBeenCalledWith(
    { columnId: 'todo' },
    { signal: expect.any(AbortSignal) as AbortSignal },
  );
});

it('wraps plain answers and plain throws', async () => {
  const board = await mount({
    loadColumns: () => columns,
    loadItems: ({ columnId }) => {
      if (columnId === 'done') throw new Error('No archive');
      return [rows[0]!];
    },
  });
  expect(readColumn(board, 'todo')).toEqual(['a']);
  expect(findAll(board, '[role="alert"]')[0]?.textContent).toContain(
    'No archive',
  );
});

it('repeats the failed query on Retry and leaves the other column alone', async () => {
  let fails = true;
  const adapter = createAdapter({
    loadItems: vi.fn(({ columnId }: { columnId: string }) => {
      if (columnId === 'done' && fails)
        return Promise.reject(
          Object.assign(new Error('Down'), { status: 503 }),
        );
      return Promise.resolve(rows.filter((c) => c['columnId'] === columnId));
    }),
  });
  const board = await mount(adapter);
  expect(readColumn(board, 'todo')).toEqual(['a']);
  fails = false;
  findAll(board, '[data-action="retry"]')[0]!.click();
  await settle(board);
  expect(adapter.loadItems).toHaveBeenLastCalledWith(
    { columnId: 'done' },
    expect.anything(),
  );
  expect(adapter.loadItems).toHaveBeenCalledTimes(3);
  expect(readColumn(board, 'done')).toEqual(['b']);
  expect(findAll(board, '[role="alert"]')).toHaveLength(0);
});

it('saves a move with its place and rolls it back when the adapter refuses', async () => {
  const adapter = createAdapter({
    moveItem: vi.fn(() => Promise.reject(new Error('Locked'))),
  });
  const board = await mount(adapter, { reorderable: true });
  await press(board, 'a', ' ', 'ArrowRight', ' ');
  await settle(board);
  expect(adapter.moveItem).toHaveBeenCalledWith(
    expect.objectContaining({
      id: 'a',
      fromColumnId: 'todo',
      toColumnId: 'done',
      index: expect.any(Number) as number,
    }),
    expect.anything(),
  );
  expect(readColumn(board, 'todo')).toEqual(['a']);
});

it('keeps the id the server gave a new card', async () => {
  const adapter = createAdapter();
  const board = await mount(adapter, { editable: true });
  findAll(board, '[data-action="add-card"]')[0]!.click();
  await settle(board);
  const input = findAll(board, '[data-editor]')[0] as HTMLInputElement;
  input.value = 'New';
  input.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      composed: true,
    }),
  );
  await settle(board);
  expect(adapter.createItem).toHaveBeenCalledTimes(1);
  expect(board.cards.map((card) => card.id)).toContain('server-1');
});

it('removes the controls of missing methods and refuses those changes', async () => {
  const rest: KanbanDataAdapter = createAdapter();
  delete rest.createItem;
  delete rest.deleteItem;
  delete rest.moveItem;
  const board = await mount(rest, { editable: true, reorderable: true });
  expect(findAll(board, '[data-action="add-card"]')).toHaveLength(0);
  expect(findAll(board, '[data-movable]')).toHaveLength(0);
  expect(
    findAll(board, '[data-action="delete-card"]').every((b) => b.hidden),
  ).toBe(true);
  await press(board, 'a', 'Delete');
  await settle(board);
  expect(readColumn(board, 'todo')).toEqual(['a']);
});

it('changes no state when the answer arrives after removal', async () => {
  let answer: (cards: KanbanCard[]) => void = () => {};
  const adapter = createAdapter({
    loadItems: vi.fn(
      () => new Promise<KanbanCard[]>((resolve) => (answer = resolve)),
    ),
  });
  const board = await mount(adapter);
  board.remove();
  answer([rows[0]!]);
  await settle(board);
  expect(board.cards).toEqual([]);
});

it('aborts the calls of a replaced adapter and loads from the new one', async () => {
  let signal: AbortSignal | undefined;
  const slow = createAdapter({
    loadColumns: vi.fn((context?: { signal: AbortSignal }) => {
      signal = context?.signal;
      return new Promise<typeof columns>(() => {});
    }),
  });
  const board = await mount(slow);
  board.dataAdapter = createAdapter();
  await settle(board);
  expect(signal?.aborted).toBe(true);
  expect(readColumn(board, 'todo')).toEqual(['a']);
});

it('reloads on refresh and warns when app cards are mixed in', async () => {
  WarKanban.development = true;
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const adapter = createAdapter();
  const board = await mount(adapter);
  board.refresh();
  await settle(board);
  expect(adapter.loadColumns).toHaveBeenCalledTimes(2);
  expect(warn).not.toHaveBeenCalled();
  board.cards = [rows[0]!];
  await settle(board);
  expect(warn).toHaveBeenCalledWith(expect.stringContaining('dataAdapter'));
});

it('keeps the cached cards on screen in hybrid mode', async () => {
  const adapter = createAdapter({
    loadItems: vi.fn(() => new Promise<KanbanCard[]>(() => {})),
  });
  const board = await mount(adapter, {
    adapterMode: 'hybrid',
    columns,
    cards: rows,
  });
  expect(readColumn(board, 'todo')).toEqual(['a']);
});

it('stores an undo, and refuses one the adapter cannot store', async () => {
  const createItem = vi.fn((item: KanbanCard) => item);
  const deleteItem = vi.fn();
  const adapter: KanbanDataAdapter = createAdapter({ createItem, deleteItem });
  const board = await mount(adapter, { editable: true });
  await press(board, 'a', 'Delete');
  await settle(board);
  expect(deleteItem).toHaveBeenCalledWith('a', expect.anything());
  delete adapter.createItem;
  expect(board.undo()).toBe(false);
  adapter.createItem = createItem;
  expect(board.undo()).toBe(true);
  await settle(board);
  expect(createItem).toHaveBeenCalledTimes(1);
});

it('shows a board error without a message, and Retry loads again', async () => {
  let fails = true;
  const adapter = createAdapter({
    loadColumns: vi.fn(() =>
      // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors
      fails ? Promise.reject({ status: 500 }) : Promise.resolve(columns),
    ),
  });
  const board = await mount(adapter);
  expect(findAll(board, '[role="alert"]')[0]?.textContent).toContain(
    'The board could not be loaded.',
  );
  fails = false;
  findAll(board, '[data-action="retry"]')[0]!.click();
  await settle(board);
  expect(readColumn(board, 'todo')).toEqual(['a']);
});

it('keeps the app cards when the adapter only saves', async () => {
  const board = await mount({ updateItem: vi.fn() }, { columns, cards: rows });
  expect(readColumn(board, 'todo')).toEqual(['a']);
});
