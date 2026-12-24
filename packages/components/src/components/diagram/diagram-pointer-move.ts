import { erPortPoint,refreshErTableNode } from '@warlockcode/warui-core/diagram/er';
import { calculateDiagramEdgePan } from '@warlockcode/warui-core/diagram/viewport';
import type { DiagramHost } from './diagram-host.js';
import { WarDiagram } from './war-diagram.js';
import { snap } from './diagram-connect-effects.js';
import { cancelLongPress } from './diagram-long-press.js';
import { portAt, relationshipError } from './diagram-table-editor.js';

type PointerHost = DiagramHost;
type ConnectingState = NonNullable<DiagramHost['connecting']>;
type ResizingState = NonNullable<DiagramHost['resizing']>;
type DraggedState = NonNullable<DiagramHost['draggedNode']>;
type PointerState = NonNullable<DiagramHost['pointer']>;

/** Updates the connection preview line while a connector is dragged. */
function updatePreviewConnection(host: PointerHost, event: PointerEvent, connecting: ConnectingState): void {
      const point = host.clientToModel({ x: event.clientX, y: event.clientY });
      const source = host.model.getNode(connecting.nodeId);
      if (point && source) {
        const hit = portAt(host, event);
        host.connectPreview = {
          from: erPortPoint(source, connecting.portId),
          to: hit ? erPortPoint(hit.node, hit.portId) : point,
          valid: !hit || !relationshipError(host, connecting, hit),
        };
      }
}

/** Resizes an ER table node while its handle is dragged. */
function resizeTable(host: PointerHost, event: PointerEvent, resizing: ResizingState): void {
      const node = host.model.getNode(resizing.id);
      if (node) {
        const width =
          resizing.startWidth +
          (event.clientX - resizing.startX) / host.viewport.zoom;
        host.model.updateNode(node.id, refreshErTableNode({ ...node, width }));
        host.requestUpdate();
      }
}

/** Tracks a touch pointer and applies a pinch zoom; true when the move is consumed. */
function trackTouch(host: PointerHost, event: PointerEvent): boolean {
      host.activePointers.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
        pointerType: event.pointerType,
      });
      if (host.pinchStart && host.activePointers.size >= 2) {
        const [first, second] = [...host.activePointers.values()];
        if (!first || !second) return true;
        const rect = (
          event.currentTarget as SVGSVGElement
        ).getBoundingClientRect();
        const distance = Math.max(
          1,
          Math.hypot(second.x - first.x, second.y - first.y),
        );
        const center = {
          x: (first.x + second.x) / 2 - rect.left,
          y: (first.y + second.y) / 2 - rect.top,
        };
        const zoom = Math.min(
          host.maxZoom,
          Math.max(
            host.minZoom,
            host.pinchStart.zoom * (distance / host.pinchStart.distance),
          ),
        );
        host.setViewport({
          ...host.viewport,
          zoom,
          x: center.x - host.pinchStart.anchor.x * zoom,
          y: center.y - host.pinchStart.anchor.y * zoom,
        });
        return true;
      }
  return false;
}

/** Pans the view when a dragged node nears the surface edge. */
function autoPanDrag(host: PointerHost, event: PointerEvent): void {
  const surface = event.currentTarget as SVGSVGElement;
  const rect = surface.getBoundingClientRect();
  const edgePan = calculateDiagramEdgePan(
    { x: event.clientX - rect.left, y: event.clientY - rect.top },
    { width: rect.width, height: rect.height },
    host.autoPanEdgeSize,
    host.autoPanMaxSpeed,
  );
  if (edgePan.x !== 0 || edgePan.y !== 0)
    host.panBy(-edgePan.x, -edgePan.y);
}

const pendingDrags = new WeakSet<DraggedState>();

/** Sends `war-node-drag` once in the next frame, while the drag goes on. */
function scheduleDragEvent(host: PointerHost, dragged: DraggedState): void {
  if (pendingDrags.has(dragged)) return;
  pendingDrags.add(dragged);
  requestAnimationFrame(() => {
    pendingDrags.delete(dragged);
    const { id } = dragged;
    const node = host.model.getNode(id);
    if (!node || host.draggedNode !== dragged) return;
    const others = host.selectedIds.includes(id) ? host.selectedIds.filter((other) => other !== id && host.can(other, 'move')) : [];
    host.emit('node-drag', { id, node, ids: [id, ...others] });
  });
}

/** Moves the dragged node and the rest of a multi-selection. */
function updateDragNode(host: PointerHost, event: PointerEvent, dragged: DraggedState): void {
      // A press that barely moves is a click, not a drag.
      if (
        !dragged.moved &&
        Math.hypot(
          event.clientX - dragged.start.x,
          event.clientY - dragged.start.y,
        ) < 4
      )
        return;
      if (!dragged.moved && host.dragSnapshot)
        host.setSnapshot(host.dragSnapshot);
      dragged.moved = true;
      if (host.autoPanEnabled) autoPanDrag(host, event);
      const point = host.clientToModel({ x: event.clientX, y: event.clientY });
      if (!point) return;
      const node = host.model.getNode(dragged.id);
      if (!node) return;
      const nextX = host.dragAxis === 'y' ? node.x : snap(host, point.x - dragged.offset.x);
      const nextY = host.dragAxis === 'x' ? node.y : snap(host, point.y - dragged.offset.y);
      // The rest of a multi-selection follows the dragged node (A07-F08).
      if (host.selectedIds.includes(node.id))
        for (const other of host.selectedIds)
          if (other !== node.id && host.can(other, 'move')) {
            const o = host.model.getNode(other)!;
            host.model.updateNode(other, { x: o.x + nextX - node.x, y: o.y + nextY - node.y });
          }
      host.model.updateNode(node.id, { x: nextX, y: nextY });
      scheduleDragEvent(host, dragged);
      host.requestUpdate();
      host.pointer = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        pointerType: event.pointerType,
      };
}

/** Pans the surface with the pointer and tracks touch velocity. */
function panPointer(host: PointerHost, event: PointerEvent, pointer: PointerState): void {
    const deltaX = event.clientX - pointer.x;
    const deltaY = event.clientY - pointer.y;
    if (event.pointerType === 'touch') {
      const elapsed = Math.max(1, event.timeStamp - host.lastPointerMoveAt);
      host.touchVelocity = {
        x: (deltaX / elapsed) * 16,
        y: (deltaY / elapsed) * 16,
      };
      host.lastPointerMoveAt = event.timeStamp;
    }
    host.panBy(deltaX, deltaY);
    host.pointer = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      pointerType: event.pointerType,
    };
}

/** Handles onPointerMove for WarDiagram. */
export function handlePointerMove(host: DiagramHost, event: PointerEvent): void {
    if (host.feature<typeof import('./features/transform.js')>('transform')?.pointerMove(host as unknown as WarDiagram, event)) return;
    if (host.longPress && host.pressed === undefined) cancelLongPress(host);
    else if (host.longPress && Math.hypot(event.clientX - (host.pressed?.x ?? event.clientX), event.clientY - (host.pressed?.y ?? event.clientY)) > 4)
      cancelLongPress(host);
    if (host.connecting && host.connecting.pointerId === event.pointerId) {
      updatePreviewConnection(host, event, host.connecting);
      return;
    }
    if (host.resizing && host.resizing.pointerId === event.pointerId) {
      resizeTable(host, event, host.resizing);
      return;
    }
    if (event.pointerType === 'touch' && host.activePointers.has(event.pointerId) && trackTouch(host, event)) return;
    if (!host.pointer || host.pointer.id !== event.pointerId) return;
    if (host.draggedNode && (host.isLocked(host.draggedNode.id) || !host.can(host.draggedNode.id, 'move'))) return;
    if (host.draggedNode) {
      updateDragNode(host, event, host.draggedNode);
      return;
    }
    panPointer(host, event, host.pointer);
  }
