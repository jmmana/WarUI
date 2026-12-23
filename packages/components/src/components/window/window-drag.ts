import type * as Drop from './features/drop.js';
import type * as SnapOverlay from './features/snap-overlay.js';
import { resizeBounds, snapMove, zoneAt, zoneBounds, type WarWindowBounds, type WarWindowEdge, type WarWindowZone } from './window-geometry.js';
import { windows } from './window-manager.js';
import { ALL_ZONES } from './window-constants.js';
import type { WindowHost } from './window-host.js';
import type { WarWindow } from './war-window.js';

/** Executes others for WarWindow. */
export function others(host: WindowHost): WarWindowBounds[] {
  return windows
    .getWindows(true)
    .filter(
      (window) =>
        window !== (host as unknown as WarWindow) &&
        window.windowState === 'normal' &&
        window.parentElement === host.parentElement,
    )
    .map((window) => window.getBounds());
}

/** Executes zoneList for WarWindow. */
export function zoneList(host: WindowHost): readonly WarWindowZone[] {
  if (!host.zones) return ALL_ZONES;
  return host.zones.split(/[\s,]+/) as WarWindowZone[];
}

/** Executes track for WarWindow. */
export function track(host: WindowHost, event: PointerEvent, move: (dx: number, dy: number, event: PointerEvent) => void, done: (event: PointerEvent) => void,): void {
  event.preventDefault();
  host.removeAttribute('data-animating');
  const startX = event.clientX;
  const startY = event.clientY;
  const target = host.ownerDocument;
  const onMove = (next: PointerEvent): void =>
    move(next.clientX - startX, next.clientY - startY, next);
  const stop = (next: PointerEvent): void => {
    target.removeEventListener('pointermove', onMove);
    target.removeEventListener('pointerup', stop);
    target.removeEventListener('pointercancel', stop);
    host.disposables.delete(cleanup);
    done(next);
  };
  const cleanup = (): void => {
    target.removeEventListener('pointermove', onMove);
    target.removeEventListener('pointerup', stop);
    target.removeEventListener('pointercancel', stop);
  };
  host.disposables.add(cleanup);
  target.addEventListener('pointermove', onMove);
  target.addEventListener('pointerup', stop);
  target.addEventListener('pointercancel', stop);
}

/** Tells whether the pointer-down starts a drag: not cancelled, on the handle or header. */
function canStartDrag(host: WindowHost, event: PointerEvent): boolean {
  if (host.noDrag || event.button > 0 || host.windowState === 'fullscreen')
    return false;
  const path = event.composedPath().filter((n) => n instanceof Element);
  const inside = path.slice(0, path.indexOf(host) + 1);
  const matches = (selector: string): boolean =>
    !!selector && inside.some((node) => node.matches(selector));
  if (matches(host.cancel)) return false;
  const onHeader = inside.some((node) => node.tagName === 'HEADER');
  return host.handle ? matches(host.handle) : onHeader;
}

/** The start box and last movement of the window being dragged. */
interface DragState {
  start: ReturnType<WindowHost['getBounds']>;
  last: { x: number; y: number; vx: number; vy: number };
}

/** Moves the dragged window, applying snapping, the zone preview and the drop target mark. */
function handleDragMove(
  host: WindowHost,
  state: DragState,
  physical: number,
  dy: number,
  move: PointerEvent,
): void {
  const dx = host.rtl ? -physical : physical;
  if (host.windowState === 'maximized') {
    // Dragging a maximized window restores it under the pointer.
    if (Math.abs(dx) + Math.abs(dy) < 5) return;
    host.restore('user');
    const box = host.getBounds();
    const px = host.rtl ? host.area().width - move.clientX : move.clientX;
    state.start = { ...box, x: px - box.width / 2 - dx, y: -dy };
  }
  state.last = { x: dx, y: dy, vx: dx - state.last.x, vy: dy - state.last.y };
  const area = host.area();
  const snapped = snapMove(
    { ...state.start, x: state.start.x + dx, y: state.start.y + dy },
    host.snapToWindows ? host.others() : [],
    host.grid,
    host.snapToWindows ? host.snapDistance : -1,
  );
  host.guides = snapped.guides;
  const origin = host.origin();
  const local = move.clientX - origin.x;
  const zone = host.snap
    ? zoneAt(
        host.rtl ? area.width - local : local,
        move.clientY - origin.y,
        area,
        host.snapDistance,
        host.zoneList(),
      )
    : null;
  host.previewBox = zone ? zoneBounds(zone, area) : null;
  host.setBounds(snapped.bounds, 'user');
  host.markDropTarget(move.clientX, move.clientY);
  host.requestUpdate();
}

/** Ends a drag: transfers to a drop container, snaps to the previewed zone, or glides with inertia. */
function handleDragEnd(host: WindowHost, state: DragState): void {
  const snapTo = host.previewBox;
  host.previewBox = null;
  host.guides = [];
  host.requestUpdate();
  const target = host.dropContainer;
  host.markDropTarget(-1, -1);
  if (target && host.transfer(target)) return;
  if (snapTo) host.setBounds(snapTo, 'user');
  else if (host.inertia) host.glide(state.last.vx, state.last.vy);
}

/** Handles onDragPointer callback for WarWindow. */
export function handleDragPointer(host: WindowHost, event: PointerEvent): void {
  if (!canStartDrag(host, event)) return;
  const state: DragState = {
    start: host.getBounds(),
    last: { x: 0, y: 0, vx: 0, vy: 0 },
  };
  host.track(
    event,
    (physical, dy, move) => handleDragMove(host, state, physical, dy, move),
    () => handleDragEnd(host, state),
  );
}

/** Executes markDropTarget for WarWindow. */
export function markDropTarget(host: WindowHost, x: number, y: number): void {
  const found = host.transferTo
    ? [...host.ownerDocument.querySelectorAll(host.transferTo)].find(
        (element) => {
          const rect = element.getBoundingClientRect();
          return (
            element !== host.parentElement &&
            x >= rect.left &&
            x <= rect.right &&
            y >= rect.top &&
            y <= rect.bottom
          );
        },
      )
    : undefined;
  if (found === host.dropContainer) return;
  host.dropContainer?.removeAttribute('data-war-window-drop');
  found?.setAttribute('data-war-window-drop', '');
  host.dropContainer = found ?? null;
}

/** Executes glide for WarWindow. */
export function glide(host: WindowHost, vx: number, vy: number): void {
  host.feature<typeof SnapOverlay>('snapOverlay')?.glide(host as unknown as WarWindow, vx, vy);
}

/** Executes onGripPointer for WarWindow. */
export function onGripPointer(host: WindowHost, edge: WarWindowEdge, event: PointerEvent): void {
  if (event.button > 0) return;
  event.stopPropagation();
  const start = host.getBounds();
  const rtl = host.rtl;
  const logical = rtl
    ? (edge.replace(/[ew]/, (c) => (c === 'e' ? 'w' : 'e')) as WarWindowEdge)
    : edge;
  host.track(
    event,
    (dx, dy) =>
      void host.setBounds(
        resizeBounds(
          start,
          logical,
          rtl ? -dx : dx,
          dy,
          host.limits(),
          host.aspectRatio,
        ),
        'user',
      ),
    () => {},
  );
}

/** Handles onDragStart callback for WarWindow. */
export function onDragStart(host: WindowHost, event: Event): void {
  host.feature<typeof Drop>('drop')?.onDragStart(event);
}

/** Handles onDragOver callback for WarWindow. */
export function onDragOver(host: WindowHost, event: DragEvent): void {
  host.feature<typeof Drop>('drop')?.onDragOver(host as unknown as WarWindow, event);
}

/** Handles onDragLeave callback for WarWindow. */
export function onDragLeave(host: WindowHost, event: DragEvent): void {
  host.feature<typeof Drop>('drop')?.onDragLeave(host as unknown as WarWindow, event);
}

/** Handles onDrop callback for WarWindow. */
export function onDrop(host: WindowHost, event: DragEvent): void {
  host.feature<typeof Drop>('drop')?.onDrop(host as unknown as WarWindow, event);
}

export { handleDragPointer as onDragPointer };
