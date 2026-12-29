import { apiHooks } from './api-hooks.js';
import { isCardLocked } from './interact-lock.js';
import type { KanbanHost } from './kanban-host.js';
import type { KanbanCard } from './kanban-types.js';
import {
  createBoardModel,
  getCardLane,
  getCellKey,
  type BoardModel,
} from './board-model.js';
import { getBoardUi, type DropTarget } from './board-state.js';
import { getBoardText } from './kanban-text.js';
import { getCardOffset } from './board-window.js';
import { getCardElement, focusCard } from './interact-focus.js';
import { getColumnId, applyCardMove } from './interact-move.js';
import { getActionIds } from './interact-selection.js';
import { setAnnouncement, getSession } from './interact-session.js';
import {
  getMoveBlock,
  handleAllBlocked,
  isMoveBlocked,
} from './interact-block.js';
import {
  emitDragEnd,
  emitDragStart,
  setDropTarget,
} from './interact-target.js';
import { handleMoveViewEnd, renderMoveView } from './interact-move-view.js';
import {
  applyLiveStep,
  getLiftOrigins,
  applyLiftOrigins,
} from './interact-live.js';

/** Returns the cards that stay in a cell while others are being moved. */
function getRemaining(
  host: KanbanHost,
  model: BoardModel,
  column: number,
  lane: number,
): KanbanCard[] {
  const key = getCellKey(
    model.columns[column]!.id,
    model.lanes?.[lane]?.id ?? '',
  );
  const { dragIds } = getBoardUi(host);
  return (model.cells.get(key) ?? []).filter(
    (card) => !dragIds.includes(card.id),
  );
}

/** Says where the lifted cards are, and first why a column refuses them. */
function setMoveMessage(
  host: KanbanHost,
  isFirst: boolean,
  skipped: string | undefined,
  place: { column: string; position: number; total: number },
): void {
  const ui = getBoardUi(host);
  const card = host.viewCards.find((item) => item.id === ui.dragIds[0]);
  const note =
    skipped ??
    (ui.target?.isBlocked
      ? getMoveBlock(host, ui.dragIds, ui.target)?.message
      : undefined);
  const said = getBoardText(host)(isFirst ? 'kanbanLifted' : 'kanbanOver', {
    title: card?.title ?? '',
    ...place,
  });
  setAnnouncement(host, note ? `${note} ${said}` : said);
}

/** Draws the drop marker of the current position and says where it is. */
async function renderPosition(
  host: KanbanHost,
  model: BoardModel,
  isFirst: boolean,
  skipped?: string,
): Promise<void> {
  const ui = getBoardUi(host);
  const { position } = getSession(host);
  const column = model.columns[position.column]!;
  const cards = getRemaining(host, model, position.column, position.lane);
  const laneId = model.lanes?.[position.lane]?.id;
  const target = {
    columnId: column.id,
    laneId,
    beforeId: cards[position.at]?.id ?? null,
  };
  if (isFirst) ui.target = target;
  else setDropTarget(host, target);
  setMoveMessage(host, isFirst, skipped, {
    column: column.title,
    position: position.at + 1,
    total: cards.length + 1,
  });
  const key = getCellKey(column.id, laneId ?? '');
  const cell = Array.from(
    host.renderRoot.querySelectorAll<HTMLElement>('[data-cell]'),
  ).find((item) => item.dataset['cell'] === key);
  if (cell?.hasAttribute('data-virtual')) {
    cell.scrollTop = Math.max(
      0,
      getCardOffset(ui, cards, position.at) - cell.clientHeight / 2,
    );
    ui.scroll.set(key, cell.scrollTop);
  }
  host.requestUpdate();
  await host.updateComplete;
  if (!getCardElement(host, ui.dragIds[0] ?? ''))
    host.renderRoot
      .querySelector<HTMLElement>('[part="board"]')
      ?.focus({ preventScroll: true });
  if (getSession(host).lifted) renderMoveView(host, isFirst);
}

/** Picks up a card (with the selection it belongs to) to move it with the arrows. */
export function handleLift(host: KanbanHost, cardId: string): void {
  const card = host.viewCards.find((item) => item.id === cardId);
  const ui = getBoardUi(host);
  if (!card || host.readOnly || isCardLocked(host, cardId)) return;
  if (host.keyboard?.keyboardMove === false) return;
  const model = createBoardModel(host);
  const column = model.columns.findIndex(
    (item) => item.id === getColumnId(host, card),
  );
  const lane = Math.max(
    0,
    model.lanes?.findIndex((item) => item.id === getCardLane(host, card)) ?? 0,
  );
  if (column < 0) return;
  const cell =
    model.cells.get(
      getCellKey(model.columns[column]!.id, model.lanes?.[lane]?.id ?? ''),
    ) ?? [];
  ui.dragIds = getActionIds(host, cardId);
  if (apiHooks.get(host)?.dragStart(ui.dragIds) === false) {
    ui.dragIds = [];
    return;
  }
  getSession(host).position = {
    column,
    lane,
    at: cell
      .slice(0, cell.indexOf(card))
      .filter((item) => !ui.dragIds.includes(item.id)).length,
  };
  getSession(host).lifted = true;
  getSession(host).origins = getLiftOrigins(host, ui.dragIds);
  emitDragStart(host, ui.dragIds);
  void renderPosition(host, model, true).then(() => handleAllBlocked(host));
}

/** Ends a keyboard move, dropping the cards or leaving them where they were. */
export function handleLiftEnd(
  host: KanbanHost,
  drop: boolean,
  isRefocused = true,
): void {
  const ui = getBoardUi(host);
  const session = getSession(host);
  if (!session.lifted) return;
  // A refused target keeps the cards lifted, to be moved elsewhere.
  if (drop && ui.target && isMoveBlocked(host, ui.dragIds, ui.target)) return;
  const ids = ui.dragIds;
  const target: DropTarget | undefined = ui.target;
  session.lifted = false;
  ui.dragIds = [];
  ui.target = undefined;
  handleMoveViewEnd(host);
  emitDragEnd(host, ids, target, drop);
  if (!drop) applyLiftOrigins(host);
  if (!drop) setAnnouncement(host, getBoardText(host)('kanbanCancelled'));
  else if (target) applyCardMove(host, ids, target);
  if (!isRefocused) host.requestUpdate();
  else if (ids[0]) void focusCard(host, ids[0]);
}

/** Returns the column a step leads to, passing those that refuse with `skip`. */
function getStepColumn(
  host: KanbanHost,
  model: BoardModel,
  step: number,
): { column: number; skipped?: string } {
  const { position } = getSession(host);
  const last = model.columns.length - 1;
  let column = Math.max(0, Math.min(last, position.column + step));
  if (!step || host.keyboard?.blockedTargetBehavior !== 'skip')
    return { column };
  let skipped: string | undefined;
  for (;;) {
    const block = getMoveBlock(host, getBoardUi(host).dragIds, {
      columnId: model.columns[column]!.id,
      laneId: model.lanes?.[position.lane]?.id,
      beforeId: null,
    });
    if (!block) return { column, skipped };
    skipped ??= block.message;
    if (column + step < 0 || column + step > last)
      return { column: position.column, skipped };
    column += step;
  }
}

/** Moves the drop position one step; up and down cross lanes at the ends of a cell. */
export function handleLiftStep(
  host: KanbanHost,
  columns: number,
  rows: number,
): void {
  const model = createBoardModel(host);
  const session = getSession(host);
  const { position } = session;
  const { column, skipped } = getStepColumn(host, model, columns);
  let { lane, at } = position;
  at += rows;
  const count = getRemaining(host, model, column, lane).length;
  if (at < 0 && lane > 0) {
    lane -= 1;
    at = getRemaining(host, model, column, lane).length;
  } else if (rows > 0 && at > count && lane < (model.lanes?.length ?? 1) - 1) {
    lane += 1;
    at = 0;
  }
  at = Math.max(
    0,
    Math.min(getRemaining(host, model, column, lane).length, at),
  );
  session.position = { column, lane, at };
  void renderPosition(host, model, false, skipped).then(() =>
    applyLiveStep(host),
  );
}
