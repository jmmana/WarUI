/* eslint-disable @typescript-eslint/require-await, @typescript-eslint/unbound-method */
import { afterEach, expect, it, vi } from 'vitest';
import {
  columns,
  findAll,
  mountBoard,
  press,
  readColumn,
  rows,
  settle,
} from './__fixtures__/kanban-adapter.js';
import type {
  KanbanAdapterContext,
  KanbanDataAdapter,
  KanbanItemsQuery,
} from './data-types.js';
import './full.js';

afterEach(() => document.body.replaceChildren());

const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

function createSearch() {
  const calls: { query: KanbanItemsQuery; context: KanbanAdapterContext }[] =
    [];
  const dataAdapter: KanbanDataAdapter = {
    loadColumns: () => columns,
    loadItems: (query, context) => {
      calls.push({ query, context });
      const needle = query.query?.search ?? '';
      return rows.filter(
        (card) =>
          card.columnId === query.columnId && card.title.includes(needle),
      );
    },
  };
  return { calls, dataAdapter };
}

it('KANB-A15-F16 asks the server once the typing stops, the same for every column', async () => {
  const { calls, dataAdapter } = createSearch();
  const board = await mountBoard({
    dataAdapter,
    queryMode: 'server',
    queryDebounceMs: 5,
    searchable: true,
  });
  expect(calls).toHaveLength(2);
  board.setSearchText('Al');
  board.setSearchText('Alpha');
  await settle(board);
  await wait(30);
  await settle(board);
  expect(calls).toHaveLength(4);
  expect(calls[2]!.query.query).toEqual({ search: 'Alpha' });
  expect(calls[3]!.query.query).toEqual({ search: 'Alpha' });
  expect(readColumn(board, 'todo')).toEqual(['a']);
  expect(readColumn(board, 'done')).toEqual([]);
});

it('KANB-A15-F16 waits for the app when it holds the query, and locks reordering under a sort', async () => {
  const { calls, dataAdapter } = createSearch();
  const onQueryChange = vi.fn();
  const onRejected = vi.fn();
  dataAdapter.moveItem = vi.fn();
  const board = await mountBoard({
    dataAdapter,
    queryMode: 'server',
    query: {},
    onQueryChange,
    queryDebounceMs: 0,
    reorderable: true,
  });
  board.addEventListener('war-change-rejected', onRejected);
  board.setSearchText('Alpha');
  await settle(board);
  await wait(10);
  expect(onQueryChange).toHaveBeenCalledWith({ search: 'Alpha' });
  expect(calls).toHaveLength(2);
  board.query = { sort: { field: 'dueDate' } };
  await settle(board);
  expect(calls).toHaveLength(4);
  await press(board, 'a', ' ', 'ArrowDown', ' ');
  await settle(board);
  expect(dataAdapter.moveItem).not.toHaveBeenCalled();
  await press(board, 'a', ' ', 'ArrowRight', ' ');
  await settle(board);
  expect(dataAdapter.moveItem).toHaveBeenCalledTimes(1);
});

it('KANB-A15-F17 draws only the latest answer, whatever order the answers come in', async () => {
  let seed = 7;
  const random = (): number => (seed = (seed * 48271) % 2147483647) % 20;
  const onRequestAborted = vi.fn();
  const signals: AbortSignal[] = [];
  const dataAdapter: KanbanDataAdapter = {
    loadItems: async (query, { signal }) => {
      signals.push(signal);
      const search = query.query?.search ?? '';
      // Ignores the signal on purpose.
      await wait(random());
      return rows
        .filter((card) => card.columnId === query.columnId)
        .map((card) => ({ ...card, title: `${card.title} ${search}` }));
    },
  };
  const board = await mountBoard({
    columns,
    dataAdapter,
    queryMode: 'server',
    query: {},
    onRequestAborted,
  });
  for (const search of ['1', '2', '3', '4', '5']) board.query = { search };
  await wait(60);
  await settle(board);
  expect(findAll(board, '[data-card-id="a"]')[0]!.textContent).toContain(
    'Alpha 5',
  );
  expect(signals.filter((signal) => signal.aborted).length).toBe(
    signals.length - 2,
  );
  expect(onRequestAborted).toHaveBeenCalled();
  expect(findAll(board, '[part="column-error"]')).toHaveLength(0);
});

it('KANB-A15-F17 gives up the loads but not the saves', async () => {
  const saves: AbortSignal[] = [];
  let loads: AbortSignal | undefined;
  const dataAdapter: KanbanDataAdapter = {
    loadItems: (query, { signal }) => {
      if (query.columnId === 'done') {
        loads = signal;
        return new Promise(() => {});
      }
      return rows.filter((card) => card.columnId === query.columnId);
    },
    moveItem: (_move, { signal }) => {
      saves.push(signal);
      return new Promise(() => {});
    },
  };
  const board = await mountBoard({
    columns,
    dataAdapter,
    reorderable: true,
    loading: false,
  });
  await press(board, 'a', ' ', 'ArrowRight', ' ');
  board.abortPending();
  await settle(board);
  expect(loads!.aborted).toBe(true);
  expect(saves[0]?.aborted).toBe(false);
  expect(findAll(board, '[part="column-error"]')).toHaveLength(0);
});
