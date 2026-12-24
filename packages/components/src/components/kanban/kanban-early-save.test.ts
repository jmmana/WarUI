import { expect, it, vi } from 'vitest';
import { loadFeature } from '../../base/features.js';
import {
  columns,
  findAll,
  readColumn,
  rows,
  settle,
} from './__fixtures__/kanban-adapter.js';
import { WarKanban } from './war-kanban.js';

const gate = vi.hoisted(() => {
  let open = (): void => undefined;
  const wait = new Promise<void>((resolve) => (open = resolve));
  return { wait, open: () => open() };
});

// The data code arrives only when the test opens the gate.
vi.mock('./features/data.js', async (importOriginal) => {
  await gate.wait;
  return { styles: undefined, ...(await importOriginal<object>()) };
});

it('keeps a move made before the data code arrives', async () => {
  let fail = (): void => undefined;
  let signal: AbortSignal | undefined;
  const moveItem = vi.fn(
    (_: unknown, context: { signal: AbortSignal }) =>
      new Promise<void>((_resolve, reject) => {
        signal = context.signal;
        fail = () => reject(new Error('Locked'));
      }),
  );
  const board = new WarKanban();
  Object.assign(board, {
    columns,
    cards: rows,
    reorderable: true,
    dataAdapter: { moveItem },
  });
  document.body.append(board);
  // `updateComplete` waits for the data code too, so wait by the clock here.
  const wait = () => new Promise((resolve) => setTimeout(resolve, 30));
  await loadFeature(board, 'board');
  await loadFeature(board, 'interact');
  await wait();
  for (const key of [' ', 'ArrowRight', ' ']) {
    findAll(board, '[data-card-id="a"]')[0]!.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
    );
    await wait();
  }
  expect(moveItem).toHaveBeenCalledTimes(1);
  gate.open();
  await new Promise((resolve) => setTimeout(resolve, 50));
  await settle(board);
  expect(signal?.aborted).toBe(false);
  fail();
  await settle(board);
  expect(readColumn(board, 'todo')).toEqual(['a']);
  expect(board.undo()).toBe(false);
});
