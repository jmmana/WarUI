/** Selection, drag, lane and focus events. */
import type { KanbanApiHook } from './api-hooks.js';
import { emitAfter, getEventInit, type ApiContext } from './api-context.js';
import { getBoardUi } from './board-state.js';
import { getColumnId } from './interact-move.js';
import { handleLane } from './api-lanes.js';
import { createHoverOpen } from './api-hover.js';
import type { KanbanDrop } from './kanban-types.js';

type Handlers = Omit<KanbanApiHook, 'done' | 'getReason' | 'getBlankReason'>;

/** Asks before the selection changes and reports what did change. */
function handleSelect(
  context: ApiContext,
  next: readonly string[],
): readonly string[] {
  const current = context.host.selectedIds ?? [];
  const added = next.filter((id) => !current.includes(id));
  const removed = current.filter((id) => !next.includes(id));
  if (!added.length && !removed.length) return current;
  const detail = { added, removed, selected: [...next] };
  const asked = context.emitter.emit('beforeSelectionChange', detail, {
    ...getEventInit(context),
    cancelable: true,
  });
  if (asked.reason) return current;
  // The handler may have narrowed `added`; the rest is still selected.
  const kept = new Set(detail.added);
  const selected = next.filter((id) => current.includes(id) || kept.has(id));
  const hasChange = removed.length || kept.size;
  if (hasChange && !context.call.silent)
    emitAfter(context, 'selectionChanged', {
      added: added.filter((id) => kept.has(id)),
      removed,
      selected,
    });
  return selected;
}

/** The drag in progress, as the events describe it. */
interface DragState {
  ids: readonly string[];
  target: { columnId: string; laneId: string | undefined } | undefined;
  /** Answers of this frame by target: `dragOver` runs once a frame each. */
  readonly answers: Map<string, string | undefined>;
  outcome: 'moved' | 'vetoed' | undefined;
  readonly endWaits: (() => void)[];
}

/** Makes a locked card shake, unless the user asks for less motion. */
function renderShake(context: ApiContext, id: string): void {
  if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
    return;
  const card = Array.from(
    context.host.renderRoot.querySelectorAll<HTMLElement>('[data-card-id]'),
  ).find((item) => item.dataset['cardId'] === id);
  card?.animate?.(
    { translate: ['0', '-4px', '4px', '-4px', '0'] },
    { duration: 250 },
  );
}

/** Asks before a drag starts and says that it did. */
function handleDragStart(
  context: ApiContext,
  drag: DragState,
  ids: readonly string[],
): boolean {
  const detail = Object.freeze({ cardIds: ids });
  const asked = context.emitter.emit('beforeDragStart', detail, {
    ...getEventInit(context),
    cancelable: true,
  });
  if (asked.reason) {
    renderShake(context, ids[0]!);
    return false;
  }
  Object.assign(drag, { ids, target: undefined, outcome: undefined });
  context.emitter.emit('dragStart', detail, getEventInit(context));
  return true;
}

/** Sends `dragOver` for a target; a handler sets `allowDrop` to refuse it. */
function handleDragOver(
  context: ApiContext,
  drag: DragState,
  drop: KanbanDrop,
): string | undefined {
  if (!drag.ids.length) return undefined;
  const { toColumnId: columnId, toLaneId: laneId } = drop;
  const before = drag.target;
  const isSame = before?.columnId === columnId && before.laneId === laneId;
  if (before && !isSame)
    context.emitter.emit(
      'dragLeave',
      Object.freeze({ cardIds: drag.ids, target: before }),
      getEventInit(context),
    );
  drag.target = { columnId, laneId };
  const key = `${columnId}|${laneId ?? ''}`;
  if (drag.answers.has(key)) return drag.answers.get(key);
  if (!drag.answers.size) requestAnimationFrame(() => drag.answers.clear());
  const detail = {
    cardIds: drag.ids,
    target: drag.target,
    index: getBoardUi(context.host).target?.beforeId ?? null,
    dropEffect: 'move',
    allowDrop: true as boolean,
    reason: undefined as string | undefined,
  };
  context.emitter.emit('dragOver', detail, getEventInit(context));
  const answer = detail.allowDrop
    ? undefined
    : (detail.reason ?? 'Not allowed here');
  drag.answers.set(key, answer);
  return answer;
}

/** Says how a drag or keyboard move ended, once the move has been applied. */
function handleDragEnd(
  context: ApiContext,
  drag: DragState,
  ids: readonly string[],
  isDropped: boolean,
): void {
  if (!drag.ids.length) return;
  const { target } = drag;
  const init = getEventInit(context);
  drag.ids = [];
  queueMicrotask(() => {
    const first = context.host.viewCards.find((card) => card.id === ids[0]);
    const isThere =
      first && target && getColumnId(context.host, first) === target.columnId;
    const result = !isDropped
      ? 'cancelled'
      : (drag.outcome ?? (isThere ? 'no-op' : 'vetoed'));
    emitAfter(
      context,
      'dragEnd',
      { cardIds: ids, target, dropped: result === 'moved', result },
      init,
    );
    drag.endWaits.splice(0).forEach((resolve) => resolve());
  });
}

/** Returns the selection, drag and lane hooks of a board. */
export function createGestureBridge(context: ApiContext): {
  handlers: Handlers;
  setOutcome: (outcome: 'moved' | 'vetoed') => void;
  /** Resolves when no drag is in progress. */
  getDragEnd: () => Promise<void>;
} {
  const drag: DragState = {
    ids: [],
    target: undefined,
    answers: new Map(),
    outcome: undefined,
    endWaits: [],
  };
  const hover = createHoverOpen(context);
  const focus = (event: Event): void => {
    const { detail } = event as CustomEvent<Record<string, string | undefined>>;
    const { cardId, previousCardId } = detail;
    emitAfter(context, 'focusChanged', {
      currentId: cardId,
      previousId: previousCardId,
    });
  };
  context.board.addEventListener('war-focus-change', focus);
  context.cleanups.push(() =>
    context.board.removeEventListener('war-focus-change', focus),
  );
  return {
    handlers: {
      select: (next) => handleSelect(context, next),
      dragStart: (ids) => handleDragStart(context, drag, ids),
      drop: (drop) => handleDragOver(context, drag, drop),
      dragEnd: (ids, isDropped) => {
        hover.stop();
        handleDragEnd(context, drag, ids, isDropped);
      },
      hover: hover.hover,
      lane: (laneId) => {
        void handleLane(context, laneId);
        return true;
      },
    },
    setOutcome: (outcome) => void (drag.outcome = outcome),
    getDragEnd: () =>
      drag.ids.length
        ? new Promise((resolve) => drag.endWaits.push(resolve))
        : Promise.resolve(),
  };
}
