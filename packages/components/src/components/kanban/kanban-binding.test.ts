import { afterEach, expect, it, vi } from 'vitest';
import {
  columns,
  mountBoard,
  press,
  readColumn,
  rows,
  settle,
} from './__fixtures__/kanban-adapter.js';
import { WarKanban } from './full.js';

afterEach(() => {
  document.body.replaceChildren();
  WarKanban.development = false;
  vi.restoreAllMocks();
});

/** Moves card `a` one column to the right with the keyboard. */
async function moveRight(board: WarKanban): Promise<void> {
  await press(board, 'a', ' ', 'ArrowRight', ' ');
  await settle(board);
}

it('KANB-A15-F01 keeps its own data from the defaults, and reset restores it', async () => {
  const onItemsChange = vi.fn();
  WarKanban.development = true;
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const board = await mountBoard({
    reorderable: true,
    onItemsChange,
    defaultColumns: columns,
    defaultItems: rows,
  });
  await moveRight(board);
  expect(readColumn(board, 'done')).toContain('a');
  expect(onItemsChange).toHaveBeenCalledTimes(1);
  expect(onItemsChange.mock.calls[0]![1]).toMatchObject({ type: 'move' });
  const copy = board.getItems();
  (copy[0] as { title: string }).title = 'Changed outside';
  expect(board.getItems()[0]!.title).not.toBe('Changed outside');
  board.defaultItems = [];
  await settle(board);
  expect(board.getItems()).toHaveLength(2);
  expect(warn).toHaveBeenCalledWith(expect.stringContaining('read once'));
  board.reset();
  await settle(board);
  expect(readColumn(board, 'todo')).toEqual(['a']);
});

it('KANB-A15-F02 draws only what the app sets back, and a veto reports nothing', async () => {
  const onItemsChange = vi.fn();
  const board = await mountBoard({
    reorderable: true,
    columns,
    cards: rows,
    onItemsChange,
  });
  await moveRight(board);
  expect(onItemsChange).toHaveBeenCalledTimes(1);
  expect(readColumn(board, 'todo')).toEqual(['a']);
  board.cards = onItemsChange.mock.calls[0]![0] as typeof rows;
  await settle(board);
  expect(readColumn(board, 'done')).toContain('a');
  onItemsChange.mockClear();
  board.onBeforeItemMove = () => false;
  await press(board, 'a', ' ', 'ArrowLeft', ' ');
  await settle(board);
  expect(onItemsChange).not.toHaveBeenCalled();
  expect(readColumn(board, 'done')).toContain('a');
});
