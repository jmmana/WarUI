/** Builds the programmatic API of a board: its lifecycle and its methods. */
import { apiHooks } from './api-hooks.js';
import {
  createApiError,
  createContext,
  getEventInit,
  type ApiContext,
} from './api-context.js';
import { createChangeBridge } from './api-changes.js';
import { createGestureBridge } from './api-gestures.js';
import { handleAdd, handleRemove, handleUpdate } from './api-cards.js';
import { handleMove } from './api-card-move.js';
import {
  createToggleBridge,
  handleColumnAdd,
  handleColumnCollapse,
  handleColumnMove,
  handleColumnRemove,
  handleColumnRename,
} from './api-columns.js';
import { handleAllLanes, handleLaneCall } from './api-lanes.js';
import { handleBatch, openBatch } from './api-batch.js';
import {
  handleFocusCard,
  handleScrollCard,
  handleSelectCards,
} from './api-view.js';
import { createRefresh, getState, setState } from './api-state.js';
import { loadFeature } from '../../base/features.js';
import type { KanbanApi, KanbanApiOptions } from './api-types.js';
import type { WarKanban } from './war-kanban.js';

const apis = new WeakMap<WarKanban, KanbanApi>();

/** Remembers whether the user last used a mouse, a finger or keys. */
function createInputWatcher(context: ApiContext): void {
  const listener = (event: Event): void => {
    if (event.type === 'keydown') context.input = 'keyboard';
    else
      context.input =
        (event as PointerEvent).pointerType === 'touch' ? 'touch' : 'pointer';
  };
  for (const type of ['pointerdown', 'keydown']) {
    context.board.addEventListener(type, listener, true);
    context.cleanups.push(() =>
      context.board.removeEventListener(type, listener, true),
    );
  }
}

/** True when the board shows its first data. */
function isDataDrawn({ host }: ApiContext): boolean {
  if (!host.hasUpdated || host.loading) return false;
  if (host.dataAdapter && !host.columns.length && !host.errorText) return false;
  return !host.renderRoot.querySelector('[aria-busy="true"]');
}

/** Releases every listener; later calls reject with `BOARD_DESTROYED`. */
function handleDestroy(context: ApiContext): void {
  if (context.isDestroyed) return;
  context.emitter.emit('boardDestroyed', Object.freeze({}), {
    origin: 'api',
    batchId: null,
  });
  context.isDestroyed = true;
  context.cleanups.splice(0).forEach((cleanup) => cleanup());
  context.rejectReady(createApiError('BOARD_DESTROYED'));
  context.emitter.handleClear();
  apiHooks.delete(context.board);
  apis.delete(context.board);
}

/** Emits `boardRendered` and `boardReady` once each, and follows removal. */
function createLifecycle(context: ApiContext): void {
  const { host, board } = context;
  let isRendered = false;
  const check = (): void => {
    if (context.isDestroyed || context.isReady) return;
    if (!host.hasUpdated) return;
    const init = getEventInit(context);
    if (!isRendered) {
      isRendered = true;
      context.emitter.emit('boardRendered', Object.freeze({}), init);
    }
    if (!isDataDrawn(context)) return;
    context.isReady = true;
    context.emitter.emit('boardReady', Object.freeze({}), init);
    context.resolveReady();
  };
  const controller = {
    hostUpdated: (): void => void host.updateComplete.then(check),
    hostDisconnected: (): void =>
      queueMicrotask(() => {
        if (!board.isConnected) handleDestroy(context);
      }),
  };
  board.addController(controller);
  context.cleanups.push(() => board.removeController(controller));
  void board.updateComplete.then(check);
}

/** Wires the events of the board to the handlers. */
function createBridges(context: ApiContext): {
  getDragEnd: () => Promise<void>;
} {
  createInputWatcher(context);
  const gestures = createGestureBridge(context);
  const changes = createChangeBridge(context);
  createToggleBridge(context);
  apiHooks.set(context.board, {
    ...gestures.handlers,
    ...changes,
    done(name, detail, waits, retry) {
      if (name === 'card-move') gestures.setOutcome(waits ? 'moved' : 'vetoed');
      changes.done(name, detail, waits, retry);
    },
  });
  const blocked = (event: Event): void => {
    const { code } = (event as CustomEvent<{ code: string }>).detail;
    context.call.reason = code === 'WIP_MAX' ? 'wip-limit' : 'not-allowed';
    gestures.setOutcome('vetoed');
  };
  context.board.addEventListener('war-move-blocked', blocked);
  context.cleanups.push(() =>
    context.board.removeEventListener('war-move-blocked', blocked),
  );
  return { getDragEnd: gestures.getDragEnd };
}

/** Returns the methods of the API, bound to one board. */
function createMethods(
  context: ApiContext,
  getDragEnd: () => Promise<void>,
): KanbanApi {
  return {
    ...createEventMethods(context),
    ...createDataMethods(context),
    ...createViewMethods(context, getDragEnd),
    ...createBatchMethods(context),
  };
}

/** Returns the event and lifecycle methods. */
function createEventMethods(context: ApiContext) {
  const { emitter } = context;
  return {
    on: (type, handler, o) => {
      emitter.handleOn(type, handler, o);
      // A handler added late still learns that the board is ready.
      if (type === 'boardReady' && context.isReady)
        queueMicrotask(() => {
          emitter.emit('boardReady', Object.freeze({}), getEventInit(context));
          emitter.handleOff(type, handler);
        });
    },
    once: (type, handler, o) => emitter.handleOn(type, handler, o, true),
    off: (type, handler) => emitter.handleOff(type, handler),
    whenReady: () => context.ready,
    destroy: () => {
      handleDestroy(context);
      context.board.remove();
    },
  } satisfies Partial<KanbanApi>;
}

/** Returns the methods that change cards, columns and lanes. */
function createDataMethods(context: ApiContext) {
  return {
    moveCard: (id, o) => handleMove(context, id, o),
    addCard: (card, o) => handleAdd(context, card, o),
    updateCard: (id, patch, o) => handleUpdate(context, id, patch, o),
    removeCard: (id, o) => handleRemove(context, id, o),
    addColumn: (column, index) => handleColumnAdd(context, column, index),
    renameColumn: (id, title) => handleColumnRename(context, id, title),
    moveColumn: (id, index) => handleColumnMove(context, id, index),
    removeColumn: (id, o) => handleColumnRemove(context, id, o),
    collapseColumn: (id, is) => handleColumnCollapse(context, id, is),
    expandLane: (id) => handleLaneCall(context, id, false),
    collapseLane: (id) => handleLaneCall(context, id, true),
    toggleLane: (id) => handleLaneCall(context, id),
    expandAllLanes: () => handleAllLanes(context, false),
    collapseAllLanes: () => handleAllLanes(context, true),
  } satisfies Partial<KanbanApi>;
}

/** Returns the selection, scroll, focus and snapshot methods. */
function createViewMethods(
  context: ApiContext,
  getDragEnd: () => Promise<void>,
) {
  return {
    selectCards: (ids) => handleSelectCards(context, ids),
    clearSelection: () => void handleSelectCards(context, []),
    scrollToCard: (id, o) => handleScrollCard(context, id, o),
    focusCard: (id, o) => handleFocusCard(context, id, o),
    refresh: createRefresh(context, getDragEnd),
    getState: (o) => getState(context, o),
    setState: (state, o) => setState(context, state, o),
  } satisfies Partial<KanbanApi>;
}

/** Returns the batch methods. */
function createBatchMethods(context: ApiContext) {
  let close: ReturnType<typeof openBatch> | undefined;
  let nesting = 0;
  return {
    batch: (fn, o) => handleBatch(context, fn, o),
    beginBatch: () => {
      nesting += 1;
      if (context.isDestroyed || close) return;
      close = openBatch(context, {});
      requestAnimationFrame(() => {
        const { development } = context.board.constructor as typeof WarKanban;
        if (close && development)
          console.warn('WarKanban: beginBatch without endBatch');
      });
    },
    endBatch: async () => {
      if (!close || --nesting > 0) return undefined;
      const end = close;
      close = undefined;
      return end();
    },
  } satisfies Partial<KanbanApi>;
}

/** Returns the API of a board, the same one on every call. */
export async function createKanbanApi(
  board: WarKanban,
  options: KanbanApiOptions = {},
): Promise<KanbanApi> {
  await loadFeature(board, 'board');
  // Keys, drag, focus and messages of the board come with the interact part.
  await loadFeature(board, 'interact');
  let api = apis.get(board);
  if (!api) {
    const context = createContext(board, options);
    const { getDragEnd } = createBridges(context);
    api = createMethods(context, getDragEnd);
    apis.set(board, api);
    createLifecycle(context);
  }
  for (const [type, handler] of Object.entries(options.on ?? {}))
    api.on(type, handler);
  return api;
}
