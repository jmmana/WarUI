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
