/** Opening and closing swimlanes, for the lane buttons and the API. */
import {
  createApiError,
  emitAfter,
  getEventInit,
  handleOperation,
  type ApiContext,
} from './api-context.js';
import { createBoardModel, getCardLane } from './board-model.js';
import { getBoardUi } from './board-state.js';
import type { KanbanActionResult, KanbanBatchResult } from './api-types.js';
import { handleBatch } from './api-batch.js';

/** Returns the ids of the lanes of the board. */
export function getLaneIds(context: ApiContext): string[] {
  return (createBoardModel(context.host).lanes ?? []).map((lane) => lane.id);
}

/** Closes or opens a lane; focus inside a closing lane goes to its header. */
function applyLane(
  context: ApiContext,
  laneId: string,
  isCollapsed: boolean,
): void {
  const { host } = context;
  const { collapsedLanes } = getBoardUi(host);
  const root = host.renderRoot as ShadowRoot;
  const active = root.activeElement as HTMLElement | null;
  const cardId = active?.dataset['cardId'];
  const card = host.viewCards.find((item) => item.id === cardId);
  const hadFocus = card && getCardLane(host, card) === laneId;
  if (isCollapsed) collapsedLanes.add(laneId);
  else collapsedLanes.delete(laneId);
  host.requestUpdate();
  if (isCollapsed && hadFocus)
    void host.updateComplete.then(() =>
      Array.from(
        root.querySelectorAll<HTMLElement>('[data-action="toggle-lane"]'),
      )
        .find((button) => button.dataset['laneId'] === laneId)
        ?.focus(),
    );
}

/** Asks `beforeLaneChange`, waits for a lazy loader, then changes the lane. */
export async function handleLane(
  context: ApiContext,
  laneId: string,
  isCollapsed?: boolean,
): Promise<KanbanActionResult> {
  const { collapsedLanes } = getBoardUi(context.host);
  const next = isCollapsed ?? !collapsedLanes.has(laneId);
  if (!getLaneIds(context).includes(laneId)) return { status: 'not-found' };
  if (collapsedLanes.has(laneId) === next) return { status: 'noop' };
  if (context.waiting.has(`lane:${laneId}`))
    return { status: 'cancelled', reason: 'pending' };
  const detail = Object.freeze({
    laneId,
    changeKind: next ? 'collapse' : 'expand',
  });
  const init = getEventInit(context);
  const asked = context.emitter.emit('beforeLaneChange', detail, {
    ...init,
    cancelable: true,
  });
  if (asked.reason) return { status: 'cancelled', reason: asked.reason };
  if (asked.waits.length) {
    context.waiting.add(`lane:${laneId}`);
    const isGranted = await Promise.all(asked.waits).then(
      (results) => results.every((result) => result !== false),
      () => false,
    );
    context.waiting.delete(`lane:${laneId}`);
    if (!isGranted) return { status: 'cancelled', reason: 'denied' };
  }
  applyLane(context, laneId, next);
  if (!context.call.silent) {
    emitAfter(context, 'laneChanged', { ...detail }, init);
    const alias = next ? 'laneCollapsed' : 'laneExpanded';
    emitAfter(context, alias, { laneId }, init);
  }
  return { status: 'ok' };
}

/** Runs one lane call of the API; an unknown lane is invalid input. */
export function handleLaneCall(
  context: ApiContext,
  laneId: string,
  isCollapsed?: boolean,
): Promise<KanbanActionResult> {
  return handleOperation(context, {}, async () => {
    if (!getLaneIds(context).includes(laneId))
      throw createApiError('INVALID_INPUT', `no lane "${laneId}"`);
    return { ...(await handleLane(context, laneId, isCollapsed)), laneId };
  });
}

/** Opens or closes every lane as one batch; the result lists each lane. */
export function handleAllLanes(
  context: ApiContext,
  isCollapsed: boolean,
): Promise<KanbanBatchResult> {
  return handleBatch(context, () =>
    getLaneIds(context).map((id) => handleLaneCall(context, id, isCollapsed)),
  );
}
