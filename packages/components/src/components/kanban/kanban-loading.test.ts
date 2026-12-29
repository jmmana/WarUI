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
import { WarKanban } from './full.js';

afterEach(() => document.body.replaceChildren());

it('KANB-A15-F08 shows the asked skeletons, or the template, and says it is busy', async () => {
  const board = await mountBoard({
    columns,
    cards: rows,
    loading: true,
    skeletonColumnCount: 4,
    skeletonCardCount: 2,
  });
  expect(findAll(board, '.war-kanban-skeleton')).toHaveLength(4);
  expect(findAll(board, '.war-kanban-skeleton i')).toHaveLength(8);
  expect(findAll(board, '[part="board"]')[0]!.getAttribute('aria-busy')).toBe(
    'true',
  );
  expect(findAll(board, '[data-card-id]')).toHaveLength(0);
  board.loadingTemplate = () => 'Fetching';
  board.requestUpdate();
  await settle(board);
  expect(findAll(board, '.war-kanban-skeletons')[0]!.textContent).toContain(
    'Fetching',
  );
  board.loading = false;
  await settle(board);
  expect(findAll(board, '[part="board"]')[0]!.getAttribute('aria-busy')).toBe(
    'false',
  );
});

it('KANB-A15-F09 keeps cards out of a loading column and reports it', async () => {
  const onRejected = vi.fn();
  const board = await mountBoard({ columns, cards: rows, reorderable: true });
  board.addEventListener('war-change-rejected', onRejected);
  board.setColumnLoading('done', true);
  await settle(board);
  const busy = findAll(board, '[part="column-loading"]');
  expect(busy).toHaveLength(1);
  expect(busy[0]!.getAttribute('aria-busy')).toBe('true');
  await press(board, 'a', ' ', 'ArrowRight', ' ');
  await settle(board);
  expect(onRejected).toHaveBeenCalled();
  board.setColumnLoading('done', false);
  await settle(board);
  expect(readColumn(board, 'todo')).toEqual(['a']);
  expect(readColumn(board, 'done')).toEqual(['b']);
});

it('KANB-A15-F09 offers to clear a filter that hides a whole column', async () => {
  const board = await mountBoard({
    columns,
    cards: rows,
    searchable: true,
    searchText: 'Alpha',
  });
  const done = findAll(board, '[data-column="done"] .war-kanban-none')[0]!;
  expect(done.textContent).toContain('No matches');
  done
    .querySelector<HTMLButtonElement>('[data-action="clear-filters"]')!
    .click();
  await settle(board);
  expect(readColumn(board, 'done')).toEqual(['b']);
});
