import { html } from 'lit';
import { afterEach, expect, it, vi } from 'vitest';
import {
  createAdapter,
  findAll,
  mountBoard,
  readColumn,
  rows,
  settle,
} from './__fixtures__/kanban-adapter.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

/** An adapter whose `done` column fails while `fails` says so. */
function createFailing(state: { fails: boolean }) {
  return createAdapter({
    loadItems: vi.fn(({ columnId }: { columnId: string }) =>
      state.fails && columnId === 'done'
        ? Promise.reject(new Error('Down'))
        : Promise.resolve(rows.filter((c) => c['columnId'] === columnId)),
    ),
  });
}

it('draws errors with errorTemplate and retries from it', async () => {
  const state = { fails: true };
  const adapter = createFailing(state);
  const board = await mountBoard({
    dataAdapter: adapter,
    errorTemplate: ({ error, columnId, retry }) =>
      html`<button class="mine" @click=${retry}>
        ${columnId}: ${error.message}
      </button>`,
  });
  expect(findAll(board, '.mine')[0]?.textContent).toContain('done: Down');
  expect(readColumn(board, 'todo')).toEqual(['a']);
  state.fails = false;
  findAll(board, '.mine')[0]!.click();
  await settle(board);
  expect(readColumn(board, 'done')).toEqual(['b']);
});

it('keeps the default error when errorTemplate throws', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const board = await mountBoard({
    dataAdapter: createFailing({ fails: true }),
    errorTemplate: () => {
      throw new Error('broken');
    },
  });
  expect(findAll(board, '[data-action="retry"]')).toHaveLength(1);
});

it('retries one column or the whole board by method', async () => {
  const state = { fails: true };
  const adapter = createFailing(state);
  const board = await mountBoard({ dataAdapter: adapter });
  state.fails = false;
  board.retryColumn('done');
  await settle(board);
  expect(readColumn(board, 'done')).toEqual(['b']);
  board.retryLoad();
  await settle(board);
  expect(adapter.loadColumns).toHaveBeenCalledTimes(2);
});
