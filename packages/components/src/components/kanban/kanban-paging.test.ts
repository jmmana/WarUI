/* eslint-disable @typescript-eslint/require-await, @typescript-eslint/unbound-method */
import { afterEach, expect, it, vi } from 'vitest';
import {
  columns,
  findAll,
  mountBoard,
  readColumn,
  settle,
} from './__fixtures__/kanban-adapter.js';
import type { KanbanItemsQuery } from './data-types.js';
import type { WarKanban } from './full.js';

afterEach(() => document.body.replaceChildren());

const card = (id: number) => ({
  id: `c${id}`,
  title: `Card ${id}`,
  columnId: 'todo',
});
const button = (board: WarKanban, part: string) =>
  findAll(board, `[part="${part}"]`)[0]!;

/** A column of five cards read two at a time; a new one appears after the first part. */
function createCursorAdapter() {
  return {
    loadColumns: () => columns,
    loadItems: vi.fn(async ({ columnId, cursor }: KanbanItemsQuery) => {
      if (columnId !== 'todo') return { items: [] };
      const from = Number(cursor ?? 0);
      const items = from
        ? [card(from), card(from + 1), card(from + 2)]
        : [card(1), card(2)];
      return from >= 4
        ? { items: [card(5)], nextCursor: null }
        : { items, nextCursor: String(from + 2), totalCount: 5 };
    }),
  };
}

it('KANB-A15-F14 appends parts without repeats and coalesces calls', async () => {
  const adapter = createCursorAdapter();
  const board = await mountBoard({
    pagination: { mode: 'cursor', pageSize: 2 },
    dataAdapter: adapter,
  });
  expect(readColumn(board, 'todo')).toEqual(['c1', 'c2']);
  adapter.loadItems.mockClear();
  await Promise.all([board.loadMore('todo'), board.loadMore('todo')]);
  await settle(board);
  expect(adapter.loadItems).toHaveBeenCalledTimes(1);
  expect(adapter.loadItems.mock.calls[0]![0]).toEqual({
    columnId: 'todo',
    limit: 2,
    cursor: '2',
  });
  button(board, 'load-more').click();
  await settle(board);
  expect(readColumn(board, 'todo')).toEqual(['c1', 'c2', 'c3', 'c4', 'c5']);
  expect(findAll(board, '[part="load-more"]')).toHaveLength(0);
});

it('KANB-A15-F15 loads at the end of a scroll, up to the automatic limit', async () => {
  const adapter = createCursorAdapter();
  const board = await mountBoard({
    pagination: { mode: 'cursor' },
    infiniteScroll: { maxAutoPages: 1 },
    dataAdapter: adapter,
  });
  adapter.loadItems.mockClear();
  const list = findAll(
    board,
    '[data-column="todo"] [data-card-id]',
  )[0]!.closest('ul, ol')!;
  list.dispatchEvent(new Event('scroll'));
  await settle(board);
  list.dispatchEvent(new Event('scroll'));
  await settle(board);
  expect(adapter.loadItems).toHaveBeenCalledTimes(1);
  expect(findAll(board, '[part="load-more"]')).toHaveLength(1);
});

it('KANB-A15-F13 turns the pages of one column and keeps the server total', async () => {
  const loadItems = vi.fn(async ({ columnId, page }: KanbanItemsQuery) =>
    columnId === 'todo' ? { items: [card(page!)], totalCount: 3 } : [],
  );
  const board = await mountBoard({
    pagination: { mode: 'page', pageSize: 1, columns: ['todo'] },
    showColumnCount: true,
    dataAdapter: { loadColumns: () => columns, loadItems },
  });
  const pager = button(board, 'pager');
  expect(pager.textContent).toContain('Page 1 of 3');
  pager.querySelectorAll('button')[1]!.click();
  await settle(board);
  expect(loadItems).toHaveBeenLastCalledWith(
    { columnId: 'todo', page: 2, pageSize: 1 },
    expect.anything(),
  );
  expect(readColumn(board, 'todo')).toEqual(['c2']);
  expect(
    findAll(board, '[data-column-id="todo"] [part="column-count"]')[0]!
      .textContent,
  ).toContain('3');
});
