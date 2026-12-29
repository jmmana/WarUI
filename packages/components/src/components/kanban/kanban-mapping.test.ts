import { afterEach, expect, it, vi } from 'vitest';
import {
  columns,
  mountBoard,
  press,
  readColumn,
  settle,
} from './__fixtures__/kanban-adapter.js';
import { WarKanban } from './full.js';
import type { KanbanCard } from './kanban-types.js';

afterEach(() => document.body.replaceChildren());

const records = () =>
  [
    {
      id: 'a',
      title: 'Alpha',
      meta: { status: 'todo' },
      owner: { name: 'Ana' },
      rank: 1,
    },
    {
      id: 'b',
      title: 'Beta',
      meta: { status: 'done' },
      owner: { name: 'Bo' },
      rank: 2,
    },
  ] as unknown as KanbanCard[];

it('KANB-A15-F04 writes a nested path and keeps the other branches', async () => {
  const onItemsChange = vi.fn();
  const cards = records();
  const board = await mountBoard({
    columns,
    defaultItems: cards,
    fieldMap: { columnId: 'meta.status' },
    reorderable: true,
    onItemsChange,
  });
  await press(board, 'a', ' ', 'ArrowRight', ' ');
  await settle(board);
  const moved = (
    onItemsChange.mock.calls[0]![0] as Record<string, unknown>[]
  ).find((card) => card['id'] === 'a')!;
  expect(moved['meta']).toEqual({ status: 'done' });
  expect(moved['owner']).toBe(
    (cards[0] as unknown as Record<string, unknown>)['owner'],
  );
});

it('KANB-A15-F04 keeps cards in a computed column', async () => {
  const onRejected = vi.fn();
  const board = await mountBoard({
    columns,
    cards: records(),
    fieldMap: {},
    getItemColumnId: (record: { meta: { status: string } }) =>
      record.meta.status,
    reorderable: true,
  });
  board.addEventListener('war-change-rejected', onRejected);
  expect(readColumn(board, 'todo')).toEqual(['a']);
  await press(board, 'a', ' ', 'ArrowRight', ' ');
  await settle(board);
  expect(onRejected).toHaveBeenCalled();
  expect(readColumn(board, 'todo')).toEqual(['a']);
});

it('KANB-A15-F07 changes only the rank of the moved card', async () => {
  const onItemsChange = vi.fn();
  const cards = records();
  const board = await mountBoard({
    columns,
    defaultItems: cards,
    fieldMap: { columnId: 'meta.status' },
    orderMode: 'rank',
    reorderable: true,
    onItemsChange,
  });
  await press(board, 'a', ' ', 'ArrowRight', 'ArrowDown', ' ');
  await settle(board);
  const next = onItemsChange.mock.calls[0]![0] as { id: string }[];
  expect(next.find((card) => card.id === 'b')).toEqual(cards[1]);
  expect(next.find((card) => card.id === 'a')).toMatchObject({ rank: 3 });
});

it('KANB-A15-F03 warns about a missing property and keeps the shape', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  WarKanban.development = true;
  const board = await mountBoard({
    columns,
    cards: [{ key: 'k', status: 'todo', extra: 1 }] as unknown as KanbanCard[],
    fieldMap: { id: 'key', title: 'summary', columnId: 'status' },
  });
  expect(warn).toHaveBeenCalledWith(expect.stringContaining('fieldMap.title'));
  expect(board.getItems()[0]).toEqual({ key: 'k', status: 'todo', extra: 1 });
  WarKanban.development = false;
  warn.mockRestore();
});

it('KANB-A15-F05 derives columns in the order asked and maps column records', async () => {
  const board = await mountBoard({
    columns: [{ key: 'todo', name: 'To Do' }] as never,
    columnFieldMap: { id: 'key', title: 'name' },
    deriveColumns: true,
    columnOrder: ['todo', 'qa'],
    unassignedColumn: true,
    cards: [
      { id: 'a', title: 'A', columnId: 'Review' },
      { id: 'b', title: 'B', columnId: 'review ' },
      { id: 'c', title: 'C', columnId: 'qa' },
      { id: 'd', title: 'D', columnId: '' },
    ],
  });
  expect(board.getColumns().map((column) => column.id)).toEqual([
    'todo',
    'qa',
    'Review',
    'unassigned',
  ]);
  expect(readColumn(board, 'Review')).toEqual(['a', 'b']);
  expect(readColumn(board, 'unassigned')).toEqual(['d']);
  board.cards = board.cards.filter((card) => card.id !== 'c');
  await settle(board);
  expect(board.getColumns().map((column) => column.id)).not.toContain('qa');
});
