import type { CardHost } from './card-host.js';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { safeHref, fromNestedControl, groupOf } from './card-interaction.js';
import type { WarCard } from './war-card.js';
import { cardClock, type CardPerf } from './card-reliability.js';
import { hasContext } from './card-announce-format-menu.js';
import { handleCardActivate } from './card-content-phase-tabs.js';

/** Returns the card id, assigning the generated one when missing. */
export function resolveCardId(host: CardHost): string {
  if (!host.id) host.id = host.uid;
  return host.id;
}
/** Executes syncValidationMessages for WarCard. */
export function syncValidationMessages(host: CardHost): void {
  const native = host.validation.entries.map((entry) => entry.message);
  // An unchanged list must not cause another render.
  if (
    native.length !== host.validationNative.length ||
    native.some((message, index) => message !== host.validationNative[index])
  )
    host.validationNative = native;
  const messages = host.validationMessages;
  const signature = JSON.stringify(messages);
  if (signature === host.lastValidity) return;
  host.lastValidity = signature;
  if (host.hasUpdated)
    host.emit('validation-change', {
      valid: messages.length === 0,
      messages,
    });
}
/** Applies the initial expanded state from the attribute once. */
export function applyInitialExpanded(host: CardHost): void {
  const supplied = host.expanded === true || host.hasAttribute('expanded');
  const served = host.hasAttribute('ssr-expanded') || host.ssrExpanded;
  const initial = host.defaultExpanded;
  if (!supplied && initial) host.expanded = true;
  else if (!supplied && host.ssrExpanded) host.expanded = true;
  if (served)
    host.hydration = {
      expanded: host.expanded,
      mismatch: host.expanded !== host.ssrExpanded,
    };
  if (supplied && initial)
    devWarn(
      'war-card',
      '`expanded` and `default-expanded` are both set; `expanded` wins and `default-expanded` is ignored.',
    );
}
/** Executes syncValidationHost for WarCard. */
export function syncValidationHost(host: CardHost): void {
  const on = !!host.validationFor || host.validationMessages.length > 0;
  const state = !on
    ? undefined
    : host.validationMessages.length > 0
      ? 'invalid'
      : 'valid';
  if (state) host.setAttribute('data-validation', state);
  else host.removeAttribute('data-validation');
}
/** Executes syncValidationBinding for WarCard. */
export function syncValidationBinding(host: CardHost): void {
  if (host.validationFor) host.validation.bind(host.validationFor);
  else {
    host.validation.unbind();
    host.validation.entries = [];
    syncValidationMessages(host);
  }
}
/** Computes working for WarCard. */
export function getWorking(host: CardHost): boolean {
  return host.loading || host.pending;
}
/** Computes blocked for WarCard. */
export function getBlocked(host: CardHost): boolean {
  return host.disabled || getWorking(host);
}
/** Computes actionable for WarCard. */
export function getActionable(host: CardHost): boolean {
  return host.interactive || host.selectable || host.href !== '';
}
/** Computes linkTarget for WarCard. */
export function getLinkTarget(host: CardHost): string {
  return host.href === '' ? '' : safeHref(host.href);
}
/** Stops events that the card must not let through. */
export function handleGuard(host: CardHost, event: Event): void {
  if (!host.blocked) return;
  if (event instanceof KeyboardEvent && event.key === 'Tab') return;
  if (!host.disabled) {
    // A busy card still allows focus movement; only activation is ignored.
    const press =
      event instanceof KeyboardEvent
        ? event.key === 'Enter' || event.key === ' '
        : event.type === 'click' || event.type === 'pointerdown';
    if (!press) return;
  }
  event.preventDefault();
  event.stopImmediatePropagation();
}
/** Handles onKey callback for WarCard. */
export function handleKey(host: CardHost, event: KeyboardEvent): void {
  // Keys from controls inside the shadow tree retarget to the host; only the card surface activates.
  if (event.composedPath()[0] !== host || host.disabled) return;
  const key = event.key;
  if (event.altKey && host.reorderable && host.reorderKey(event)) return;
  if (
    (key === 'ContextMenu' || (key === 'F10' && event.shiftKey)) &&
    hasContext(host)
  ) {
    event.preventDefault();
    host.openMenu(undefined, undefined);
    return;
  }
  if (
    host.actionable &&
    !getWorking(host) &&
    (key === 'Enter' || (key === ' ' && !host.linkTarget))
  ) {
    event.preventDefault();
    if (key === 'Enter' && event.shiftKey) {
      host.emit('double-activate', { source: 'keyboard' });
      return;
    }
    host.viaKey = true;
    try {
      host.click();
    } finally {
      host.viaKey = false;
    }
    return;
  }
  host.rove(event);
}
/** Handles onClick callback for WarCard. */
export function handleClick(host: CardHost, event: MouseEvent): void {
  if (!host.actionable || host.blocked) return;
  if (event.defaultPrevented || fromNestedControl(event, host)) return;
  if (host.suppressClick) {
    host.suppressClick = false;
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  const newTab =
    !host.viaKey && (event.ctrlKey || event.metaKey || event.shiftKey);
  handleCardActivate(host, host.viaKey ? 'keyboard' : 'pointer', newTab);
}
/** Handles onAuxClick callback for WarCard. */
export function handleAuxClick(host: CardHost, event: MouseEvent): void {
  if (event.button !== 1 || !host.actionable || host.blocked) return;
  if (!host.linkTarget || fromNestedControl(event, host)) return;
  host.navigate(host.linkTarget, true);
}
/** Handles onFocus callback for WarCard. */
export function handleFocus(host: CardHost): void {
  if (!host.rovingTabindex) return;
  for (const peer of groupOf(host)) peer.current = peer === host;
  host.refreshGroup();
}
/** Handles onPointerDown callback for WarCard. */
export function handlePointerDown(host: CardHost, event: PointerEvent): void {
  host.suppressClick = false;
  host.cancelPress();
  if (
    host.blocked ||
    event.button > 0 ||
    event.pointerType === 'mouse' ||
    host.longPressDelay <= 0 ||
    fromNestedControl(event, host)
  )
    return;
  host.pressX = event.clientX;
  host.pressY = event.clientY;
  host.pressTimer = setTimeout(() => {
    host.pressTimer = undefined;
    host.suppressClick = true;
    host.emit('long-press', { x: host.pressX, y: host.pressY });
    if (hasContext(host)) host.openMenu(host.pressX, host.pressY);
  }, host.longPressDelay);
}
/** Handles onPointerMove callback for WarCard. */
export function handlePointerMove(host: CardHost, event: PointerEvent): void {
  if (
    host.pressTimer &&
    Math.hypot(event.clientX - host.pressX, event.clientY - host.pressY) > 10
  )
    host.cancelPress();
}
/** Cancels the pending press interaction. */
export function handlePressCancel(host: CardHost): void {
  clearTimeout(host.pressTimer);
  host.pressTimer = undefined;
}
/** Handles onContextMenu callback for WarCard. */
export function handleContextMenu(host: CardHost, event: MouseEvent): void {
  if (host.blocked || !hasContext(host) || fromNestedControl(event, host))
    return;
  event.preventDefault();
  host.openMenu(event.clientX, event.clientY);
}
/** Handles onDragLeave callback for WarCard. */
export function handleDragLeave(host: CardHost): void {
  host.dropEdge = '';
}
/** Handles onDragEnd callback for WarCard. */
export function handleDragEnd(host: CardHost): void {
  host.finishDrag();
}
/** Computes loud for WarCard. */
export function getLoud(host: CardHost): boolean {
  return (
    (host.constructor as unknown as typeof WarCard).development || isDevMode()
  );
}
/** Adds an event listener and returns the function that removes it. */
export function createListener(
  host: CardHost,
  target: EventTarget,
  type: string,
  handler: EventListenerOrEventListenerObject,
  options?: boolean | AddEventListenerOptions,
): () => void {
  target.addEventListener(type, handler, options);
  const off = (): void => {
    target.removeEventListener(type, handler, options);
    host.bound.delete(off);
  };
  host.bound.add(off);
  return off;
}
/** Computes isDeterministic for WarCard. */
export function isDeterministic(host: CardHost): boolean {
  return (
    host.deterministic ||
    (host.constructor as unknown as typeof WarCard).testMode
  );
}
/** Executes time for WarCard. */
export function getTime(host: CardHost): number {
  return host.isDeterministic ? cardClock.fixed() : cardClock.now();
}
/** Computes metricsOn for WarCard. */
export function getMetricsOn(host: CardHost): boolean {
  return (
    host.collectMetrics ||
    (host.constructor as unknown as typeof WarCard).metricsEnabled
  );
}
/** Computes perf for WarCard. */
export function getPerf(host: CardHost): CardPerf {
  return { ...host.stats };
}
