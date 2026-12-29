import type { KanbanHost } from './kanban-host.js';
import { getCardLane } from './board-model.js';
import { getBoardUi, type DropTarget } from './board-state.js';
import { focusCard } from './interact-focus.js';
import { applyCardMove, getColumnId } from './interact-move.js';
import { getSession } from './interact-session.js';

/** Where a lifted card stood before the move. */
export interface LiftOrigin {
  readonly id: string;
  readonly target: DropTarget;
}

/** Notes where the lifted cards stand, to put them back on cancel. */
export function getLiftOrigins(
  host: KanbanHost,
  ids: readonly string[],
): LiftOrigin[] {
  return host.viewCards.flatMap((card, at) => {
    if (!ids.includes(card.id)) return [];
    const columnId = getColumnId(host, card);
    const laneId = host.swimlaneField ? getCardLane(host, card) : undefined;
    const next = host.viewCards
      .slice(at + 1)
      .find(
        (item) =>
          !ids.includes(item.id) &&
          getColumnId(host, item) === columnId &&
          (laneId === undefined || getCardLane(host, item) === laneId),
      );
    const target = { columnId, laneId, beforeId: next?.id ?? null };
    return [{ id: card.id, target }];
  });
}

/** With `commitMode: 'live'`, applies each step of a keyboard move at once. */
export async function applyLiveStep(host: KanbanHost): Promise<void> {
  const ui = getBoardUi(host);
  const session = getSession(host);
  if (host.keyboard?.commitMode !== 'live' || !session.lifted) return;
  if (!ui.target || ui.target.isBlocked) return;
  const id = ui.dragIds[0]!;
  // Redrawing a moved card takes its focus, which must not cancel the move.
  session.isCommitting = true;
  if (applyCardMove(host, ui.dragIds, ui.target)) {
    host.requestUpdate();
    await host.updateComplete;
    await focusCard(host, id);
  }
  session.isCommitting = false;
}

/** Puts back the cards a live move had already placed. */
export function restoreLiftOrigins(host: KanbanHost): void {
  if (host.keyboard?.commitMode !== 'live') return;
  for (const { id, target } of getSession(host).origins)
    applyCardMove(host, [id], target);
}
