import type { DiagramHost } from './diagram-host.js';
import { resolveDiagramPointerTarget } from './pointer-target.js';
import { emitPointerEvent } from './diagram-surface-events.js';

/** Executes keyboardPointerEvents for WarDiagram. */
export function handleKeyboardPointerEvents(host: DiagramHost, event: KeyboardEvent): void {
  if (host.keyHandled.has(event)) return;
  host.keyHandled.add(event);
  const origin = event.target as Element;
  const target = resolveDiagramPointerTarget(origin);
  if (target.targetType === 'canvas') return;
  const rect = origin.getBoundingClientRect?.();
  const client = rect
    ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    : undefined;
  if (event.key === 'Enter')
    emitPointerEvent(host, 'item-click', event, {
      target,
      source: 'keyboard',
      client,
    });
  else if (
    event.key === 'ContextMenu' ||
    (event.key === 'F10' && event.shiftKey)
  ) {
    if (
      !emitPointerEvent(host, 'item-context-menu', event, {
        target,
        source: 'keyboard',
        client,
        cancelable: true,
      })
    )
      event.preventDefault();
  }
}

/** Executes startLongPress for WarDiagram. */
export function openLongPress(host: DiagramHost, event: PointerEvent): void {
  cancelLongPress(host);
  if (event.pointerType !== 'touch') return;
  const target = resolveDiagramPointerTarget(event.target as Element);
  host.longPress = setTimeout(() => {
    host.longPress = undefined;
    emitPointerEvent(host, 
      target.targetType === 'canvas' ? 'canvas-context-menu' : 'item-context-menu',
      event,
      { target, source: 'touch', cancelable: true },
    );
  }, 500);
}

/** Executes cancelLongPress for WarDiagram. */
export function cancelLongPress(host: DiagramHost): void {
  if (host.longPress) clearTimeout(host.longPress);
  host.longPress = undefined;
}
