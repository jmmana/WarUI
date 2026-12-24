import { afterEach, expect, it, vi } from 'vitest';
import { getTagFill } from './board-tags.js';
import { WarKanban } from './full.js';

afterEach(() => document.body.replaceChildren());

const columns = [
  { id: 'todo', title: 'To Do' },
  { id: 'doing', title: 'Doing' },
];
const cards = [
  {
    id: 'a',
    title: 'Alpha',
    columnId: 'todo',
    labels: ['bug', 'bug', '', 'Loose'],
  },
  { id: 'b', title: 'Beta', columnId: 'todo' },
  { id: 'c', title: 'Gamma', columnId: 'doing' },
];

/** Mounts a board, recording the details of the named events. */
async function mount(options: Partial<WarKanban> = {}, names: string[] = []) {
  const board = new WarKanban();
  const seen: [string, Record<string, unknown>][] = [];
  for (const name of names)
    board.addEventListener(`war-${name}`, (event) =>
      seen.push([name, (event as CustomEvent<Record<string, unknown>>).detail]),
    );
  Object.assign(board, { columns, cards, ...options });
  document.body.append(board);
  await board.updateComplete;
  return { board, seen };
}

const find = <T extends Element = HTMLElement>(
  board: WarKanban,
  selector: string,
): T => board.shadowRoot!.querySelector<T>(selector)!;
const findAll = (board: WarKanban, selector: string): HTMLElement[] =>
  Array.from(board.shadowRoot!.querySelectorAll<HTMLElement>(selector));

/** Clicks a card with the given modifiers. */
async function click(
  board: WarKanban,
  id: string,
  init: MouseEventInit = {},
): Promise<void> {
  find(board, `[data-card-id="${id}"]`).dispatchEvent(
    new MouseEvent('click', { bubbles: true, composed: true, ...init }),
  );
  await board.updateComplete;
}

/** Moves card `a` one column to the right with the keyboard. */
async function move(board: WarKanban): Promise<void> {
  find(board, '[data-card-id="a"]').focus();
  for (const key of [' ', 'ArrowRight', ' ']) {
    find(board, '[data-card-id="a"]').dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
    );
    await board.updateComplete;
  }
}

const columnOf = (board: WarKanban, id: string): unknown =>
  board.cards.find((card) => card.id === id)!['columnId'];

it('draws one chip per tag from the dictionary, without blanks or repeats', async () => {
  const { board } = await mount({
    labelDefinitions: [{ id: 'bug', text: 'Bug', color: '#d32f2f' }],
  });
  const chips = findAll(
    board,
    '[role="list"][aria-label="Tags"] > [role="listitem"]',
  );
  expect(chips.map((chip) => chip.textContent.trim())).toEqual([
    'Bug',
    'Loose',
  ]);
  expect(chips[0]!.querySelector('i')!.getAttribute('style')).toContain(
    '#d32f2f',
  );
  expect(chips[1]!.querySelector('i')).toBeNull();
  vi.stubGlobal('CSS', { supports: () => false });
  board.labelDefinitions = [
    { id: 'bug', text: 'Defect', color: 'not a colour' },
  ];
  await board.updateComplete;
  const [first] = findAll(board, '.war-kanban-label');
  expect(first!.textContent.trim()).toBe('Defect');
  expect(first!.querySelector('i')).toBeNull();
  vi.unstubAllGlobals();
});

it('picks black or white text for a filled chip, at least 4.5 to 1', async () => {
  expect(getTagFill('#d32f2f')).toEqual({
    background: 'rgb(211 47 47)',
    color: '#fff',
  });
  expect(getTagFill('#ffeb3b')).toEqual({
    background: 'rgb(255 235 59)',
    color: '#000',
  });
  const { board } = await mount({
    tagVariant: 'filled',
    labelDefinitions: [{ id: 'bug', color: '#ffeb3b' }],
  });
  expect(find(board, '.war-kanban-label').getAttribute('style')).toContain(
    'color:#000',
  );
});

it('replaces the selection on a plain click and toggles with the modifier', async () => {
  const { board, seen } = await mount(
    { selectionMode: 'multiple', toggleModifier: 'ctrl' },
    ['selection-change'],
  );
  await click(board, 'c');
  await click(board, 'a', { ctrlKey: true });
  await click(board, 'b', { ctrlKey: true });
  expect(board.selectedIds).toEqual(['c', 'a', 'b']);
  await click(board, 'a', { ctrlKey: true });
  await click(board, 'a', { metaKey: true });
  expect(board.selectedIds).toEqual(['a']);
  expect(seen.at(-1)![1]).toEqual({ selectedIds: ['a'] });
  board.toggleModifier = 'none';
  await click(board, 'b');
  expect(board.selectedIds).toEqual(['a', 'b']);
});

it('uses meta on Apple in auto mode and ignores Ctrl+click there', async () => {
  vi.spyOn(navigator, 'platform', 'get').mockReturnValue('MacIntel');
  const { board } = await mount({
    selectionMode: 'multiple',
    selectedIds: ['b'],
  });
  await click(board, 'a', { ctrlKey: true });
  expect(board.selectedIds).toEqual(['b']);
  await click(board, 'a', { metaKey: true });
  expect(board.selectedIds).toEqual(['b', 'a']);
  vi.restoreAllMocks();
});

const many = Array.from({ length: 10_000 }, (_, at) => ({
  id: `n${at}`,
  title: `Card ${at}`,
  columnId: 'todo',
}));

it('mounts few of 10000 cards, reports the range once and keeps the focused card', async () => {
  const { board, seen } = await mount({ cards: many, reorderable: true }, [
    'virtual-range-change',
  ]);
  expect(
    findAll(board, '[data-column="todo"] > [data-card-id]').length,
  ).toBeLessThan(60);
  expect(seen).toHaveLength(1);
  expect(seen[0]![1]).toMatchObject({ columnId: 'todo', startIndex: 0 });
  board.refresh();
  await board.updateComplete;
  expect(seen).toHaveLength(1);
  find(board, '[data-card-id="n0"]').focus();
  const cell = find(board, '[data-column="todo"]');
  cell.scrollTop = 88 * 5000;
  cell.dispatchEvent(new Event('scroll'));
  await board.updateComplete;
  expect(find(board, '[data-card-id="n0"]')).not.toBeNull();
  expect(
    findAll(board, '[data-column="todo"] > [data-card-id]').length,
  ).toBeLessThan(60);
  expect(seen).toHaveLength(2);
});

it('keeps the scroll height equal to the cards plus the gaps', async () => {
  const { board } = await mount({ cards: many });
  const spaces = findAll(board, '.war-kanban-space').map((space) =>
    parseFloat(space.style.blockSize),
  );
  const shown = findAll(board, '[data-column="todo"] > [data-card-id]').length;
  const total = spaces.reduce((sum, size) => sum + size, 0) + shown * 88;
  expect(total).toBeCloseTo(10_000 * 80 + 9_999 * 8, 0);
});

it('draws every card when virtualization is off', async () => {
  const { board } = await mount({
    cards: many.slice(0, 200),
    virtualization: { cards: { enabled: false } },
  });
  expect(findAll(board, '[data-column="todo"] > [data-card-id]')).toHaveLength(
    200,
  );
  expect(findAll(board, '.war-kanban-space')).toHaveLength(0);
});

it('shows a column error at its foot, reports it and repeats the same query', async () => {
  const query = { columnId: 'doing', page: 2 };
  const columnErrors = {
    doing: { status: 503, query, cause: new Error('secret') },
  };
  const { board, seen } = await mount({ columnErrors }, ['error', 'retry']);
  const column = find(board, '[data-column-id="doing"]');
  expect(column.querySelector('[role="alert"]')!.textContent).toContain(
    'could not be loaded',
  );
  expect(column.querySelector('[data-card-id="c"]')).not.toBeNull();
  expect(column.textContent).not.toContain('secret');
  expect(findAll(board, '.war-kanban-column-error')).toHaveLength(1);
  expect(seen[0]![1]).toMatchObject({
    columnId: 'doing',
    phase: 'load',
    status: 503,
    retryable: true,
  });
  column.querySelector<HTMLElement>('[data-action="retry"]')!.click();
  await board.updateComplete;
  expect(seen[1]![1]).toEqual({ columnId: 'doing', query, attempt: 1 });
  expect(seen[1]![1]['query']).toBe(query);
  expect(column.textContent).toContain('Attempts: 1');
  expect(seen).toHaveLength(2);
  board.showErrorDetails = true;
  await board.updateComplete;
  expect(find<HTMLDetailsElement>(board, 'details').open).toBe(false);
  expect(find(board, 'details').textContent).toContain('secret');
});

it('moves focus to Retry only when it was inside the failed column', async () => {
  const { board } = await mount({ reorderable: true });
  find(board, '[data-card-id="c"]').focus();
  board.columnErrors = { todo: { status: 500 } };
  await board.updateComplete;
  expect(board.shadowRoot!.activeElement).toBe(
    find(board, '[data-card-id="c"]'),
  );
  board.columnErrors = { doing: { status: 500 } };
  await board.updateComplete;
  expect(
    (board.shadowRoot!.activeElement as HTMLElement).dataset['action'],
  ).toBe('retry');
});

/** Mounts a movable board whose moves wait for `answer`. */
async function mountPending(answer: Promise<unknown>, names: string[] = []) {
  const result = await mount({ reorderable: true }, names);
  result.board.addEventListener('war-card-move', (event) =>
    (
      event as CustomEvent<{ waitUntil: (value: unknown) => void }>
    ).detail.waitUntil(answer),
  );
  return result;
}

it('puts a refused move back, says so assertively and keeps focus', async () => {
  let fail!: (error: Error) => void;
  const answer = new Promise((_, reject) => (fail = reject));
  const { board, seen } = await mountPending(answer, ['change-rollback']);
  await move(board);
  expect(columnOf(board, 'a')).toBe('doing');
  expect(find(board, '[data-card-id="a"]').getAttribute('aria-busy')).toBe(
    'true',
  );
  board.cards = [{ id: 'z', title: 'New', columnId: 'todo' }, ...board.cards];
  const error = new Error('offline');
  fail(error);
  await vi.waitFor(() => expect(seen).toHaveLength(1));
  await vi.waitFor(() =>
    expect(document.querySelector('[aria-live="assertive"]')!.textContent).toBe(
      'Move failed, Alpha returned to To Do',
    ),
  );
  expect(board.cards.map((card) => card.id)).toEqual(['a', 'z', 'b', 'c']);
  expect(columnOf(board, 'a')).toBe('todo');
  expect(seen[0]![1]).toMatchObject({
    error,
    restoredState: { cards: board.cards },
  });
  await vi.waitFor(() =>
    expect(
      (board.shadowRoot!.activeElement as HTMLElement).dataset['cardId'],
    ).toBe('a'),
  );
});

it('takes the record the server returns, also when it moved the card elsewhere', async () => {
  const saved = { id: 'a', title: 'Alpha (saved)', columnId: 'todo' };
  const { board } = await mountPending(Promise.resolve(saved));
  await move(board);
  await vi.waitFor(() =>
    expect(board.cards.find((card) => card.id === 'a')).toBe(saved),
  );
  await vi.waitFor(() =>
    expect(document.querySelector('[aria-live="polite"]')!.textContent).toBe(
      'Alpha (saved) was moved to To Do',
    ),
  );
});
