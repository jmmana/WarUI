import { afterEach, expect, it, vi } from 'vitest';
import {
  findAll,
  mountBoard,
  press,
  settle,
} from './__fixtures__/kanban-adapter.js';
import type { WarKanban } from './full.js';

afterEach(() => document.body.replaceChildren());

const columns = [
  { id: 'todo', title: 'To Do' },
  { id: 'done', title: 'Done' },
];
const cards = [
  { id: 'a', title: 'Alpha', columnId: 'todo', team: 'n' },
  { id: 'b', title: 'Beta', columnId: 'done', team: 'n' },
];
const mount = (options: Partial<WarKanban> = {}) =>
  mountBoard({ columns, cards, reorderable: true, ...options });
const readDetails = (board: WarKanban, name: string): unknown[] => {
  const seen: unknown[] = [];
  board.addEventListener(name, (event) =>
    seen.push((event as CustomEvent<unknown>).detail),
  );
  return seen;
};
const readColumnOf = (board: WarKanban, id: string): unknown =>
  board.cards.find((card) => card.id === id)?.['columnId'];
const readSpoken = async (): Promise<string> => {
  await new Promise((resolve) => setTimeout(resolve, 150));
  return document.querySelector('[aria-live="polite"]')!.textContent ?? '';
};

it('gives the index the cards would take while they are moved', async () => {
  const board = await mount();
  const seen = readDetails(board, 'war-card-drag-over');
  await press(board, 'a', ' ', 'ArrowRight', 'ArrowDown');
  expect(seen.at(-1)).toMatchObject({ toColumnId: 'done', index: 1 });
});

it('names the lane a card leaves', async () => {
  const board = await mount({ swimlaneField: 'team' });
  const seen = readDetails(board, 'war-card-move');
  await press(board, 'a', ' ', 'ArrowRight', ' ');
  await settle(board);
  expect(seen[0]).toMatchObject({ fromLaneId: 'n', toLaneId: 'n' });
});

it('keeps the card lifted when canDrop refuses the target', async () => {
  const canDrop = vi.fn(({ toColumnId }: { toColumnId: string }) =>
    toColumnId === 'done' ? 'Done needs a review' : true,
  );
  const board = await mount({ canDrop });
  const blocked = readDetails(board, 'war-move-blocked');
  await press(board, 'a', ' ', 'ArrowRight', ' ');
  await settle(board);
  expect(blocked[0]).toMatchObject({
    code: 'CAN_DROP',
    message: 'Done needs a review',
    toColumnId: 'done',
  });
  expect(readColumnOf(board, 'a')).toBe('todo');
  await press(board, 'a', 'ArrowLeft', ' ');
  await settle(board);
  expect(blocked).toHaveLength(1);
});

it('says so when every other column is blocked', async () => {
  const board = await mount({ canDrop: () => false });
  await press(board, 'a', ' ');
  await settle(board);
  expect(await readSpoken()).toContain('Press Escape to cancel');
});

it('reports a full column with a code and a message', async () => {
  const board = await mount({
    wipMode: 'block',
    columns: [
      { id: 'todo', title: 'To Do' },
      { id: 'done', title: 'Done', limit: 1 },
    ],
  });
  const blocked = readDetails(board, 'war-move-blocked');
  await press(board, 'a', ' ', 'ArrowRight', ' ');
  await settle(board);
  expect(blocked[0]).toMatchObject({
    code: 'WIP_MAX',
    message: 'Not allowed: Done has a limit of 1.',
  });
});

it('names a collapsed column with its count and says where a card went', async () => {
  const board = await mount({
    collapsible: true,
    collapsedColumnIds: ['done'],
  });
  const names = findAll(board, '.war-kanban-column > span[hidden]').map(
    (node) => node.textContent.trim(),
  );
  expect(names).toEqual(['To Do, 1 card', 'Done, collapsed, 1 card']);
  await press(board, 'a', ' ', 'ArrowRight', ' ');
  await settle(board);
  expect(readColumnOf(board, 'a')).toBe('done');
  expect(await readSpoken()).toContain('collapsed column Done');
});

it('does not offer a move the adapter cannot store', async () => {
  const board = await mount({
    dataAdapter: { loadColumns: () => Promise.resolve(columns) },
  });
  const moves = readDetails(board, 'war-card-move');
  await settle(board);
  await press(board, 'a', ' ', 'ArrowRight', ' ');
  await settle(board);
  expect(moves).toHaveLength(0);
});
