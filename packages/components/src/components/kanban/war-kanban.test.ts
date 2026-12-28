import { afterEach, expect, it, vi } from 'vitest';
import { WarKanban } from './war-kanban.js';

afterEach(() => {
  document.body.replaceChildren();
  WarKanban.development = false;
  vi.restoreAllMocks();
});

it('groups cards in declared column order, escapes labels and warns about orphaned cards', async () => {
  WarKanban.development = true;
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const board = new WarKanban();
  board.columns = [
    { id: 'review', title: '<strong>Review</strong>' },
    { id: 'todo', title: 'To Do' },
  ];
  board.columnKeyField = 'status';
  board.cards = [
    { id: '1', title: 'First', status: 'todo' },
    { id: '2', title: 'Second', status: 'review' },
    { id: '3', title: 'Orphan', status: null },
  ];
  document.body.append(board);
  await board.updateComplete;
  const root = board.shadowRoot!;
  const groups = Array.from(root.querySelectorAll('[role=group]'));
  expect(
    groups.map((group) => group.querySelector('li')?.textContent?.trim()),
  ).toEqual(['Second', 'First']);
  expect(groups[0]?.querySelector('h2')?.textContent?.trim()).toBe(
    '<strong>Review</strong>',
  );
  expect(groups[0]?.querySelector('strong')).toBeNull();
  expect(warn).toHaveBeenCalledWith(
    'WarKanban: card has no matching column',
    '3',
  );
});

it('signals readiness once and refreshes after an in-place update', async () => {
  const board = new WarKanban();
  const ready = vi.fn();
  board.addEventListener('war-board-ready', ready);
  const columns = [{ id: 'todo', title: 'To Do' }];
  board.columns = columns;
  document.body.append(board);
  await board.updateComplete;
  columns.push({ id: 'done', title: 'Done' });
  board.refresh();
  await board.updateComplete;
  expect(board.shadowRoot?.querySelectorAll('[role=group]')).toHaveLength(2);
  expect(ready).toHaveBeenCalledTimes(1);
});

it('falls back to 272 pixels for invalid fixed widths and reports width changes', async () => {
  const board = new WarKanban();
  board.columns = [{ id: 'todo', title: 'To Do' }];
  const changes: unknown[] = [];
  board.addEventListener('war-layout-change', (event) => {
    if (event instanceof CustomEvent) changes.push(event.detail);
  });
  document.body.append(board);
  await board.updateComplete;
  board.columnWidth = -100;
  await board.updateComplete;
  const column = board.shadowRoot?.querySelector<HTMLElement>('[role=group]');
  expect(column?.style.flexBasis).toBe('272px');
  expect(changes).toEqual([{ reason: 'columnWidth', value: -100 }]);
});

it('resolves fluid width conflicts and honors per-column bounds and fixed overrides', async () => {
  WarKanban.development = true;
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const board = new WarKanban();
  board.columnWidthMode = 'fluid';
  board.columnMinWidth = 120;
  board.columnMaxWidth = 250;
  board.columns = [
    { id: 'todo', title: 'To Do', minWidth: 300 },
    { id: 'review', title: 'Review', maxWidth: 180 },
    { id: 'done', title: 'Done', width: 90 },
  ];
  document.body.append(board);
  await board.updateComplete;
  const columns =
    board.shadowRoot?.querySelectorAll<HTMLElement>('[role=group]');
  expect(columns?.[0]?.style.minInlineSize).toBe('300px');
  expect(columns?.[0]?.style.maxInlineSize).toBe('300px');
  expect(columns?.[1]?.style.minInlineSize).toBe('120px');
  expect(columns?.[1]?.style.maxInlineSize).toBe('180px');
  expect(columns?.[2]?.style.flexBasis).toBe('90px');
  expect(columns?.[2]?.style.minInlineSize).toBe('');
  expect(warn).toHaveBeenCalledWith(
    'WarKanban: minimum width exceeds maximum width',
    'todo',
  );
});

it('uses the per-column heading and falls back when a template throws', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {});
  const board = new WarKanban();
  const heading = document.createElement('strong');
  heading.textContent = 'Custom heading';
  board.columns = [
    { id: 'todo', title: 'To Do', headerTemplate: () => heading },
    { id: 'done', title: 'Done' },
  ];
  board.columnHeaderTemplate = () => {
    throw new Error('invalid template');
  };
  document.body.append(board);
  await board.updateComplete;
  const headers = board.shadowRoot?.querySelectorAll('[part="column-header"]');
  expect(headers?.[0]?.textContent?.trim()).toBe('Custom heading');
  expect(headers?.[1]?.querySelector('h2')?.textContent?.trim()).toBe('Done');
  expect(error).toHaveBeenCalledTimes(1);
});

it('warns once when a fill-parent board has a zero-height parent', async () => {
  WarKanban.development = true;
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const parent = document.createElement('div');
  const board = new WarKanban();
  board.heightMode = 'fill-parent';
  parent.append(board);
  document.body.append(parent);
  await board.updateComplete;
  board.refresh();
  await board.updateComplete;
  expect(warn).toHaveBeenCalledExactlyOnceWith(
    'WarKanban: fill-parent requires a parent with a non-zero height',
  );
});

it('does not warn about the limits of a column that has its own width', async () => {
  WarKanban.development = true;
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const board = new WarKanban();
  board.columnWidthMode = 'fluid';
  board.columnWidths = { review: 200 };
  board.columns = [
    { id: 'todo', title: 'To Do', width: 90, minWidth: 300, maxWidth: 100 },
    { id: 'review', title: 'Review', minWidth: 300, maxWidth: 100 },
  ];
  document.body.append(board);
  await board.updateComplete;
  expect(warn).not.toHaveBeenCalled();
});
