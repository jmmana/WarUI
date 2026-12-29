import { apiHooks } from './api-hooks.js';
import type { KanbanHost } from './kanban-host.js';
import { getBoardUi } from './board-state.js';
import { getColumnPin } from './column-actions.js';
import {
  getCardElement,
  getColumnElement,
  focusCard,
} from './interact-focus.js';
import { createGhost, type Ghost } from './interact-ghost.js';
import { getColumnIndex, getDropTarget } from './interact-hit.js';
import { applyCardMove, applyColumnMove } from './interact-move.js';
import { createAutoScroll } from './interact-scroll.js';
import {
  emitDragEnd,
  emitDragStart,
  setDropTarget,
} from './interact-target.js';
import { getActionIds } from './interact-selection.js';

/** A pointer that went down on a card or a column header, dragging once it moved enough. */
export interface Press {
  readonly kind: 'card' | 'column';
  readonly id: string;
  x: number;
  y: number;
}

/** A drag in progress. */
export interface Drag {
  move(x: number, y: number): void;
  end(drop: boolean): void;
}

/** Marks the edge of the column where a dragged column would be inserted. */
function setColumnDropMark(
  host: KanbanHost,
  columnId: string,
  index: number | undefined,
): void {
  const others: HTMLElement[] = [];
  for (const column of host.renderRoot.querySelectorAll<HTMLElement>(
    '.war-kanban-column',
  )) {
    delete column.dataset['dropEdge'];
    if (column.dataset['columnId'] !== columnId) others.push(column);
  }
  if (index === undefined || !others.length) return;
  const at = others[Math.min(index, others.length - 1)]!;
  at.dataset['dropEdge'] = index < others.length ? 'start' : 'end';
}

/** Updates the drop position for the pointer, redrawing only when it changes. */
function updateTarget(
  host: KanbanHost,
  press: Press,
  x: number,
  y: number,
): void {
  if (press.kind === 'column') {
    setColumnDropMark(host, press.id, getColumnIndex(host, press.id, x, y));
    return;
  }
  apiHooks.get(host)?.hover(x, y);
  const ui = getBoardUi(host);
  const target = getDropTarget(host, x, y);
  const place = (value: typeof target): string =>
    JSON.stringify([value?.columnId, value?.laneId, value?.beforeId]);
  if (place(target) === place(ui.target)) return;
  setDropTarget(host, target);
  host.requestUpdate();
}

/** Applies the drop of a finished drag, or forgets it. */
function handleDragEnd(
  host: KanbanHost,
  press: Press,
  x: number,
  y: number,
  drop: boolean,
): void {
  const ui = getBoardUi(host);
  const { dragIds: ids, target } = ui;
  ui.dragIds = [];
  ui.target = undefined;
  host.requestUpdate();
  if (press.kind === 'card') {
    emitDragEnd(host, ids, target, drop && Boolean(target));
    if (drop && target && applyCardMove(host, ids, target))
      void focusCard(host, press.id);
    return;
  }
  const index = getColumnIndex(host, press.id, x, y);
  setColumnDropMark(host, press.id, undefined);
  const column = getColumnElement(host, press.id);
  column?.removeAttribute('data-dragged');
  if (drop && index !== undefined) applyColumnMove(host, press.id, index);
}

/** Creates the ghost and marks what is being dragged. */
function createDragGhost(host: KanbanHost, press: Press): Ghost | undefined {
  const source =
    press.kind === 'card'
      ? getCardElement(host, press.id)
      : getColumnElement(host, press.id)?.querySelector<HTMLElement>('header');
  if (!source) return undefined;
  // Pinning changes the order on screen, so columns do not move while one is pinned.
  if (
    press.kind === 'column' &&
    host.columns.some((column) => getColumnPin(host, column))
  )
    return undefined;
  if (press.kind === 'card')
    getBoardUi(host).dragIds = getActionIds(host, press.id);
  else getColumnElement(host, press.id)!.setAttribute('data-dragged', '');
  const count = press.kind === 'card' ? getBoardUi(host).dragIds.length : 1;
  return createGhost(
    host.renderRoot as ShadowRoot,
    source,
    press.x,
    press.y,
    count,
  );
}

/** Starts dragging what was pressed. */
export function createDrag(host: KanbanHost, press: Press): Drag | undefined {
  const isVetoed =
    press.kind === 'card' &&
    apiHooks.get(host)?.dragStart(getActionIds(host, press.id)) === false;
  if (isVetoed) return undefined;
  const ghost = createDragGhost(host, press);
  if (!ghost) return undefined;
  const point = { x: press.x, y: press.y };
  const update = (): void => updateTarget(host, press, point.x, point.y);
  const stop = createAutoScroll(host, host.renderRoot, () => point, update);
  host.requestUpdate();
  if (press.kind === 'card') emitDragStart(host, getBoardUi(host).dragIds);
  return {
    move(x, y) {
      Object.assign(point, { x, y });
      ghost.move(x, y);
      update();
    },
    end(drop) {
      stop();
      ghost.remove();
      handleDragEnd(host, press, point.x, point.y, drop);
    },
  };
}
