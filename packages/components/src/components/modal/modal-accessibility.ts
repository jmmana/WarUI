import type * as Actions from './features/actions.js';
import type * as Media from './features/media.js';
import { nothing } from 'lit';
import type { WarModalReason, WarModalOpenChangeDetail } from './modal-types.js';
import { focusable } from './modal-constants.js';
import type { ModalHost } from './modal-host.js';
import type { WarModal } from './war-modal.js';

/** Executes announce for WarModal. */
export function announce(host: ModalHost, open: boolean, reason: WarModalReason, returnValue: string,): void {
  host.emit<WarModalOpenChangeDetail>('open-change', {
    open,
    reason,
    returnValue,
  });
  const name = host.heading || host.label;
  host.log = [
    ...host.log.slice(-49),
    { type: open ? 'open' : `close:${reason}`, at: host.now() },
  ];
  if (open) host.stats.opens++;
  else host.stats.closes[reason] = (host.stats.closes[reason] ?? 0) + 1;
  const change = host.text(open ? 'opened' : 'closed', { name });
  host.note(change);
  host.say(change);
  if (!open) {
    host.cue = false;
    host.errors = [];
    host.discarding = false;
    host.typed = '';
    host.failure = undefined;
    if (host.never) host.remember();
    if (host.resetOnClose)
      for (const form of host.querySelectorAll('form')) form.reset();
    host.settle(reason, returnValue);
  }
}

/** Executes stops for WarModal. */
export function stops(host: ModalHost): HTMLElement[] {
  const found: HTMLElement[] = [];
  const visit = (node: Element): void => {
    if (node instanceof HTMLSlotElement) {
      for (const child of node.assignedElements({ flatten: true }))
        visit(child);
      return;
    }
    const delegates = node.shadowRoot?.delegatesFocus;
    if (node.matches(focusable) || delegates) found.push(node as HTMLElement);
    // Components such as war-button keep their control inside a shadow root.
    const inner = delegates ? undefined : node.shadowRoot;
    for (const child of (inner ?? node).children) visit(child);
  };
  const dialog = host.dialog;
  if (dialog) visit(dialog);
  return found;
}

/** Executes say for WarModal. */
export function say(host: ModalHost, message: string): void {
  if (host.announcements === 'off') return;
  (host.announcements === 'assertive' ? host.alerts : host.live).announce(
    message,
  );
}

/** Executes focus for WarModal. */
export function focus(host: ModalHost, options?: FocusOptions): void {
  const stops = host.stops();
  (
    stops.find((item) => item.getRootNode() !== host.shadowRoot) ??
    stops[0] ??
    host.dialog
  )?.focus(options);
}

/** Executes keymap for WarModal. */
export function keymap(host: ModalHost): Record<string, string> {
  return {
    Escape: host.noEscape ? 'nothing' : 'close',
    Tab: 'next control',
    'Shift+Tab': 'previous control',
    ...(host.defaultAction ? { Enter: host.defaultAction } : {}),
    ...(host.movable || host.resizable
      ? { Arrows: 'move or resize on the handle' }
      : {}),
    ...host.shortcuts,
  };
}

/** Executes describe for WarModal. */
export function describe(host: ModalHost): string {
  const actions = [
    ...host.buttons.map((button) => button.label),
    ...[...host.querySelectorAll(':scope > [slot="footer"]')].map(
      (node) => node.textContent?.trim() ?? '',
    ),
  ].filter(Boolean);
  const body = [...host.childNodes]
    .filter((node) => !(node instanceof Element && node.slot))
    .map((node) => node.textContent?.trim())
    .filter(Boolean)
    .join(' ');
  return [
    host.heading || host.label,
    host.subtitle,
    host.textAlternative || body,
    actions.length ? `Actions: ${actions.join(', ')}` : '',
  ]
    .filter(Boolean)
    .join('. ');
}

/** Executes describeChanges for WarModal. */
export function describeChanges(host: ModalHost): string[] {
  return [...host.changes];
}

/** Executes note for WarModal. */
export function note(host: ModalHost, change: string): void {
  host.changes = [...host.changes.slice(-19), change];
}

/** Executes now for WarModal. */
export function now(host: ModalHost): number {
  return host.clock?.() ?? Date.now();
}

/** Executes eventLog for WarModal. */
export function eventLog(host: ModalHost): { type: string; at: number }[] {
  return [...host.log];
}

/** Executes diagnostics for WarModal. */
export function diagnostics(host: ModalHost) {
  return {
    renders: host.renders,
    lastRenderMs: host.renderTime,
    budgetMs: 16,
    warnings: [
      ...(host.heading || host.label ? [] : ['missing accessible name']),
      ...(host.renderTime > 16 ? ['render over budget'] : []),
    ],
  };
}

/** Executes getStats for WarModal. */
export function getStats(host: ModalHost): { opens: number; closes: Record<string, number> } {
  return { opens: host.stats.opens, closes: { ...host.stats.closes } };
}

/** Executes resetStats for WarModal. */
export function resetStats(host: ModalHost): void {
  host.stats = { opens: 0, closes: {} };
}

/** Executes getState for WarModal. */
export function getState(host: ModalHost) {
  return {
    open: host.open,
    busy: host.busy,
    loading: host.loading,
    dirty: host.dirty,
    view: host.view,
    step: host.step,
    mediaIndex: host.mediaIndex,
    depth: Number(host.dataset.depth ?? 0),
    errors: host.errors.map((error) => error.message),
    failed: host.failure !== undefined,
  };
}

/** Handles onKeyDown callback for WarModal. */
export function onKeyDown(host: ModalHost, event: KeyboardEvent): void {
  if (event.defaultPrevented || host.handled.has(event)) return;
  host.handled.add(event);
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    if (host.tip) {
      host.tip = '';
      host.requestUpdate();
    } else if (!host.noEscape) host.dismiss('escape');
    return;
  }
  if (
    host.feature<typeof Actions>('actions')?.runShortcut(host as unknown as WarModal, event) ||
    host.rove(event)
  )
    return;
  if (host.feature<typeof Media>('media')?.onKeyDown(host as unknown as WarModal, event)) return;
  const origin = event.composedPath()[0] as HTMLElement;
  if (
    event.key === 'Enter' &&
    host.defaultAction &&
    !origin.matches?.('button, a, textarea, [contenteditable="true"]')
  ) {
    const button = host.buttons.find((b) => b.value === host.defaultAction);
    // Destructive actions are never run implicitly.
    if (button?.variant === 'danger') return;
    event.preventDefault();
    host.activate(host.defaultAction);
  }
}

/** Executes rove for WarModal. */
export function rove(host: ModalHost, event: KeyboardEvent): boolean {
  const step = ['ArrowRight', 'ArrowDown'].includes(event.key)
    ? 1
    : ['ArrowLeft', 'ArrowUp'].includes(event.key)
      ? -1
      : 0;
  const origin = event.composedPath()[0] as HTMLElement;
  const group = origin.closest?.('[data-war-group]');
  if (!step || !group) return false;
  const items = [...group.querySelectorAll<HTMLElement>(focusable)].filter(
    (item) => !item.closest('[hidden]') && !item.hasAttribute('disabled'),
  );
  const flip =
    host.direction === 'rtl' &&
    (event.key === 'ArrowLeft' || event.key === 'ArrowRight');
  const next =
    (items.indexOf(origin) + (flip ? -step : step) + items.length) %
    items.length;
  event.preventDefault();
  items[next]?.focus();
  return true;
}

/** Handles onInvalid callback for WarModal. */
export function onInvalid(host: ModalHost, event: Event): void {
  const field = event.target as HTMLInputElement;
  if (host.errors.some((error) => error.field === field)) return;
  const first = !host.errors.length;
  const label = field.labels?.[0]?.textContent?.trim() || field.name;
  host.errors = [
    ...host.errors,
    { field, message: `${label}: ${field.validationMessage}` },
  ];
  if (first) {
    queueMicrotask(() => {
      host.say(host.text('errors', { count: host.errors.length }));
      if (!host.noFocusOnError) host.errors[0]?.field.focus();
      host.requestUpdate();
    });
  }
}
