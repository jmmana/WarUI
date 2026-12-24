import { afterEach, expect, it, vi } from 'vitest';
import { WarKanban } from './full.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const columns = [
  { id: 'todo', title: 'To Do', minWidth: 200, maxWidth: 400 },
  { id: 'doing', title: 'Doing', collapsed: true },
];

/** Mounts a board and lets its start-up work finish. */
async function mount(options: Partial<WarKanban> = {}): Promise<WarKanban> {
  const board = new WarKanban();
  Object.assign(board, { columns, ...options });
  document.body.append(board);
  await board.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 0));
  return board;
}

const wait = () => new Promise((resolve) => setTimeout(resolve, 60));

it('keeps a restored layout until the columns arrive', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const board = await mount({ columns: [] });
  expect(
    board.setLayoutState({
      version: 1,
      widths: { todo: 900, gone: 300 },
      pinned: { todo: 'start' },
      collapsed: ['todo'],
    }),
  ).toBe(true);
  board.columns = columns;
  await wait();
  expect(board.columnWidths).toEqual({ todo: 400 });
  expect(board.pinnedColumns).toEqual({ todo: 'start' });
  expect(board.collapsedColumnIds).toEqual(['todo']);
  expect(warn).toHaveBeenCalledWith(
    'WarKanban: layout state names unknown columns',
    ['gone'],
  );
});

it('ignores stored values it cannot use', async () => {
  const board = await mount();
  const state = JSON.stringify({
    version: 1,
    widths: { todo: 'abc', doing: -5 },
    pinned: { todo: 'left' },
    collapsed: 'todo',
    density: 'huge',
    scrollLeft: 'far',
  });
  expect(board.setLayoutState(state)).toBe(true);
  expect(board.columnWidths).toEqual({});
  expect(board.pinnedColumns).toEqual({});
  expect(board.collapsedColumnIds).toEqual([]);
  expect(board.density).toBeUndefined();
  expect(board.setLayoutState('null')).toBe(false);
});

it('sends no layout report after the board is removed', async () => {
  const board = await mount({ layoutStateDebounce: 20 });
  const seen = vi.fn();
  board.addEventListener('war-layout-state-change', seen);
  board.setColumnWidth('todo', 300);
  await board.updateComplete;
  board.remove();
  await wait();
  expect(seen).not.toHaveBeenCalled();
});

it('measures pin offsets only when a column is pinned', async () => {
  const board = await mount();
  const part = board.shadowRoot!.querySelector('[part="board"]');
  const styles = vi.spyOn(globalThis, 'getComputedStyle');
  const reads = () => styles.mock.calls.filter(([node]) => node === part);
  board.requestUpdate();
  await board.updateComplete;
  expect(reads()).toHaveLength(0);
  board.pinColumn('todo');
  await board.updateComplete;
  expect(reads()).not.toHaveLength(0);
});

it('leaves column focus alone when arrows move a resize handle', async () => {
  const board = await mount({ resizableColumns: true });
  const handle = board.shadowRoot!.querySelector<HTMLElement>(
    '[data-resize="todo"]',
  )!;
  handle.focus();
  handle.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true,
      composed: true,
    }),
  );
  expect(board.shadowRoot!.activeElement).toBe(handle);
});
