import { afterEach, describe, expect, it, vi } from 'vitest';
import { getKanbanApi } from './kanban-api.js';
import type { KanbanApi, KanbanApiEvent } from './api-types.js';
import {
  columns,
  mountBoard,
  rows,
  settle,
} from './__fixtures__/kanban-adapter.js';
import type { WarKanban } from './full.js';

afterEach(() => document.body.replaceChildren());

async function setup(options: Partial<WarKanban> = {}) {
  const board = await mountBoard({
    columns: [...columns],
    cards: [...rows],
    ...options,
  });
  const api = await getKanbanApi(board);
  await api.whenReady();
  return { board, api };
}

/** Records the events of the named types. */
function handleLog(api: KanbanApi, ...types: string[]): KanbanApiEvent[] {
  const log: KanbanApiEvent[] = [];
  for (const type of types) api.on(type, (event) => log.push(event));
  return log;
}

describe('kanban programmatic API', () => {
  it('signals ready once, and rejects after destroy', async () => {
    const board = await mountBoard({ columns: [...columns], loading: true });
    const onReady = vi.fn();
    const onGone = vi.fn(() => expect(board.isConnected).toBe(true));
    const api = await getKanbanApi(board, {
      on: { boardReady: onReady, boardDestroyed: onGone },
    });
    const queued = api.addCard({ id: 'x', title: 'X' });
    expect(onReady).not.toHaveBeenCalled();
    board.loading = false;
    expect((await queued).status).toBe('ok');
    await settle(board);
    expect(onReady).toHaveBeenCalledTimes(1);
    api.destroy();
    expect(onGone).toHaveBeenCalledTimes(1);
    await expect(api.removeCard('x')).rejects.toMatchObject({
      code: 'BOARD_DESTROYED',
    });
  });

  it('moves, adds, edits and removes with one envelope', async () => {
    const { board, api } = await setup();
    const log = handleLog(api, 'cardMoved', 'cardAdded', 'cardEdited');
    const move = await api.moveCard('a', { columnId: 'done', index: 9 });
    expect(move).toMatchObject({ status: 'ok', columnId: 'done', index: 1 });
    expect((await api.moveCard('a', { index: 1 })).status).toBe('noop');
    await api.addCard({ id: 'c', title: 'C' }, { position: 'top' });
    await api.updateCard('c', { title: 'D', owner: { name: 'Ann' } });
    await settle(board);
    expect(log.map((e) => e.type)).toEqual([
      'cardMoved',
      'cardAdded',
      'cardEdited',
    ]);
    expect(log.every((e) => e.origin === 'api' && e.batchId === null)).toBe(
      true,
    );
    expect(Object.isFrozen(log[0])).toBe(true);
    expect(log[2]!.detail['changes']).toMatchObject({ title: { to: 'D' } });
    await expect(api.moveCard('zz', {})).rejects.toMatchObject({
      code: 'INVALID_INPUT',
    });
  });

  it('honours a veto, a late veto and a bypass', async () => {
    const { board, api } = await setup();
    const log = handleLog(api, 'cardMoved', 'cardMoveCancelled');
    const veto = (event: KanbanApiEvent) => event.preventDefault('no-skip');
    api.on('beforeCardMove', veto);
    expect(await api.moveCard('a', { columnId: 'done' })).toMatchObject({
      status: 'cancelled',
      reason: 'no-skip',
    });
    api.off('beforeCardMove', veto);
    api.on('beforeCardDelete', (e) => e.waitUntil(Promise.resolve(false)));
    expect((await api.removeCard('a')).reason).toBe('denied');
    api.on('beforeCardMove', veto);
    await api.moveCard('a', { columnId: 'done', bypassHooks: true });
    await settle(board);
    expect(board.cards.find((c) => c.id === 'a')!['columnId']).toBe('done');
    expect(log.map((e) => e.type)).toEqual(['cardMoveCancelled', 'cardMoved']);
  });

  it('rolls an atomic batch back and commits a plain one', async () => {
    const { board, api } = await setup();
    const log = handleLog(api, 'cardMoved', 'batchRolledBack');
    api.on('beforeCardMove', (e) => {
      if (e.detail['toColumnId'] === 'todo') e.preventDefault('friday');
    });
    const swap = () => {
      void api.moveCard('a', { columnId: 'done' });
      void api.moveCard('b', { columnId: 'todo' });
    };
    const result = await api.batch(swap, { atomic: true });
    await settle(board);
    expect(result).toMatchObject({ status: 'rolled-back', cause: 'friday' });
    expect(board.cards.map((c) => c['columnId'])).toEqual(['todo', 'done']);
    expect(log.map((e) => e.type)).toEqual(['batchRolledBack']);
    expect((await api.batch(swap)).status).toBe('ok');
  });

  it('keeps and restores state, and changes columns', async () => {
    const { board, api } = await setup({ selectionMode: 'multiple' });
    api.selectCards(['a']);
    const saved = api.getState();
    await api.moveCard('a', { columnId: 'done' });
    await api.setState(JSON.parse(JSON.stringify(saved)));
    expect(api.getState()).toEqual(saved);
    await expect(api.setState({ stateVersion: 9 })).rejects.toMatchObject({
      code: 'INVALID_STATE',
    });
    expect((await api.removeColumn('done')).reason).toBe('not-empty');
    await api.removeColumn('done', { relocateTo: 'todo' });
    await settle(board);
    expect(board.columns.map((c) => c.id)).toEqual(['todo']);
    expect(board.cards).toHaveLength(2);
  });

  it('refreshes, changes lanes and focuses a card', async () => {
    const { board, api } = await setup({
      swimlaneField: 'team',
      cards: rows.map((card) => ({ ...card, team: 'x' })),
    });
    const log = handleLog(api, 'refreshed', 'laneChanged', 'laneCollapsed');
    expect((await api.collapseLane('x')).status).toBe('ok');
    expect((await api.scrollToCard('a')).status).toBe('hidden');
    expect((await api.scrollToCard('zz')).status).toBe('not-found');
    expect(await api.focusCard('a')).toBe(true);
    await api.refresh({
      source: () => ({ cards: [{ ...rows[0]!, team: 'x', title: 'New' }] }),
    });
    await settle(board);
    expect(log.at(-1)!.detail['diff']).toEqual({
      added: [],
      removed: ['b'],
      changed: ['a'],
    });
    expect(log.map((e) => e.type)).toContain('laneCollapsed');
  });

  it('orders handlers, isolates errors and queues reentrant calls', async () => {
    const { board, api } = await setup();
    const seen: string[] = [];
    api.on('boardError', () => seen.push('error'));
    api.on('cardMoved', () => seen.push('normal'));
    api.on('cardMoved', () => void seen.push('high'), { priority: 'high' });
    api.once('cardMoved', () => {
      void api.updateCard('a', { title: 'Mine' }).then(() => seen.push('set'));
      throw new Error('boom');
    });
    await api.moveCard('a', { columnId: 'done' });
    await settle(board);
    expect(seen).toEqual(['high', 'normal', 'error', 'set']);
  });
});
