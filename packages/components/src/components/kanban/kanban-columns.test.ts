import { afterEach, expect, it, vi } from 'vitest';
import { WarKanban } from './full.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const columns = [
  { id: 'todo', title: 'To Do', minWidth: 200, maxWidth: 400 },
  { id: 'doing', title: 'Doing' },
  { id: 'done', title: 'Done' },
];
const cards = [{ id: 'a', title: 'Alpha', columnId: 'todo' }];

/** Mounts a board, recording the details of the named events. */
async function mount(options: Partial<WarKanban> = {}, names: string[] = []) {
  const board = new WarKanban();
  const seen: [string, Record<string, unknown>][] = [];
  for (const name of names)
    board.addEventListener(`war-${name}`, (event) => seen.push([name, (event as CustomEvent<Record<string, unknown>>).detail]));
  Object.assign(board, { columns, cards, ...options });
  document.body.append(board);
  await board.updateComplete;
  return { board, seen };
}

const find = <T extends Element = HTMLElement>(board: WarKanban, selector: string): T =>
  board.shadowRoot!.querySelector<T>(selector)!;
const order = (board: WarKanban): (string | undefined)[] =>
  Array.from(board.shadowRoot!.querySelectorAll<HTMLElement>('.war-kanban-column'), (column) => column.dataset['columnId']);

it('collapses by method with one event, shows the count and keeps focus on the rail', async () => {
  const { board, seen } = await mount({ collapsible: true, collapsedWidth: 64, reorderable: true }, ['column-toggle']);
  find(board, '[data-card-id="a"]').focus();
  board.collapseColumn('todo');
  board.collapseColumn('todo');
  await board.updateComplete;
  expect(seen.map(([, detail]) => detail)).toEqual([{ columnId: 'todo', collapsed: true }]);
  const column = find(board, '[data-column-id="todo"]');
  expect(column.querySelector('.war-kanban-count')!.textContent).toContain('1');
  await vi.waitFor(() => expect((board.shadowRoot!.activeElement as HTMLElement).dataset['action']).toBe('toggle-column'));
  expect(board.shadowRoot!.activeElement!.getAttribute('aria-controls')).toBe(column.id);
  expect(find(board, '[part="board"]').style.getPropertyValue('--war-kanban-collapsed-width')).toBe('64px');
  board.expandColumn('todo');
  expect(board.collapsedColumnIds).toEqual([]);
});

it('starts collapsed the columns that ask for it, once', async () => {
  const { board } = await mount({ columns: [columns[0]!, { ...columns[1]!, collapsed: true }] });
  await vi.waitFor(() => expect(board.collapsedColumnIds).toEqual(['doing']));
  board.expandColumn('doing');
  await board.updateComplete;
  expect(board.collapsedColumnIds).toEqual([]);
});

it('mirrors scrollLeft and the resize keys in right-to-left', async () => {
  const { board } = await mount({ resizableColumns: true });
  board.dir = 'rtl';
  board.style.direction = 'rtl';
  board.scrollLeft = 30;
  expect(find(board, '[part="board"]').scrollLeft).toBe(-30);
  expect(board.scrollLeft).toBe(30);
  board.columnWidths = { todo: 300 };
  await board.updateComplete;
  find(board, '[data-resize="todo"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, composed: true }));
  expect(board.columnWidths['todo']).toBe(310);
});

it('keeps a width within the limits of the column and reports the end once', async () => {
  const { board, seen } = await mount({ resizableColumns: true }, ['column-resize', 'column-resize-end']);
  board.setColumnWidth('todo', 900);
  expect(board.columnWidths).toEqual({ todo: 400 });
  await board.updateComplete;
  const handle = (): HTMLElement => find(board, '[data-resize="todo"]');
  expect([handle().getAttribute('aria-valuemin'), handle().getAttribute('aria-valuemax'), handle().getAttribute('aria-valuenow')]).toEqual(['200', '400', '400']);
  seen.length = 0;
  handle().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', shiftKey: true, bubbles: true, composed: true }));
  expect(seen.map(([name, detail]) => [name, detail['width']])).toEqual([['column-resize', 350], ['column-resize-end', 350]]);
  seen.length = 0;
  handle().dispatchEvent(new PointerEvent('pointerdown', { button: 0, pointerId: 1, bubbles: true, composed: true }));
  for (const clientX of [250, 260]) window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, clientX }));
  window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1 }));
  window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, clientX: 300 }));
  expect(seen.map(([name]) => name)).toEqual(['column-resize', 'column-resize', 'column-resize-end']);
  handle().dispatchEvent(new MouseEvent('dblclick', { bubbles: true, composed: true }));
  expect(board.columnWidths).toEqual({});
});

it('stops resizing when the board is removed', async () => {
  const { board } = await mount({ resizableColumns: true });
  find(board, '[data-resize="todo"]').dispatchEvent(new PointerEvent('pointerdown', { button: 0, pointerId: 1, bubbles: true, composed: true }));
  board.remove();
  window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, clientX: 300 }));
  expect(board.columnWidths).toBeUndefined();
});

it('draws pinned columns at their edge without changing the data', async () => {
  const { board, seen } = await mount({ reorderable: true }, ['column-pin-change']);
  board.pinColumn('done');
  board.pinColumn('todo', 'end');
  await board.updateComplete;
  expect(order(board)).toEqual(['done', 'doing', 'todo']);
  expect(board.columns.map((column) => column.id)).toEqual(['todo', 'doing', 'done']);
  expect(board.shadowRoot!.querySelector('[data-handle]')).toBeNull();
  board.unpinColumn('done');
  board.unpinColumn('todo');
  await board.updateComplete;
  expect(order(board)).toEqual(['todo', 'doing', 'done']);
  expect(seen.map(([, detail]) => detail['pinned'])).toEqual(['start', 'end', 'none', 'none']);
});

it('rejects an unknown column and expands a collapsed target when asked', async () => {
  const { board } = await mount({ collapsedColumnIds: ['done'] });
  await expect(board.scrollToColumn('nope')).rejects.toThrow('no column nope');
  await board.scrollToColumn('done', { expand: true, focus: true });
  expect(board.collapsedColumnIds).toEqual([]);
  expect(board.shadowRoot!.activeElement).toBe(find(board, '[data-column-id="done"]'));
});

it('saves and restores the layout without touching the cards', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const { board, seen } = await mount({ layoutStateDebounce: 20 }, ['layout-state-change']);
  board.setColumnWidth('todo', 300);
  board.collapseColumn('done');
  board.pinColumn('doing');
  await vi.waitFor(() => expect(seen).toHaveLength(1));
  const saved = JSON.stringify(board.getLayoutState());
  expect(JSON.parse(saved)).toMatchObject({ version: 1, widths: { todo: 300 }, collapsed: ['done'], pinned: { doing: 'start' } });
  const other = await mount();
  const before = other.board.cards;
  expect(other.board.setLayoutState(saved.replace('"done"', '"gone"'))).toBe(true);
  expect(other.board.columnWidths).toEqual({ todo: 300 });
  expect(other.board.collapsedColumnIds).toEqual([]);
  expect(warn).toHaveBeenCalledWith('WarKanban: layout state names unknown columns', ['gone']);
  expect(other.board.cards).toBe(before);
  expect(other.board.setLayoutState('{')).toBe(false);
  expect(other.board.setLayoutState({ version: 0 })).toBe(false);
});
