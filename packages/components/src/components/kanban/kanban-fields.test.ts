import { afterEach, expect, it, vi } from 'vitest';
import {
  columns,
  createAdapter,
  findAll,
  mountBoard,
  press,
  readColumn,
  settle,
} from './__fixtures__/kanban-adapter.js';
import { WarKanban } from './full.js';
import type { KanbanCard, KanbanFieldMap } from './kanban-types.js';

afterEach(() => {
  document.body.replaceChildren();
  WarKanban.development = false;
  vi.restoreAllMocks();
});

const fieldMap: KanbanFieldMap = {
  id: 'key',
  title: 'summary',
  columnId: 'status',
  order: 'rank',
};
const readIssues = () => [
  { key: 1, summary: 'First', status: 'todo', rank: 10, extra: { n: 1 } },
  { key: 'B-2', summary: 'Second', status: 'done', rank: 20 },
  { key: 3, summary: 'Third', status: 'done', rank: 30 },
];
const asCards = (list: object[]) => list as unknown as KanbanCard[];
const readRecords = (board: WarKanban) =>
  board.cards as unknown as Record<string, unknown>[];

const mount = (options: Partial<WarKanban> = {}) =>
  mountBoard({
    columns,
    cards: asCards(readIssues()),
    fieldMap,
    reorderable: true,
    editable: true,
    ...options,
  });

it('draws records of another shape and names them by the mapped title', async () => {
  const board = await mount();
  expect(readColumn(board, 'todo')).toEqual(['1']);
  expect(readColumn(board, 'done')).toEqual(['B-2', '3']);
  expect(findAll(board, '[data-card-id="1"]')[0]!.textContent).toContain(
    'First',
  );
  expect(readRecords(board)).toEqual(readIssues());
});

it('writes a move to the mapped column and order only', async () => {
  const board = await mount();
  const undone = vi.fn();
  board.addEventListener('war-history-change', (event) => {
    undone((event as CustomEvent<{ cards: unknown }>).detail.cards);
  });
  await press(board, '1', ' ', 'ArrowRight', 'ArrowDown', ' ');
  await settle(board);
  const first = readRecords(board).find((record) => record['key'] === 1)!;
  expect(first).toEqual({ ...readIssues()[0], status: 'done', rank: 25 });
  expect(readColumn(board, 'done')).toEqual(['B-2', '1', '3']);
  board.undo();
  await settle(board);
  expect(readRecords(board)).toEqual(readIssues());
  expect(undone.mock.calls[0]![0]).toEqual(readIssues());
});

it('keeps unmapped properties through a rename', async () => {
  const board = await mount();
  findAll(board, '[data-card-id="1"] [data-action="edit-card"]')[0]!.click();
  await settle(board);
  const input = findAll(board, '[data-card-id="1"] [data-editor]')[0]!;
  (input as HTMLInputElement).value = 'Renamed';
  input.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      composed: true,
    }),
  );
  await settle(board);
  expect(readRecords(board)[0]).toEqual({
    ...readIssues()[0],
    summary: 'Renamed',
  });
});

it('draws the view again when the map changes, without touching the data', async () => {
  const board = await mount();
  const cards = board.cards;
  board.fieldMap = { ...fieldMap, title: 'status' };
  await settle(board);
  expect(findAll(board, '[data-card-id="1"]')[0]!.textContent).toContain(
    'todo',
  );
  expect(board.cards).toBe(cards);
  expect(readRecords(board)).toEqual(readIssues());
});

it('warns once per missing property, naming the field and the record', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  WarKanban.development = true;
  const board = await mount({ fieldMap: { ...fieldMap, title: 'subject' } });
  board.cards = [...board.cards];
  await settle(board);
  const found = warn.mock.calls.filter((call) =>
    String(call[0]).includes('fieldMap.title'),
  );
  expect(found).toHaveLength(3);
  expect(String(found[0]![0])).toContain('"1"');
  expect(findAll(board, '[data-card-id="1"]')[0]!.textContent).toContain(
    'Untitled',
  );
});

it('passes adapter records through the map, and sends them back as they were', async () => {
  const adapter = createAdapter({
    loadItems: vi.fn(({ columnId }: { columnId: string }) =>
      Promise.resolve(
        asCards(readIssues().filter((issue) => issue.status === columnId)),
      ),
    ),
    updateItem: vi.fn(() => Promise.resolve()),
  });
  const board = await mount({ dataAdapter: adapter, cards: [] });
  expect(readColumn(board, 'done')).toEqual(['B-2', '3']);
  await press(board, '1', ' ', 'ArrowRight', ' ');
  await settle(board);
  expect(adapter.moveItem).toHaveBeenCalledWith(
    expect.objectContaining({ id: '1', toColumnId: 'done' }),
    expect.anything(),
  );
  expect(
    readRecords(board).find((record) => record['key'] === 1),
  ).toMatchObject({
    status: 'done',
    extra: { n: 1 },
  });
});

it('gives a card dropped before an equal number one below it', async () => {
  const board = await mount({
    cards: asCards([
      { key: 1, summary: 'First', status: 'todo', rank: 10 },
      { key: 3, summary: 'Third', status: 'done', rank: 10 },
    ]),
  });
  await press(board, '1', ' ', 'ArrowRight', ' ');
  await settle(board);
  expect(readRecords(board).find((r) => r['key'] === 1)!['rank']).toBe(9);
});
