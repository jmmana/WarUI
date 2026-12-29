import { afterEach, describe, expect, it, vi } from 'vitest';
import { getKanbanApi } from './kanban-api.js';
import type { KanbanApiHandler, KanbanApiOptions } from './api-types.js';
import {
  columns,
  createAdapter,
  findAll,
  mountBoard,
  press,
  rows,
  settle,
} from './__fixtures__/kanban-adapter.js';
import type { WarKanban } from './full.js';

afterEach(() => document.body.replaceChildren());

async function setup(
  options: Partial<WarKanban>,
  apiOptions?: KanbanApiOptions,
) {
  const board = await mountBoard({
    columns: [...columns],
    cards: [...rows],
    ...options,
  });
  const api = await getKanbanApi(board, apiOptions);
  await api.whenReady();
  return { board, api };
}

const click = async (board: WarKanban, selector: string): Promise<void> => {
  const element = findAll(board, selector)[0]!;
  element.focus();
  element.click();
  await settle(board);
};

/** Types in the open editor and presses Enter. */
async function handleTyping(board: WarKanban, value: string): Promise<void> {
  const input = findAll(board, '[data-editor]')[0] as HTMLInputElement;
  input.value = value;
  input.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
  );
  await settle(board);
}

const getFocused = (board: WarKanban): HTMLInputElement =>
  board.shadowRoot!.activeElement as HTMLInputElement;

describe('kanban API: what a veto leaves on screen', () => {
  it('keeps the editor open with the reason, for add and edit', async () => {
    const { board, api } = await setup({ editable: true });
    for (const type of ['beforeCardAdd', 'beforeCardEdit'])
      api.on(type, (e) => e.preventDefault('not here'));
    await click(board, '[data-action="add-card"]');
    await handleTyping(board, 'New');
    expect(getFocused(board).value).toBe('New');
    const errorId = getFocused(board).getAttribute('aria-describedby')!;
    expect(board.shadowRoot!.getElementById(errorId)!.textContent).toBe(
      'not here',
    );
    await handleTyping(board, '');
    expect(getFocused(board).getAttribute('aria-invalid')).toBe('true');
    getFocused(board).blur();
    await click(board, '[data-action="edit-card"]');
    await handleTyping(board, 'Changed');
    expect(getFocused(board).value).toBe('Alpha');
    expect(getFocused(board).matches('[data-editor]')).toBe(true);
    getFocused(board).blur();
    await settle(board);
    expect(findAll(board, '[data-editor]')).toHaveLength(0);
  });

  it('gives the delete button its focus back after a refusal', async () => {
    const { board, api } = await setup({ editable: true });
    api.on('beforeCardDelete', (e) => e.waitUntil(Promise.resolve(false)));
    await click(board, '[data-action="delete-card"]');
    expect(getFocused(board).dataset['action']).toBe('delete-card');
  });

  it('keeps a column with cards only when asked to', async () => {
    const onCancel = vi.fn<KanbanApiHandler>();
    const { board, api } = await setup(
      { editable: true },
      { keepNonEmptyColumns: true },
    );
    api.on('columnChangeCancelled', onCancel);
    await click(board, '[data-action="delete-column"]');
    expect(board.columns).toHaveLength(2);
    expect(onCancel.mock.calls[0]![0].detail.reason).toBe('not-empty');
    api.on('beforeColumnChange', (e) => {
      e.detail['relocateTo'] = 'done';
    });
    await click(board, '[data-action="delete-column"]');
    expect(board.columns.map((c) => c.id)).toEqual(['done']);
    expect(board.cards).toHaveLength(2);
  });

  it('moves a column with Ctrl+Shift+Arrow', async () => {
    const { board } = await setup({ reorderable: true });
    findAll(board, '.war-kanban-column')[0]!.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowRight',
        ctrlKey: true,
        shiftKey: true,
        bubbles: true,
      }),
    );
    await settle(board);
    expect(board.columns.map((c) => c.id)).toEqual(['done', 'todo']);
    await press(board, 'a', 'ArrowDown');
  });

  it('names what a lane button controls', async () => {
    const { board } = await setup({ swimlaneField: 'team' });
    const button = findAll(board, '[data-action="toggle-lane"]')[0]!;
    const id = button.getAttribute('aria-controls')!;
    expect(board.shadowRoot!.getElementById(id)).not.toBeNull();
  });

  it('says refreshFailed when the adapter cannot load', async () => {
    const loadColumns = vi.fn(() => Promise.resolve(columns));
    const adapter = createAdapter({ loadColumns });
    const { board, api } = await setup({ cards: [], dataAdapter: adapter });
    const onFail = vi.fn();
    api.on('refreshFailed', onFail);
    loadColumns.mockRejectedValue(new Error('down'));
    expect((await api.refresh()).status).toBe('cancelled');
    await settle(board);
    expect(onFail).toHaveBeenCalledTimes(1);
    expect(board.errorText).toBe('down');
  });
});
