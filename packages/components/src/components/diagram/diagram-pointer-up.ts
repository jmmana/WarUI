import type { DiagramHost } from './diagram-host.js';
import type { WarDiagram } from './war-diagram.js';
import { handleActivateConnector, getPageBounds } from './diagram-connector-interaction.js';
import { userMaySelect } from './diagram-connector-selection.js';
import { cancelLongPress } from './diagram-long-press.js';
import { setNode } from './diagram-node-render.js';
import { portAt } from './diagram-table-editor.js';

/** Completes a connector drag by connecting or reconnecting the ports. */
function handleFinishConnecting(host: DiagramHost, event: PointerEvent): void {
  const from = host.connecting!;
  host.connecting = undefined;
  host.connectPreview = undefined;
  if (event.type !== 'pointerup') return;
  const hit = portAt(host, event);
  if (hit && from.reconnect) host.handleReconnect(from, hit);
  else if (hit) host.connectPorts(from, hit);
}

/** Ends a pinch gesture and hands the pointer to the remaining touch. */
function endPinch(host: DiagramHost): void {
  host.pinchStart = undefined;
  const remaining = [...host.activePointers.entries()][0];
  host.pointer = remaining
    ? {
        id: remaining[0],
        x: remaining[1].x,
        y: remaining[1].y,
        pointerType: 'touch',
      }
    : undefined;
}

/** Selects or clears the selection after a press without movement. */
function handleFinishPress(host: DiagramHost, event: PointerEvent): void {
  const pressed = host.pressed;
  host.pressed = undefined;
  if (
    pressed &&
    event.type === 'pointerup' &&
    Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) < 4
  ) {
    // A press without movement on a connector selects it; on the empty
    // surface it clears the selection.
    host.pointerSelectedAt = event.timeStamp;
    if (pressed.connectorId)
      handleActivateConnector(host, pressed.connectorId, event.shiftKey);
    else if (host.clearOnBackgroundClick && userMaySelect(host))
      host.clearSelection('user');
  }
}

/** Selects the dragged node or settles and reports its move. */
function handleFinishNodeDrag(host: DiagramHost, event: PointerEvent): void {
  if (host.draggedNode && !host.draggedNode.moved) {
    // The surface captures the pointer, so browsers send the click to the
    // surface and not to the node: select here instead.
    if (event.type === 'pointerup') {
      host.pointerSelectedAt = event.timeStamp;
      setNode(host, host.draggedNode.id, event);
    }
  } else if (host.draggedNode) {
    const node = host.model.getNode(host.draggedNode.id);
    if (node && host.canvasMode === 'bounded' && host.clampNodesToCanvas) {
      const bounds = getPageBounds(host);
      host.model.updateNode(node.id, {
        x: Math.max(
          bounds.x,
          Math.min(bounds.x + bounds.width - node.width, node.x),
        ),
        y: Math.max(
          bounds.y,
          Math.min(bounds.y + bounds.height - node.height, node.y),
        ),
      });
    }
    if (node)
      host.emit('node-move', {
        id: node.id,
        node: host.model.getNode(node.id),
      });
  }
}

/** Handles onPointerUp for WarDiagram. */
export function handlePointerUp(host: DiagramHost, event: PointerEvent): void {
    if (host.feature<typeof import('./features/transform.js')>('transform')?.pointerUp(host as unknown as WarDiagram, event)) return;
    cancelLongPress(host);
    if (host.resizing?.pointerId === event.pointerId) {
      host.emit('node-resize', {
        id: host.resizing.id,
        node: host.model.getNode(host.resizing.id),
      });
      host.resizing = undefined;
      return;
    }
    if (host.connecting?.pointerId === event.pointerId) {
      handleFinishConnecting(host, event);
      return;
    }
    if (event.pointerType === 'touch')
      host.activePointers.delete(event.pointerId);
    if (host.pinchStart) {
      endPinch(host);
      return;
    }
    handleFinishPress(host, event);
    if (host.pointer?.id !== event.pointerId) return;
    handleFinishNodeDrag(host, event);
    host.draggedNode = undefined;
    host.pointer = undefined;
    if (event.pointerType === 'touch') startTouchInertia(host);
  }

/** Executes startTouchInertia for WarDiagram. */
export function startTouchInertia(host: DiagramHost): void {
  const reducedMotion =
    host.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches ?? false;
  const view = host.ownerDocument.defaultView;
  if (!host.touchInertia || reducedMotion || !view?.requestAnimationFrame)
    return;
  let x = host.touchVelocity.x;
  let y = host.touchVelocity.y;
  const step = () => {
    if (Math.hypot(x, y) < 0.5) {
      host.inertiaFrame = undefined;
      return;
    }
    host.panBy(x, y);
    const friction = Math.max(0, Math.min(0.95, host.touchInertiaFriction));
    x *= 1 - friction;
    y *= 1 - friction;
    host.inertiaFrame = view.requestAnimationFrame(step);
  };
  host.inertiaFrame = view.requestAnimationFrame(step);
}

/** Zooms or pans with the wheel, as `wheelAction` says. */
export function handleWheel(host: DiagramHost, event: WheelEvent): void {
  if (host.wheelAction === 'none') return;
  event.preventDefault();
  if (host.wheelAction === 'pan') return host.panBy(-event.deltaX, -event.deltaY);
  const bounds = (
    event.currentTarget as SVGSVGElement
  ).getBoundingClientRect();
  host.zoomAt(
    host.viewport.zoom * Math.exp(-event.deltaY * host.wheelZoomSensitivity),
    event.clientX - bounds.left,
    event.clientY - bounds.top,
  );
}

export { handleWheel as onWheel };
