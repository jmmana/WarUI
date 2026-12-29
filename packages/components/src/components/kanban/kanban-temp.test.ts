import { afterEach, expect, it, vi } from 'vitest';
import {
  createAdapter,
  findAll,
  mountBoard,
  press,
  readColumn,
  settle,
} from './__fixtures__/kanban-adapter.js';
import type { WarKanban } from './full.js';

afterEach(() => document.body.replaceChildren());

async function addCard(board: WarKanban, title: string): Promise<void> {
  findAll(board, '[data-column-id="todo"] [data-action="add-card"]')[0]!.click();
  await settle(board);
  const input = findAll(board, '[data-editor]')[0] as HTMLInputElement;
  input.value = title;
  input.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
  );
  await settle(board);
}

function createSave() {
  let answer!: (value: object) => void;
  let fail!: (error: unknown) => void;
  const createItem = vi.fn(
    () =>
      new Promise<never>((resolve, reject) => {
        answer = resolve as (value: object) => void;
        fail = reject;
      }),
  );
  return {
    createItem,
    answer: (value: object) => answer(value),
    fail: () => fail(new Error('no')),
  };
}

it('KANB-A15-F19 moves a card being created and then sends the real id', async () => {
  const save = createSave();
  const adapter = createAdapter({ createItem: save.createItem });
  const onIdReconciled = vi.fn();
  const board = await mountBoard({
    dataAdapter: adapter,
    editable: true,
    reorderable: true,
    onIdReconciled,
  });
  await addCard(board, 'New');
  const tempId = readColumn(board, 'todo').at(-1)!;
  expect(board.isTempId(tempId)).toBe(true);
  await press(board, tempId, ' ', 'ArrowRight', ' ');
  await settle(board);
  expect(adapter.moveItem).not.toHaveBeenCalled();
  save.answer({ id: 's1', title: 'New', columnId: 'todo' });
  await settle(board);
  expect(adapter.moveItem).toHaveBeenCalledWith(
    expect.objectContaining({ id: 's1' }),
    expect.anything(),
  );
  expect(readColumn(board, 'done')).toContain('s1');
  expect(onIdReconciled).toHaveBeenCalledWith({ tempId, id: 's1' });
});

it('KANB-A15-F19 removes a card the server refused and reports it', async () => {
  const save = createSave();
  const onRollback = vi.fn();
  const board = await mountBoard({
    dataAdapter: createAdapter({ createItem: save.createItem }),
    editable: true,
    optimistic: { create: false },
    onRollback,
  });
  await addCard(board, 'New');
  const tempId = readColumn(board, 'todo').at(-1)!;
  expect(findAll(board, `[data-card-id="${tempId}"]`)[0]!.style.opacity).toBe(
    '0.5',
  );
  save.fail();
  await settle(board);
  expect(readColumn(board, 'todo')).toEqual(['a']);
  expect(onRollback).toHaveBeenCalledOnce();
});

it('KANB-A15-F10 counts the retries of a board that fails again', async () => {
  const loadColumns = vi.fn(() => Promise.reject(new Error('down')));
  const board = await mountBoard({
    dataAdapter: createAdapter({ loadColumns }),
  });
  findAll(board, '.war-kanban-state [data-action="retry"]')[0]!.click();
  await settle(board);
  expect(loadColumns).toHaveBeenCalledTimes(2);
  expect(findAll(board, '.war-kanban-state')[0]!.textContent).toContain('1');
});
