import type { WarToastSnapshot } from './toast-store.js';
import type { WarToasterSwipeDirection } from './toaster-types.js';
import type { ToasterHost } from './toaster-host.js';
import type { WarToaster } from './war-toaster.js';

/** Executes onToastKey for WarToaster. */
export function onToastKey(host: ToasterHost, event: KeyboardEvent, toast: WarToastSnapshot): void {
  if (host.onArrow(event)) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    if (host.actionState.get(toast.id)?.confirm)
      host.setActionState(toast.id);
    else host.close(toast.id, 'escape');
    return;
  }
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.composedPath()[0] instanceof HTMLInputElement) return;
  const action = [toast.action, ...(toast.actions ?? [])].find(
    (a) => a?.key?.toLowerCase() === event.key.toLowerCase(),
  );
  if (!action) return;
  event.preventDefault();
  host.act(toast, action);
}

/** Executes onBodyClick for WarToaster. */
export function onBodyClick(host: ToasterHost, event: MouseEvent, toast: WarToastSnapshot): void {
  const closer = event
    .composedPath()
    .find(
      (node) =>
        node instanceof HTMLElement && node.hasAttribute('data-toast-close'),
    );
  if (closer) return host.close(toast.id, 'user');
  if (!(toast.dismissOnClick ?? host.dismissOnClick)) return;
  const onControl = event
    .composedPath()
    .some(
      (node) =>
        node instanceof HTMLElement &&
        node.matches('a, button, input, select, textarea'),
    );
  const selection = host.ownerDocument.getSelection();
  if (!onControl && (selection?.isCollapsed ?? true))
    host.close(toast.id, 'click');
}

/** Executes directions for WarToaster. */
export function directions(host: ToasterHost): string[] {
  const rtl = host.matches(':dir(rtl)');
  if (host.swipeDirections) {
    // Logical names follow the writing direction; `toward-edge` is the nearest screen edge.
    const toward = host.position.endsWith('start')
      ? rtl
        ? 'right'
        : 'left'
      : host.position.endsWith('end')
        ? rtl
          ? 'left'
          : 'right'
        : host.position.startsWith('top')
          ? 'up'
          : 'down';
    const map: Record<string, string> = {
      'inline-end': rtl ? 'left' : 'right',
      'inline-start': rtl ? 'right' : 'left',
      'toward-edge': toward,
      none: '',
    };
    return host.swipeDirections
      .split(/\s+/)
      .map((token) => map[token] ?? token)
      .filter(Boolean);
  }
  if (host.position.endsWith('end')) return [rtl ? 'left' : 'right'];
  if (host.position.endsWith('start')) return [rtl ? 'right' : 'left'];
  return [host.position.startsWith('top') ? 'up' : 'down'];
}

/** Executes emitSwipe for WarToaster. */
export function emitSwipe(host: ToasterHost, id: string, phase: string, direction: string, distance: number,): boolean {
  return host.emit(
    'toast-swipe',
    { id, phase, direction, distance: Math.round(distance) },
    { cancelable: phase === 'start' },
  );
}

/** Executes travel for WarToaster. */
export function travel(host: ToasterHost, event: PointerEvent) {
  const swipe = host.swiping!;
  const dx = event.clientX - swipe.x;
  const dy = event.clientY - swipe.y;
  const direction: WarToasterSwipeDirection =
    Math.abs(dx) >= Math.abs(dy)
      ? dx < 0
        ? 'left'
        : 'right'
      : dy < 0
        ? 'up'
        : 'down';
  return {
    dx,
    dy,
    direction,
    distance: Math.max(Math.abs(dx), Math.abs(dy)),
  };
}

/** Executes onPointerDown for WarToaster. */
export function onPointerDown(host: ToasterHost, event: PointerEvent, toast: WarToastSnapshot): void {
  if (!host.swipe || event.button > 0) return;
  const onControl = event
    .composedPath()
    .some(
      (node) =>
        node instanceof HTMLElement && node.matches('a, button, input'),
    );
  if (onControl || !host.emitSwipe(toast.id, 'start', '', 0)) return;
  (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
  host.swiping = {
    id: toast.id,
    x: event.clientX,
    y: event.clientY,
    at: event.timeStamp,
  };
  host.bound?.pause(toast.id, 'hover');
}

/** Executes onPointerMove for WarToaster. */
export function onPointerMove(host: ToasterHost, event: PointerEvent): void {
  if (!host.swiping) return;
  const { dx, dy, direction, distance } = host.travel(event);
  const element = event.currentTarget as HTMLElement;
  // Directions that cannot dismiss resist the pointer.
  const give = host.directions().includes(direction) ? 1 : 0.2;
  element.toggleAttribute('data-swiping', true);
  element.dataset.swipeDirection = direction;
  element.style.translate =
    direction === 'left' || direction === 'right'
      ? `${dx * give}px 0`
      : `0 ${dy * give}px`;
  host.emitSwipe(host.swiping.id, 'move', direction, distance);
}

/** Executes onPointerUp for WarToaster. */
export function onPointerUp(host: ToasterHost, event: PointerEvent): void {
  const swipe = host.swiping;
  if (!swipe) return;
  const { direction, distance } = host.travel(event);
  host.swiping = undefined;
  const element = event.currentTarget as HTMLElement;
  element.removeAttribute('data-swiping');
  const velocity = distance / Math.max(1, event.timeStamp - swipe.at);
  const dismiss =
    event.type !== 'pointercancel' &&
    host.directions().includes(direction) &&
    (distance >= host.swipeThreshold ||
      (distance > 20 && velocity >= host.swipeVelocity));
  host.emitSwipe(swipe.id, dismiss ? 'end' : 'cancel', direction, distance);
  host.bound?.resume(swipe.id, 'hover');
  if (dismiss) host.close(swipe.id, 'swipe');
  else element.style.translate = '';
}
