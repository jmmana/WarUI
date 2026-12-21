import type { DiagramHost } from './diagram-host.js';
import type { DiagramPointerTarget } from './pointer-target.js';
import { resolveDiagramPointerTarget } from './pointer-target.js';
import { targetItem } from './diagram-connector-interaction.js';

/** Executes emitPointerEvent for WarDiagram. */
export function emitPointerEvent(host: DiagramHost, name: string, event: Event, options: { target?: DiagramPointerTarget; source?: 'pointer' | 'keyboard' | 'touch'; cancelable?: boolean; client?: { x: number; y: number }; } = {},): boolean {
  const target =
    options.target ?? resolveDiagramPointerTarget(event.target as Element);
  const mouse = event as MouseEvent;
  const clientPoint = options.client ?? {
    x: mouse.clientX ?? 0,
    y: mouse.clientY ?? 0,
  };
  const diagramPoint = host.clientToModel(clientPoint) ?? clientPoint;
  const base = {
    diagramPoint,
    clientPoint,
    originalEvent: event,
    source: options.source ?? 'pointer',
  };
  let proceed = host.emit(
    name,
    { ...target, ...base, item: targetItem(host, target) },
    { cancelable: options.cancelable },
  );
  if (
    host.pointerBubbling &&
    (target.targetType === 'port' || target.targetType === 'column')
  ) {
    const owner: DiagramPointerTarget = {
      targetType: 'node',
      nodeId: target.nodeId,
    };
    proceed =
      host.emit(
        name,
        { ...owner, ...base, item: targetItem(host, owner) },
        { cancelable: options.cancelable },
      ) && proceed;
  }
  return proceed;
}

/** Handles onSurfaceClick callback for WarDiagram. */
export function handleSurfaceClick(host: DiagramHost, event: MouseEvent): void {
  // The surface captures the pointer, so the click may name the surface:
  // fall back to what the press landed on. A drag is not a click.
  const down = host.down;
  if (down && Math.hypot(event.clientX - down.x, event.clientY - down.y) >= 4)
    return;
  const direct = resolveDiagramPointerTarget(event.target as Element);
  const target =
    direct.targetType === 'canvas' && down && event.detail > 0
      ? down.target
      : direct;
  emitPointerEvent(host, 
    target.targetType === 'canvas' ? 'canvas-click' : 'item-click',
    event,
    { target },
  );
}

/** Handles onSurfaceContextMenu callback for WarDiagram. */
export function handleSurfaceContextMenu(host: DiagramHost, event: MouseEvent): void {
  const target = resolveDiagramPointerTarget(event.target as Element);
  const ok = emitPointerEvent(host, 
    target.targetType === 'canvas' ? 'canvas-context-menu' : 'item-context-menu',
    event,
    { target, cancelable: true },
  );
  if (!ok) event.preventDefault();
}

/** Handles onSurfaceOut callback for WarDiagram. */
export function handleSurfaceOut(host: DiagramHost, event: PointerEvent): void {
  const next = event.relatedTarget as Element | null;
  if (next && host.shadowRoot?.contains(next)) return;
  setHoverTarget(host, null, event, 'pointer');
}

/** Executes setHoverTarget for WarDiagram. */
export function setHoverTarget(host: DiagramHost, element: Element | null, event: Event, source: 'pointer' | 'keyboard',): void {
  const next = element ? resolveDiagramPointerTarget(element) : undefined;
  const resolved =
    next && next.targetType !== 'canvas'
      ? {
          ...next,
          key: `${next.targetType}:${next.nodeId ?? ''}:${next.portId ?? next.columnId ?? ''}:${next.connectorId ?? ''}`,
        }
      : undefined;
  if (resolved?.key === host.hoverTarget?.key) return;
  const previous = host.hoverTarget;
  host.hoverTarget = resolved;
  syncTooltip(host, resolved, event);
  if (previous)
    emitPointerEvent(host, 'item-pointer-leave', event, {
      target: previous,
      source,
    });
  if (resolved)
    emitPointerEvent(host, 'item-pointer-enter', event, {
      target: resolved,
      source,
    });
}

/** Executes tooltipText for WarDiagram. */
export function tooltipText(host: DiagramHost, target: DiagramPointerTarget): string {
  const field = host.tooltipTextField;
  const data = target.connectorId
    ? host.getConnector(target.connectorId)?.data
    : target.nodeId
      ? host.model.getNode(target.nodeId)?.data
      : undefined;
  const id = target.connectorId ?? target.nodeId ?? '';
  const value = field === 'id' ? id : (data?.[field] ?? (field === 'label' ? id : undefined));
  return typeof value === 'string' || typeof value === 'number' ? String(value) : '';
}

/** Executes syncTooltip for WarDiagram. */
export function syncTooltip(host: DiagramHost, target: DiagramPointerTarget | undefined, event: Event): void {
  if (host.tooltipTimer) clearTimeout(host.tooltipTimer);
  host.tooltipTimer = undefined;
  const seq = (host.tooltipSeq += 1);
  const wanted =
    host.tooltipEnabled &&
    target &&
    (target.connectorId
      ? host.tooltipTargets !== 'nodes'
      : host.tooltipTargets !== 'links');
  if (!wanted || !target) {
    if (host.tooltip) {
      if (host.tooltipHideDelay <= 0) hideTooltip(host);
      else host.tooltipTimer = setTimeout(() => hideTooltip(host), host.tooltipHideDelay);
    }
    return;
  }
  const m = event as MouseEvent;
  const at = { x: (m.clientX ?? 0) + 12, y: (m.clientY ?? 0) + 16 };
  const show = () => {
    if (seq !== host.tooltipSeq) return;
    const text = tooltipText(host, target);
    if (!text) {
      hideTooltip(host);
      return;
    }
    const detail = { targetType: target.targetType, nodeId: target.nodeId, connectorId: target.connectorId, text };
    if (!host.emit('tooltip-showing', detail, { cancelable: true })) return;
    host.tooltip = { ...detail, ...at };
    host.emit('tooltip-shown', detail);
  };
  if (host.tooltipShowDelay <= 0) show();
  else host.tooltipTimer = setTimeout(show, host.tooltipShowDelay);
}

/** Executes hideTooltip for WarDiagram. */
export function hideTooltip(host: DiagramHost): void {
  const old = host.tooltip;
  if (!old) return;
  host.tooltip = undefined;
  host.emit('tooltip-hidden', { targetType: old.targetType, nodeId: old.nodeId, connectorId: old.connectorId });
}
