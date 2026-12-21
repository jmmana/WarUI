import { erPortPoint } from '@warlockcode/warui-core/diagram/er';
import type { DiagramHost } from './diagram-host.js';
import { resolveDiagramPointerTarget } from './pointer-target.js';
import type { WarDiagram } from './war-diagram.js';
import { openLongPress } from './diagram-long-press.js';
import { selectedEdgeId } from './diagram-options-layout.js';
import { handleDoubleTap } from './diagram-table-editor.js';

/** Captures the pointer on the surface when the DOM supports it. */
function capturePointer(event: PointerEvent): void {
  try {
    (event.currentTarget as SVGSVGElement).setPointerCapture?.(event.pointerId);
  } catch {
    // Pointer capture is not available in every DOM.
  }
}

/** Starts a pinch zoom on the second touch; true when it consumed the event. */
function startPinch(host: DiagramHost, event: PointerEvent): boolean {
        const [first, second] = [...host.activePointers.values()];
        if (!first || !second) return true;
        const dx = second.x - first.x;
        const dy = second.y - first.y;
        const center = {
          x: (first.x + second.x) / 2,
          y: (first.y + second.y) / 2,
        };
        const anchor = host.clientToModel(center);
        if (anchor) {
          host.pinchStart = {
            distance: Math.max(1, Math.hypot(dx, dy)),
            zoom: host.viewport.zoom,
            anchor,
          };
          host.pointer = undefined;
          host.draggedNode = undefined;
          capturePointer(event);
          return true;
        }
  return false;
}

/** Starts dragging a connection from an ER port; true when it consumed the event. */
function startPortConnection(host: DiagramHost, event: PointerEvent, portEl: Element): boolean {
      const nodeId = portEl
        .closest('.diagram-node')
        ?.getAttribute('data-node-id');
      const portId = portEl.getAttribute('data-port-id');
      const node = nodeId ? host.model.getNode(nodeId) : undefined;
      if (node && portId) {
        const from = erPortPoint(node, portId);
        host.connecting = {
          nodeId: node.id,
          portId,
          pointerId: event.pointerId,
        };
        host.connectPreview = { from, to: from, valid: true };
        capturePointer(event);
        return true;
      }
  return false;
}

/** Starts moving one end of the selected relationship; true when it consumed the event. */
function openReconnect(host: DiagramHost, event: PointerEvent, handle: Element): boolean {
      const connector = host.model.connectors.find(
        (c) => c.id === selectedEdgeId(host),
      );
      const end =
        handle.getAttribute('data-end') === 'source' ? 'source' : 'target';
      if (connector) {
        // The fixed end of the relationship stays; the moving end follows the pointer.
        const fixed = end === 'source' ? connector.target : connector.source;
        const fixedNode = host.model.getNode(fixed.nodeId);
        if (fixedNode && fixed.portId) {
          host.connecting = {
            nodeId: fixed.nodeId,
            portId: fixed.portId,
            pointerId: event.pointerId,
            reconnect: { id: connector.id, end },
          };
          const from = erPortPoint(fixedNode, fixed.portId);
          host.connectPreview = { from, to: from, valid: true };
          host.editor = undefined;
          capturePointer(event);
          return true;
        }
      }
  return false;
}

/** Starts resizing an ER table; true when it consumed the event. */
function startResize(host: DiagramHost, event: PointerEvent, resizeEl: Element): boolean {
      const id = resizeEl
        .closest('.diagram-node')
        ?.getAttribute('data-node-id');
      const node = id && !host.isLocked(id) ? host.model.getNode(id) : undefined;
      if (node) {
        host.setSnapshot();
        host.resizing = {
          id: node.id,
          startX: event.clientX,
          startWidth: node.width,
          pointerId: event.pointerId,
        };
        capturePointer(event);
        return true;
      }
  return false;
}

/** Starts dragging a node under the pointer. */
function startNodeDrag(host: DiagramHost, event: PointerEvent, nodeGroup: Element): void {
      if (event.button !== 0) return;
      if (event.pointerType === 'touch' && host.touchOneFingerAction !== 'pan')
        return;
      const id = nodeGroup.getAttribute('data-node-id');
      const node = id ? host.model.getNode(id) : undefined;
      const point = host.clientToModel({ x: event.clientX, y: event.clientY });
      if (!node || !point) return;
      host.dragSnapshot = host.model.getSnapshot();
      host.draggedNode = {
        id: node.id,
        offset: { x: point.x - node.x, y: point.y - node.y },
        start: { x: event.clientX, y: event.clientY },
        moved: false,
      };
      host.pointer = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        pointerType: event.pointerType,
      };
      capturePointer(event);
}

/** Starts panning when the pointer trigger allows it. */
function startPan(host: DiagramHost, event: PointerEvent): void {
    if (event.pointerType === 'touch' && host.touchOneFingerAction !== 'pan')
      return;
    if (!host.panEnabled) return;
    const trigger =
      event.button === 1
        ? 'middle-drag'
        : event.button === 2
          ? 'right-drag'
          : host.spaceHeld
            ? 'space-drag'
            : 'empty-drag';
    if (!host.panTriggers.includes(trigger)) return;
    if (trigger === 'right-drag') event.preventDefault();
    host.pointer = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      pointerType: event.pointerType,
    };
    capturePointer(event);
}

/** Records the press so a click without movement can select a connector. */
function recordPress(host: DiagramHost, event: PointerEvent, nodeGroup: Element | null): void {
    host.pressed =
      !nodeGroup && event.button === 0
        ? {
            connectorId:
              (event.target as Element)
                .closest('.diagram-connector')
                ?.getAttribute('data-connector-id') ?? undefined,
            x: event.clientX,
            y: event.clientY,
          }
        : undefined;
}

/** Cancels a running touch inertia animation. */
function stopInertia(host: DiagramHost): void {
    const view = host.ownerDocument.defaultView;
    if (host.inertiaFrame !== undefined)
      view?.cancelAnimationFrame(host.inertiaFrame);
    host.inertiaFrame = undefined;
    host.touchVelocity = { x: 0, y: 0 };
}

/** Closes an open edge editor when the press lands elsewhere. */
function closeEdgeEditorOnBackground(host: DiagramHost, event: PointerEvent, target: Element): void {
    if (
      event.button === 0 &&
      !target.closest('.er-handle, .diagram-connector') &&
      !target.closest('.diagram-node') &&
      host.editor?.kind === 'edge'
    )
      host.editor = undefined;
}

/** Handles onPointerDown for WarDiagram. */
export function handlePointerDown(host: DiagramHost, event: PointerEvent): void {
    const tf = host.feature<typeof import('./features/transform.js')>('transform');
    if (tf?.pointerDown(host as unknown as WarDiagram, event)) return;
    openLongPress(host, event);
    host.down = {
      target: resolveDiagramPointerTarget(event.target as Element),
      x: event.clientX,
      y: event.clientY,
    };
    stopInertia(host);
    if (event.pointerType === 'touch') {
      host.activePointers.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
        pointerType: event.pointerType,
      });
      if (host.activePointers.size >= 2 && startPinch(host, event)) return;
    }
    const nodeGroup = (event.target as Element).closest('.diagram-node');
    recordPress(host, event, nodeGroup);
    const target = event.target as Element;
    host.lastPointerModel =
      host.clientToModel({ x: event.clientX, y: event.clientY }) ?? undefined;
    const lockedNode = host.isLocked(
      target.closest('.diagram-node')?.getAttribute('data-node-id') ?? undefined,
    );
    const portEl = target.closest('.er-port');
    if (portEl && event.button === 0 && !lockedNode && startPortConnection(host, event, portEl)) return;
    const handle = host.readOnly ? null : target.closest('.er-handle');
    if (handle && event.button === 0 && selectedEdgeId(host) && openReconnect(host, event, handle)) return;
    if (
      event.button === 0 &&
      !target.closest('.er-editor') &&
      !lockedNode &&
      handleDoubleTap(host, event, target)
    )
      return;
    closeEdgeEditorOnBackground(host, event, target);
    const resizeEl = target.closest('.er-resize');
    if (resizeEl && event.button === 0 && startResize(host, event, resizeEl)) return;
    if (nodeGroup) {
      startNodeDrag(host, event, nodeGroup);
      return;
    }
    startPan(host, event);
  }
