import { handlePanel } from './tooltip-delegation.js';
import { applyDismiss } from './tooltip-dismissal.js';
import { isComposedAncestor, milliseconds } from './tooltip-geometry.js';
import type { TooltipHost } from './tooltip-host.js';
import { getTooltipInternals } from './tooltip-internals.js';
import { applyDelayClear, hasDismissal, handleDelay, applyOpenRequest, hasTrigger } from './tooltip-opening.js';
import { syncPositioning } from './tooltip-positioning-state.js';
import type { TouchPress, WarTooltipCause } from './tooltip-types.js';

/** Handles leaveTrigger callback for WarTooltip. */
export function handleTriggerLeave(host: TooltipHost, event: PointerEvent): void {
  const internals = getTooltipInternals(host);
  if (event.pointerType === 'touch' || !internals.overTrigger) return;
  internals.overTrigger = false;
  applyCloseIfIdle(host, 'hover', milliseconds(host.closeDelay, 120));
}

/** Handles enterTip callback for WarTooltip. */
export function handleTipEnter(host: TooltipHost, event: PointerEvent): void {
  const internals = getTooltipInternals(host);
  if (event.pointerType === 'touch') return;
  internals.overTip = true;
  applyDelayClear(host);
}

/** Handles leaveTip callback for WarTooltip. */
export function handleTipLeave(host: TooltipHost, event: PointerEvent): void {
  const internals = getTooltipInternals(host);
  if (event.pointerType === 'touch') return;
  internals.overTip = false;
  if (hasTrigger(host, 'hover'))
    applyCloseIfIdle(host, 'hover', milliseconds(host.closeDelay, 120));
}

/** Handles focusTrigger callback for WarTooltip. */
export function focusTrigger(host: TooltipHost, event: FocusEvent): void {
  const internals = getTooltipInternals(host);
  void internals.position.preload();
  if (internals.returning) return;
  const focusTarget = event
    .composedPath()
    .find((target): target is Element => target instanceof Element);
  const visibleFocus = focusTarget?.matches(':focus-visible') ?? false;
  if (
    (!hasTrigger(host, 'focus') &&
      !(hasTrigger(host, 'longpress') && visibleFocus)) ||
    (host.focusVisibleOnly && !visibleFocus) ||
    internals.rel.clock.now() - internals.recentTouch < 750
  )
    return;
  internals.focused = true;
  if (internals.position.clearPointer() && internals.visible)
    syncPositioning(host);
  applyDelayClear(host);
  applyOpenRequest(host, true, 'focus');
}

/** Handles blurTrigger callback for WarTooltip. */
export function handleTriggerBlur(host: TooltipHost, event: FocusEvent): void {
  const internals = getTooltipInternals(host);
  if (
    !internals.focused ||
    (host.pattern === 'field' &&
      host.renderRoot.querySelector('[part="field-help"]') ===
        event.relatedTarget) ||
    (event.relatedTarget instanceof Node &&
      internals.listener &&
      isComposedAncestor(internals.listener, event.relatedTarget))
  )
    return;
  internals.focused = false;
  applyCloseIfIdle(host, 'focus', 0);
}

/** Executes maybeClose for WarTooltip. */
export function applyCloseIfIdle(host: TooltipHost, cause: WarTooltipCause, delay: number): void {
  const internals = getTooltipInternals(host);
  if (!internals.overTip && !internals.overTrigger && !internals.focused && !internals.pinned)
    handleDelay(host, false, delay, cause);
}

/** Handles click callback for WarTooltip. */
export function handleClick(host: TooltipHost, event: MouseEvent): void {
  const internals = getTooltipInternals(host);
  if (
    internals.rel.clock.now() <= internals.suppressClickUntil &&
    (event.detail > 0 ||
      ('pointerType' in event && event.pointerType === 'touch'))
  ) {
    internals.suppressClickUntil = -Infinity;
    event.preventDefault();
    event.stopImmediatePropagation();
    return;
  }
  const pointer = 'pointerType' in event ? event.pointerType : '';
  // WebKit may label the compatibility click as a mouse click after a touch pointerdown.
  const touch =
    pointer === 'touch' ||
    (event.detail > 0 && internals.rel.clock.now() - internals.recentTouch < 750);
  if (hasDismissal(host, 'activation') && internals.visible) {
    applyDismiss(host, 'activation');
    return;
  }
  if (
    !hasTrigger(host, 'click') &&
    (!touch ||
      host.touch !== 'tap' ||
      hasTrigger(host, 'longpress') ||
      hasTrigger(host, 'manual'))
  )
    return;
  const next = !(
    internals.visible &&
    (internals.pinned || (!internals.overTrigger && !internals.focused))
  );
  internals.pinned = next;
  applyDelayClear(host);
  applyOpenRequest(host, next, touch ? 'touch' : 'click');
}

/** Handles pointerDown callback for WarTooltip. */
export function handlePointerDown(host: TooltipHost, event: PointerEvent): void {
  const internals = getTooltipInternals(host);
  void internals.position.preload();
  if (event.pointerType !== 'touch') {
    internals.recentTouch = -Infinity;
    return;
  }
  internals.recentTouch = internals.rel.clock.now();
  if (!hasTrigger(host, 'longpress') || (!event.isPrimary && internals.press))
    return;
  applyPressEnd(host, false);
  const press: TouchPress = {
    id: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    opened: false,
  };
  internals.press = press;
  internals.pressTimer = setTimeout(
    () => {
      if (internals.press !== press) return;
      if (applyOpenRequest(host, true, 'longpress') || internals.visible) {
        press.opened = true;
        internals.suppressClickUntil = internals.rel.clock.now() + 800;
        host.ownerDocument.defaultView?.navigator.vibrate?.(10);
      }
    },
    milliseconds(host.longPressDelay, 500),
  );
}

/** Handles pointerMove callback for WarTooltip. */
export function handlePointerMove(host: TooltipHost, event: PointerEvent): void {
  const internals = getTooltipInternals(host);
  if (
    host.followCursor &&
    internals.overTrigger &&
    !internals.focused &&
    event.pointerType !== 'touch'
  )
    internals.position.pointer(event);
  if (
    internals.press?.id === event.pointerId &&
    Math.hypot(event.clientX - internals.press.x, event.clientY - internals.press.y) >
      10
  )
    applyPressEnd(host, true);
}

/** Handles pointerUp callback for WarTooltip. */
export function handlePointerUp(host: TooltipHost, event: PointerEvent): void {
  const internals = getTooltipInternals(host);
  if (internals.press?.id === event.pointerId) applyPressEnd(host, true);
}

/** Handles pointerCancel callback for WarTooltip. */
export function handlePointerCancel(host: TooltipHost, event: PointerEvent): void {
  const internals = getTooltipInternals(host);
  if (event.pointerType === 'touch') internals.recentTouch = -Infinity;
  if (internals.press?.id === event.pointerId) applyPressEnd(host, true);
}

/** Handles contextMenu callback for WarTooltip. */
export function handleContextMenu(host: TooltipHost, event: MouseEvent): void {
  const internals = getTooltipInternals(host);
  if (internals.press) event.preventDefault();
}

/** Executes endPress for WarTooltip. */
export function applyPressEnd(host: TooltipHost, close: boolean): void {
  const internals = getTooltipInternals(host);
  clearTimeout(internals.pressTimer);
  if (internals.press?.opened) {
    internals.suppressClickUntil = internals.rel.clock.now() + 800;
    if (close) applyOpenRequest(host, false, 'longpress');
  }
  internals.press = undefined;
}

/** Handles outside callback for WarTooltip. */
export function handleOutsidePointer(host: TooltipHost, event: PointerEvent): void {
  const internals = getTooltipInternals(host);
  if (!hasDismissal(host, 'outside')) return;
  const path = event.composedPath();
  const panel = internals.position.panel ?? handlePanel(host);
  if (
    (!internals.listener || !path.includes(internals.listener)) &&
    (!panel || !path.includes(panel)) &&
    !path.includes(host)
  )
    applyDismiss(host, 'outside');
}
