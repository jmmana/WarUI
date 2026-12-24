import { expect, it, vi } from 'vitest';
import { WarKanban } from './war-kanban.js';

const columns = [
  { id: 'todo', title: 'To Do' },
  { id: 'doing', title: 'Doing', collapsed: true },
  { id: 'done', title: 'Done' },
];

it('applies the calls made before the board code arrives', async () => {
  const board = new WarKanban();
  board.columns = columns;
  document.body.append(board);
  const saved = { version: 1, widths: { todo: 300 }, collapsed: ['done'] };
  expect(board.setLayoutState(saved)).toBe(true);
  board.pinColumn('done', 'end');
  const scrolled = board.scrollToColumn('todo');
  await expect(scrolled).resolves.toBeUndefined();
  // `collapsed: true` on Doing must not undo the restored layout.
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(board.columnWidths).toEqual({ todo: 300 });
  expect(board.collapsedColumnIds).toEqual(['done']);
  expect(board.pinnedColumns).toEqual({ done: 'end' });
  await vi.waitFor(() =>
    expect(
      board.shadowRoot!.querySelectorAll('.war-kanban-column'),
    ).toHaveLength(3),
  );
});
