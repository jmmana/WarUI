import { afterEach, expect, it, vi } from 'vitest';
import { WarKanban } from './full.js';

afterEach(() => document.body.replaceChildren());

const columns = [
  { id: 'todo', title: 'To Do' },
  { id: 'doing', title: 'Doing', limit: 1 },
];
const cards = [
  { id: 'a', title: 'Alpha', columnId: 'todo', description: 'Fix the login', team: 'North' },
  { id: 'b', title: 'Beta', columnId: 'todo', team: 'South' },
  { id: 'c', title: 'Gamma', columnId: 'doing', team: 'North' },
];

/** Mounts a board, recording the details of the named events. */
async function mount(options: Partial<WarKanban> = {}, names: string[] = []) {
  const board = new WarKanban();
  const seen: [string, Record<string, unknown>][] = [];
  for (const name of names)
    board.addEventListener(`war-${name}`, (event) => seen.push([name, (event as CustomEvent<Record<string, unknown>>).detail]));
  Object.assign(board, { columns, cards, reorderable: true, ...options });
  document.body.append(board);
  await board.updateComplete;
  return { board, seen };
}

const find = <T extends Element = HTMLElement>(board: WarKanban, selector: string): T =>
  board.shadowRoot!.querySelector<T>(selector)!;

/** Presses a key on a card. */
async function press(board: WarKanban, key: string): Promise<void> {
  find(board, '[data-card-id="a"]').dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true }));
  await board.updateComplete;
}

it('tells the app when a keyboard move starts, moves and ends', async () => {
  const { board, seen } = await mount({}, ['card-drag-start', 'card-drag-over', 'card-drag-end']);
  for (const key of [' ', 'ArrowRight', ' ']) await press(board, key);
  expect(seen.map(([name]) => name)).toEqual(['card-drag-start', 'card-drag-over', 'card-drag-end']);
  expect(seen[1]![1]).toMatchObject({ cardIds: ['a'], fromColumnId: 'todo', toColumnId: 'doing' });
  expect(seen[2]![1]).toMatchObject({ isDropped: true });
});

it('cancels a keyboard move when focus leaves the board', async () => {
  const { board, seen } = await mount({}, ['card-drag-end']);
  find<HTMLElement>(board, '[data-card-id="a"]').focus();
  await press(board, ' ');
  await press(board, 'ArrowRight');
  find<HTMLElement>(board, '[data-card-id="a"]').blur();
  await vi.waitFor(() => expect(seen).toHaveLength(1));
  expect(seen[0]![1]).toMatchObject({ isDropped: false });
  expect(board.cards[0]!['columnId']).toBe('todo');
});

it('marks a full column during the move and says why the drop was refused', async () => {
  const { board, seen } = await mount({ wipMode: 'block' }, ['change-rejected']);
  await press(board, ' ');
  await press(board, 'ArrowRight');
  expect(board.shadowRoot!.querySelector('[data-cell][data-blocked]')).not.toBeNull();
  await press(board, ' ');
  expect(seen[0]![1]).toMatchObject({ code: 'WIP_MAX', cardIds: ['a'], fromColumnId: 'todo', toColumnId: 'doing' });
});

it('keeps the quick-add open for a blank title and names the source of a new card', async () => {
  const { board, seen } = await mount({ editable: true }, ['card-add']);
  find<HTMLButtonElement>(board, '[data-action="add-card"]').click();
  await board.updateComplete;
  const enter = async (value: string): Promise<void> => {
    const input = find<HTMLInputElement>(board, '[data-editor]');
    input.value = value;
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await board.updateComplete;
  };
  await enter('   ');
  expect(seen).toHaveLength(0);
  await enter('  New  ');
  expect(seen).toHaveLength(1);
  expect(seen[0]![1]).toMatchObject({ source: 'quickAdd', columnId: 'todo' });
  expect(board.cards.at(-1)!.title).toBe('New');
});

it('searches titles and descriptions, from code with the box hidden', async () => {
  const { board, seen } = await mount({}, ['search-change']);
  board.setSearchText('login');
  await board.updateComplete;
  expect(board.shadowRoot!.querySelectorAll('[data-card-id]')).toHaveLength(1);
  expect(seen).toHaveLength(1);
});

it('says once per rebuild which lanes it drew', async () => {
  const { board, seen } = await mount({ swimlaneField: 'team' }, ['swimlanes-built']);
  await vi.waitFor(() => expect(seen).toHaveLength(1));
  expect(seen[0]![1]).toEqual({ laneKeys: ['North', 'South'] });
  board.cards = [...board.cards];
  await board.updateComplete;
  expect(seen).toHaveLength(1);
});
