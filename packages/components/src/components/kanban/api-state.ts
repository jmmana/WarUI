/** `refresh`, `getState` and `setState`. */
import {
  createApiError,
  emitAfter,
  getEventInit,
  handleApiCall,
  type ApiContext,
} from './api-context.js';
import { handleFocusCard } from './api-view.js';
import { getBoardUi } from './board-state.js';
import { applyBoardData } from './data-binding.js';
import { loadBoard } from './data-load.js';
import { getDataText } from './data-text.js';
import { createChangeEntries } from './interact-changes.js';
import { getColumnElement } from './interact-focus.js';
import { getColumnId } from './interact-move.js';
import { setSelection } from './interact-selection.js';
import { setAnnouncement } from './interact-session.js';
import { computeChanges } from './api-changes.js';
import type {
  KanbanActionResult,
  KanbanRefreshData,
  KanbanRefreshOptions,
  KanbanState,
  KanbanStatePart,
} from './api-types.js';
import type { KanbanCard } from './kanban-types.js';

const STATE_VERSION = 1;
const PARTS: readonly KanbanStatePart[] = [
  'data',
  'view',
  'selection',
  'scroll',
];

/** Returns the ids added, removed and changed between two card lists. */
function computeDiff(
  before: readonly KanbanCard[],
  after: readonly KanbanCard[],
): { added: string[]; removed: string[]; changed: string[] } {
  const old = new Map(before.map((card) => [card.id, card]));
  const added: string[] = [];
  const changed: string[] = [];
  for (const card of after) {
    const previous = old.get(card.id);
    old.delete(card.id);
    if (!previous) added.push(card.id);
    else if (Object.keys(computeChanges(previous, card)).length)
      changed.push(card.id);
  }
  return { added, removed: [...old.keys()], changed };
}

/** Replaces the data of the board and tells its owner. */
function applyData(context: ApiContext, data: KanbanRefreshData): void {
  const { host } = context;
  const cards = data.cards ?? host.viewCards;
  const columns = data.columns ?? host.columns;
  applyBoardData(
    host,
    {
      cards: createChangeEntries(host.viewCards, cards, [
        ...new Set([...host.viewCards, ...cards].map((card) => card.id)),
      ]),
      columns: createChangeEntries(host.columns, columns, [
        ...new Set([...host.columns, ...columns].map((column) => column.id)),
      ]),
    },
    'after',
  );
  host.viewCards = cards;
  host.columns = columns;
}

/** Keeps, or drops, the view the user had, by id. */
async function applyPreserved(
  context: ApiContext,
  kept: NonNullable<KanbanRefreshOptions['preserve']>,
  view: KanbanState,
  focusedColumn: string | undefined,
): Promise<void> {
  const { host } = context;
  const ids = new Set(host.viewCards.map((card) => card.id));
  const isKept = (part: (typeof kept)[number]): boolean => kept.includes(part);
  const selected = host.selectedIds ?? [];
  setSelection(
    host,
    isKept('selection') ? selected.filter((id) => ids.has(id)) : [],
  );
  if (!isKept('lanes')) getBoardUi(host).collapsedLanes.clear();
  host.requestUpdate();
  await host.updateComplete;
  const board = host.renderRoot.querySelector<HTMLElement>('[part="board"]');
  if (board && isKept('scroll') && view.scroll)
    Object.assign(board, {
      scrollLeft: view.scroll.left,
      scrollTop: view.scroll.top,
    });
  const focused = view.focusedCardId;
  if (!focused || !isKept('focus')) return;
  if (ids.has(focused))
    await handleFocusCard(context, focused, { preventScroll: true });
  else getColumnElement(host, focusedColumn ?? '')?.focus();
}

/** Reads the source again and keeps the user's place. */
async function handleReload(
  context: ApiContext,
  options: KanbanRefreshOptions,
): Promise<KanbanActionResult> {
  const { host } = context;
  const asked = context.emitter.emit('beforeRefresh', Object.freeze({}), {
    ...getEventInit(context),
    cancelable: true,
  });
  if (asked.reason) return { status: 'cancelled', reason: asked.reason };
  const view = createState(context, PARTS);
  const before = host.viewCards;
  const focused = before.find((card) => card.id === view.focusedCardId);
  const focusedColumn = focused && getColumnId(host, focused);
  try {
    if (options.source) applyData(context, await options.source());
    else if (host.dataAdapter) {
      await loadBoard(host);
      // The board keeps its error on screen; the handlers hear of it too.
      const failed = Object.values(host.columnErrors ?? {})[0];
      const message = host.errorText ?? failed?.message;
      if (message !== undefined) throw new Error(message);
    }
  } catch (error) {
    emitAfter(context, 'refreshFailed', { error });
    return { status: 'cancelled', reason: 'failed' };
  }
  if (context.isDestroyed) return { status: 'cancelled', reason: 'destroyed' };
  const diff = computeDiff(before, host.viewCards);
  const preserve = options.preserve ?? [
    'scroll',
    'focus',
    'selection',
    'lanes',
  ];
  await applyPreserved(context, preserve, view, focusedColumn);
  emitAfter(context, 'refreshed', { diff });
  const summary = `+${diff.added.length} -${diff.removed.length} ~${diff.changed.length}`;
  if (diff.added.length + diff.removed.length + diff.changed.length)
    setAnnouncement(host, getDataText(host, 'kanbanBoardUpdated', { summary }));
  return { status: 'ok' };
}

/** Coalesces refreshes and holds them until a drag ends. */
export function createRefresh(
  context: ApiContext,
  getDragEnd: () => Promise<void>,
): (options?: KanbanRefreshOptions) => Promise<KanbanActionResult> {
  let running: Promise<KanbanActionResult> | undefined;
  return (options = {}) =>
    (running ??= handleApiCall(context, {}, async () => {
      await getDragEnd();
      return handleReload(context, options);
    }).finally(() => (running = undefined)));
}

/** Returns a copy that survives a JSON round trip. */
function createState(
  context: ApiContext,
  include: readonly KanbanStatePart[],
): KanbanState {
  const { host } = context;
  const root = host.renderRoot as ShadowRoot;
  const board = root.querySelector<HTMLElement>('[part="board"]');
  const active = root.activeElement as HTMLElement | null;
  const state: Record<string, unknown> = { stateVersion: STATE_VERSION };
  if (include.includes('data'))
    Object.assign(state, { columns: host.columns, cards: host.viewCards });
  if (include.includes('view'))
    Object.assign(state, {
      collapsedColumns: host.collapsedColumnIds ?? [],
      collapsedLanes: [...getBoardUi(host).collapsedLanes],
    });
  if (include.includes('selection'))
    Object.assign(state, {
      selection: host.selectedIds ?? [],
      focusedCardId: active?.dataset['cardId'] ?? null,
    });
  if (include.includes('scroll'))
    state['scroll'] = {
      left: board?.scrollLeft ?? 0,
      top: board?.scrollTop ?? 0,
    };
  return JSON.parse(JSON.stringify(state)) as KanbanState;
}

/** Returns a serializable snapshot of the board. */
export function getState(
  context: ApiContext,
  options: { include?: readonly KanbanStatePart[] } = {},
): KanbanState {
  if (context.isDestroyed) throw createApiError('BOARD_DESTROYED');
  return createState(context, options.include ?? PARTS);
}

/** Throws unless every part of a snapshot has the right shape. */
function parseState(input: unknown): KanbanState {
  const fail = (what: string): never => {
    throw createApiError('INVALID_STATE', `invalid state: ${what}`);
  };
  if (!input || typeof input !== 'object') fail('not an object');
  const state = input as Record<string, unknown>;
  const version = state['stateVersion'];
  if (typeof version !== 'number' || version > STATE_VERSION || version < 1)
    fail('stateVersion');
  for (const key of ['columns', 'cards']) {
    const list = state[key] as { id?: unknown; title?: unknown }[] | undefined;
    if (list === undefined) continue;
    if (!Array.isArray(list) || !list.every((i) => typeof i?.id === 'string'))
      fail(key);
    if (new Set(list.map((item) => item.id)).size !== list.length)
      fail(`duplicate ids in ${key}`);
  }
  for (const key of ['collapsedColumns', 'collapsedLanes', 'selection']) {
    const list = state[key];
    if (list === undefined) continue;
    if (!Array.isArray(list) || !list.every((i) => typeof i === 'string'))
      fail(key);
  }
  return state as unknown as KanbanState;
}

/** Restores a snapshot; nothing changes when it is invalid. */
export function setState(
  context: ApiContext,
  input: unknown,
  options: { emitDetail?: boolean } = {},
): Promise<void> {
  return handleApiCall(context, {}, async () => {
    context.releaseRender?.();
    const state = parseState(input);
    const { host } = context;
    const before = host.viewCards;
    applyData(context, {
      cards: state.cards,
      columns: state.columns,
    });
    if (state.collapsedColumns)
      host.collapsedColumnIds = [...state.collapsedColumns];
    const { collapsedLanes } = getBoardUi(host);
    if (state.collapsedLanes) {
      collapsedLanes.clear();
      state.collapsedLanes.forEach((id) => collapsedLanes.add(id));
    }
    const known = new Set(host.viewCards.map((card) => card.id));
    if (state.selection) {
      host.selectedIds = state.selection.filter((id) => known.has(id));
    }
    host.requestUpdate();
    await host.updateComplete;
    const board = host.renderRoot.querySelector<HTMLElement>('[part="board"]');
    if (board && state.scroll)
      Object.assign(board, {
        scrollLeft: state.scroll.left,
        scrollTop: state.scroll.top,
      });
    if (state.focusedCardId && known.has(state.focusedCardId))
      await handleFocusCard(context, state.focusedCardId, {
        preventScroll: true,
      });
    if (options.emitDetail)
      for (const id of computeDiff(before, host.viewCards).changed)
        emitAfter(context, 'cardMoved', { cardIds: [id] });
    emitAfter(context, 'stateRestored', { stateVersion: state.stateVersion });
  });
}
