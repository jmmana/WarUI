import { afterEach, expect, it, vi } from 'vitest';
import { findAll, mountBoard, settle } from './__fixtures__/kanban-adapter.js';
import { createKanbanParityAudit, getKanbanParity } from './kanban-parity.js';

afterEach(() => document.body.replaceChildren());

it('runs your commands, lists them and warns about a pointer action without one', async () => {
  const run = vi.fn();
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const board = await mountBoard({
    columns: [{ id: 'todo', title: 'To Do' }],
    cards: [{ id: 'a', title: 'Alpha', columnId: 'todo' }],
  });
  const seen: string[] = [];
  board.addEventListener('war-parity-warning', (event) =>
    seen.push((event as CustomEvent<{ type: string }>).detail.type),
  );
  const type = board.constructor as unknown as { development: boolean };
  type.development = true;
  const stop = createKanbanParityAudit(board);
  board.addEventListener('dblclick', () => undefined);
  await settle(board);
  expect(seen).toEqual(['dblclick']);
  board.keyboard = {
    commands: [
      { id: 'archive', label: 'Archive', keys: 'e', pointer: 'dblclick', run },
    ],
  };
  board.addEventListener('dblclick', () => undefined);
  await settle(board);
  expect(seen).toEqual(['dblclick']);
  expect(getKanbanParity(board).at(-1)).toEqual({
    pointer: 'dblclick',
    keyboard: 'e',
  });
  findAll(board, '[data-card-id="a"]')[0]!.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'e', bubbles: true, composed: true }),
  );
  expect(run).toHaveBeenCalledWith('a');
  stop();
  warn.mockRestore();
  type.development = false;
});
