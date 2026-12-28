/** Dragging a bend point, a middle or an end of the selected connection. */
import type { WorkflowPoint } from '@warlockcode/warui-core/workflow-designer/types';
import {
  applyReconnection,
  applyWaypoints,
  canReconnect,
  getGrid,
  type ConnectionEnd,
} from './edge-commands.js';
import { getEditedConnection, getRouteEnds } from './edge-handles.js';
import type { EditingController } from './editing-controller.js';
import { handleGestureEnd, setGesture } from './gesture.js';
import { getProjection } from './projection.js';
import { computeOnGrid, computeSimplified } from './route.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

/** The step whose card is under the pointer. */
function getStepAt(host: WarWorkflowDesigner, x: number, y: number) {
  return host
    .shadowRoot!.elementsFromPoint(x, y)
    .map((element) => element.closest<HTMLElement>('.card:not(.missing)'))
    .find(Boolean)?.dataset.place;
}

/** Follows the pointer until it lifts; `move` and `drop` get its events. */
function handlePointer(
  host: WarWorkflowDesigner,
  start: PointerEvent,
  kind: 'waypoint' | 'reconnect',
  id: string,
  move: (event: PointerEvent) => void,
  drop: (event: PointerEvent) => void,
  clear: () => void,
): void {
  const view = host.ownerDocument.defaultView!;
  let isMoving = false;
  const follow = (event: PointerEvent) => {
    if (event.pointerId !== start.pointerId) return;
    const x = event.clientX - start.clientX;
    const y = event.clientY - start.clientY;
    const threshold = host.options.dragThreshold ?? 4;
    if (!isMoving && Math.hypot(x, y) <= threshold) return;
    if (!isMoving) setGesture(host, { kind, ids: [id], close });
    isMoving = true;
    move(event);
  };
  const close = () => {
    view.removeEventListener('pointermove', follow);
    view.removeEventListener('pointerup', release);
    view.removeEventListener('pointercancel', abandon);
    view.removeEventListener('blur', abandon);
    clear();
  };
  const abandon = () => {
    handleGestureEnd(host);
    close();
  };
  const release = (event: PointerEvent) => {
    if (event.pointerId !== start.pointerId) return;
    const hasMoved = isMoving;
    abandon();
    if (hasMoved && !host.isLocked) drop(event);
  };
  view.addEventListener('pointermove', follow);
  view.addEventListener('pointerup', release);
  view.addEventListener('pointercancel', abandon);
  view.addEventListener('blur', abandon);
}

/** A line from the fixed end to the pointer, and whether the drop is allowed. */
function handleEndDrag(
  host: WarWorkflowDesigner,
  editing: EditingController,
  start: PointerEvent,
  end: ConnectionEnd,
): void {
  const link = getEditedConnection(host)!;
  const fixed = getRouteEnds(host, link.id)![end === 'from' ? 1 : 0];
  const line = host.ownerDocument.createElement('div');
  line.className = 'reconnect-line';
  line.setAttribute('aria-hidden', 'true');
  const move = (event: PointerEvent) => {
    const view = getProjection(host.renderRoot)!;
    const base = view.main.getBoundingClientRect();
    const [x, y] = [view.getX(fixed.x), view.getY(fixed.y)];
    const dx = event.clientX - base.left - x;
    const dy = event.clientY - base.top - y;
    Object.assign(line.style, {
      left: `${x}px`,
      top: `${y}px`,
      width: `${Math.hypot(dx, dy)}px`,
      rotate: `${Math.atan2(dy, dx)}rad`,
    });
    view.main.append(line);
    const over = getStepAt(host, event.clientX, event.clientY);
    const isOk = over !== undefined && canReconnect(host, link, end, over);
    view.main.dataset.drop = isOk ? 'yes' : 'no';
  };
  const clear = () => {
    line.remove();
    delete host.renderRoot.querySelector<HTMLElement>('.main')?.dataset.drop;
  };
  const drop = (event: PointerEvent) => {
    const over = getStepAt(host, event.clientX, event.clientY);
    if (over === undefined) return;
    if (!applyReconnection(editing, host, link.id, end, over))
      editing.say('workflowNotAllowed');
  };
  handlePointer(host, start, 'reconnect', link.id, move, drop, clear);
}

/** Shows the route with the dragged point, then keeps it. */
function handleBendDrag(
  host: WarWorkflowDesigner,
  editing: EditingController,
  start: PointerEvent,
  part: 'way' | 'mid',
  index: number,
): void {
  const link = getEditedConnection(host)!;
  const ends = getRouteEnds(host, link.id)!;
  let points: WorkflowPoint[] = [];
  const move = (event: PointerEvent) => {
    const view = getProjection(host.renderRoot)!;
    const base = view.main.getBoundingClientRect();
    const at = computeOnGrid(
      {
        x: (event.clientX - base.left - view.getX(0)) / view.zoom,
        y: (event.clientY - base.top - view.getY(0)) / view.zoom,
      },
      getGrid(host),
    );
    points = [...(link.waypoints ?? [])];
    points.splice(index, part === 'way' ? 1 : 0, at);
    host.ui.route = { id: link.id, waypoints: points };
  };
  const drop = () => {
    const kept = host.options.simplifyWaypoints
      ? computeSimplified(ends[0], points, ends[1])
      : points;
    applyWaypoints(editing, host, link.id, kept);
  };
  const clear = () => (host.ui.route = null);
  handlePointer(host, start, 'waypoint', link.id, move, drop, clear);
}

/** Starts a drag on a handle of the selected connection; true when it was one. */
export function handleBendPress(
  host: WarWorkflowDesigner,
  editing: EditingController,
  event: PointerEvent,
): boolean {
  const target = event.composedPath()[0] as HTMLElement;
  const key = target.dataset?.bend;
  if (!key || event.button !== 0 || !getEditedConnection(host)) return false;
  event.preventDefault();
  event.stopPropagation();
  target.focus();
  const [part, rest] = key.split(':') as ['way' | 'mid' | 'end', string];
  if (part === 'end')
    handleEndDrag(host, editing, event, rest as ConnectionEnd);
  else handleBendDrag(host, editing, event, part, Number(rest));
  return true;
}
