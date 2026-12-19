import { stacks } from './sheet-stacks.js';
import type * as Persistence from './features/persistence.js';
import type { WarBottomSheetReason, WarBottomSheetLifecycleDetail, WarBottomSheetBoundaryDetail } from './sheet-types.js';
import { FOCUSABLE } from './sheet-constants.js';
import type { BottomSheetHost } from './sheet-host.js';
import type { WarBottomSheet } from './war-bottom-sheet.js';

/** Computes isTop for WarBottomSheet. */
export function isTop(host: BottomSheetHost): boolean {
  return stacks.get(host.ownerDocument)?.at(-1) === host;
}

/** Executes dismiss for WarBottomSheet. */
export function dismiss(host: BottomSheetHost, reason: WarBottomSheetReason, allowed: boolean,): Promise<unknown> {
  if (!allowed) {
    host.emit<WarBottomSheetLifecycleDetail>('dismiss-attempt', { reason });
    return Promise.resolve();
  }
  return host.handleValue(false, reason, 'user');
}

/** Handles onKeydown callback for WarBottomSheet. */
export function onKeydown(host: BottomSheetHost, event: KeyboardEvent): void {
  if (event.defaultPrevented) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    void host.closeValue('escape', host.dismissible && host.closeOnEscape);
  } else if (event.key === 'Tab' && host.modal && host.trapFocus) {
    host.applyTrap(event);
  }
}

/** Handles onCancel callback for WarBottomSheet. */
export function onCancel(host: BottomSheetHost, event: Event): void {
  event.preventDefault();
  if (event.target !== event.currentTarget || !host.isTop) return;
  void host.closeValue('escape', host.dismissible && host.closeOnEscape);
}

/** Executes tabbables for WarBottomSheet. */
export function tabbables(host: BottomSheetHost): HTMLElement[] {
  const found: HTMLElement[] = [];
  const walk = (node: Element): void => {
    if (node instanceof HTMLSlotElement) {
      const assigned = node.assignedElements();
      for (const child of assigned.length ? assigned : node.children)
        walk(child);
      return;
    }
    const element = node as HTMLElement;
    if (element.hidden || element.hasAttribute('inert')) return;
    if (element.matches(FOCUSABLE)) found.push(element);
    for (const child of element.shadowRoot?.children ?? element.children)
      walk(child);
  };
  const panel = host.surface;
  if (panel) walk(panel);
  return found;
}

/** Executes deepActive for WarBottomSheet. */
export function deepActive(host: BottomSheetHost): Element | null {
  let active = host.ownerDocument.activeElement;
  while (active?.shadowRoot?.activeElement)
    active = active.shadowRoot.activeElement;
  return active;
}

/** Executes trap for WarBottomSheet. */
export function trap(host: BottomSheetHost, event: KeyboardEvent): void {
  const all = host.getTabbables();
  event.stopPropagation();
  if (all.length === 0) {
    event.preventDefault();
    return;
  }
  const index = all.indexOf(host.getDeepActive() as HTMLElement);
  const next = event.shiftKey ? index - 1 : index + 1;
  event.preventDefault();
  all[(next + all.length) % all.length]!.focus();
}

/** Executes focusInitial for WarBottomSheet. */
export function focusInitial(host: BottomSheetHost): void {
  if (!host.modal && !host.initialFocus) return;
  const wanted = host.initialFocus
    ? host.querySelector<HTMLElement>(host.initialFocus)
    : null;
  const first = host.getTabbables().find(
    (element) => !element.matches('.handle'),
  );
  (wanted ?? first ?? host.surface)?.focus({ preventScroll: true });
}

/** Executes restoreTriggerFocus for WarBottomSheet. */
export function restoreTriggerFocus(host: BottomSheetHost): void {
  if (!host.restoreFocus) return;
  const target = host.returnFocusTo
    ? host.ownerDocument.querySelector<HTMLElement>(host.returnFocusTo)
    : host.returnFocus;
  const active = host.ownerDocument.activeElement;
  const free =
    !active || active === host.ownerDocument.body || host.contains(active);
  if (target?.isConnected && (free || host.returnFocusTo))
    target.focus({ preventScroll: true });
}

/** Handles onHandleKey callback for WarBottomSheet. */
export function onHandleKey(host: BottomSheetHost, event: KeyboardEvent): void {
  const stops = host.resolved.filter((detent) => !detent.disabled);
  const index = stops.findIndex((detent) => detent.id === host.snapPoint);
  const target = {
    ArrowUp: stops[index + 1] ?? stops[index],
    ArrowDown: stops[index - 1] ?? null,
    Home: stops[0],
    End: stops.at(-1),
  }[event.key];
  if (target === undefined) return;
  event.preventDefault();
  if (target === null) void host.closeValue('keyboard', host.dismissible);
  else if (target.id !== host.snapPoint) host.applyProposeSnap(target);
}

/** Handles onTriggerClick callback for WarBottomSheet. */
export function onTriggerClick(host: BottomSheetHost, event: Event): void {
  if (!host.id) return;
  const trigger = event
    .composedPath()
    .find(
      (node): node is HTMLElement =>
        node instanceof HTMLElement &&
        node.dataset.warSheetTrigger === host.id,
    );
  if (!trigger || trigger.matches(':disabled,[aria-disabled="true"]')) return;
  if (host.isTarget) return;
  trigger.focus();
  void host.handleValue(true, 'trigger', 'user');
}

/** Handles onSubmit callback for WarBottomSheet. */
export function onSubmit(host: BottomSheetHost, event: Event): void {
  if (!host.pending) return;
  event.preventDefault();
  event.stopImmediatePropagation();
}

/** Handles onFocusIn callback for WarBottomSheet. */
export function onFocusIn(host: BottomSheetHost, event: FocusEvent): void {
  const body = host.body;
  const field = event.composedPath()[0];
  if (!body || !host.isTarget || !(field instanceof HTMLElement)) return;
  if (!field.matches('input,select,textarea,[contenteditable]')) return;
  const box = body.getBoundingClientRect();
  const rect = field.getBoundingClientRect();
  if (rect.bottom > box.bottom) body.scrollTop += rect.bottom - box.bottom;
  else if (rect.top < box.top) body.scrollTop -= box.top - rect.top;
}

/** Executes restoreScroll for WarBottomSheet. */
export function restoreScroll(host: BottomSheetHost): void {
  host.feature<typeof Persistence>('persistence')?.restoreScroll(host as unknown as WarBottomSheet);
}

/** Handles onBodyScroll callback for WarBottomSheet. */
export function onBodyScroll(host: BottomSheetHost): void {
  const body = host.body;
  if (!body || !host.isTarget) return;
  if (host.scrollKey && host.phase === 'open')
    host.feature<typeof Persistence>('persistence')?.saveScroll(
      host as unknown as WarBottomSheet,
      body.scrollTop,
    );
  const atStart = body.scrollTop <= 0;
  const atEnd = body.scrollTop + body.clientHeight >= body.scrollHeight - 1;
  host.renderRoot
    .querySelector('.panel')
    ?.classList.toggle('scrolled-down', !atStart && host.stickyHeader);
  host.renderRoot
    .querySelector('.panel')
    ?.classList.toggle('more-below', !atEnd && host.stickyFooter);
  if (host.preserveAnchor)
    host.feature<typeof Persistence>('persistence')?.recordAnchor(host as unknown as WarBottomSheet, body);
  const boundary = `${atStart}${atEnd}`;
  if (boundary === host.boundary) return;
  host.boundary = boundary;
  host.emit<WarBottomSheetBoundaryDetail>('scroll-boundary', {
    atStart,
    atEnd,
  });
}

/** Executes restoreAnchor for WarBottomSheet. */
export function restoreAnchor(host: BottomSheetHost): void {
  host.feature<typeof Persistence>('persistence')?.restoreAnchor(host as unknown as WarBottomSheet);
}
