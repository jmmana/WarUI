import type { ToasterHost } from './toaster-host.js';
import type { WarToaster } from './war-toaster.js';

/** Executes hasFocusWithin for WarToaster. */
export function hasFocusWithin(host: ToasterHost): boolean {
  try {
    return !!host.shadowRoot?.activeElement;
  } catch {
    return false;
  }
}

/** Executes hasFocusable for WarToaster. */
export function hasFocusable(host: ToasterHost): boolean {
  return (
    (host.shadowRoot?.querySelectorAll('[part="toast"]').length ?? 0) > 0
  );
}

/** Executes focus for WarToaster. */
export function focus(host: ToasterHost): void {
  host.focusRegion();
}

/** Executes focusRegion for WarToaster. */
export function focusRegion(host: ToasterHost): boolean {
  const toasts = [
    ...(host.shadowRoot?.querySelectorAll('[part="toast"]') ?? []),
  ];
  const target = toasts
    .at(host.newestOnTop() ? 0 : -1)
    ?.querySelector<HTMLElement>('button, input');
  if (!target) return false;
  if (host.collapsed) host.collapsed = false;
  target.focus();
  host.dispatchEvent(
    new CustomEvent('war-toaster-region-focus', {
      bubbles: true,
      composed: true,
      detail: { label: host.regionLabel ?? null },
    }),
  );
  return true;
}

/** Executes newestOnTop for WarToaster. */
export function newestOnTop(host: ToasterHost): boolean {
  return host.stackOrder === 'auto'
    ? host.position.startsWith('top')
    : host.stackOrder === 'newest-top';
}

/** Executes pause for WarToaster. */
export function pause(host: ToasterHost, id: string, source: 'hover' | 'focus'): void {
  host.bound?.pause(host.pauseScope === 'region' ? undefined : id, source);
}

/** Executes resume for WarToaster. */
export function resume(host: ToasterHost, id: string, source: 'hover' | 'focus'): void {
  host.bound?.resume(host.pauseScope === 'region' ? undefined : id, source);
}

/** Executes onFocusIn for WarToaster. */
export function onFocusIn(host: ToasterHost, event: FocusEvent, id: string): void {
  const from = event.relatedTarget;
  if (from instanceof HTMLElement && from !== host) host.origin = from;
  if (!host.noPauseOnFocus) host.pause(id, 'focus');
}

/** Executes onFocusOut for WarToaster. */
export function onFocusOut(host: ToasterHost, event: FocusEvent, id: string): void {
  const toast = event.currentTarget as HTMLElement;
  // Moving between controls of one toast is not leaving it.
  if (toast.contains(event.relatedTarget as Node | null)) return;
  host.resume(id, 'focus');
}

/** Executes close for WarToaster. */
export function close(host: ToasterHost, id: string, reason: string, data?: unknown): void {
  const focused = host.shadowRoot?.activeElement;
  host.actionState.delete(id);
  host.bound?.dismiss(id, { reason, data });
  if (focused) host.origin?.focus();
}

/** Executes onArrow for WarToaster. */
export function onArrow(host: ToasterHost, event: KeyboardEvent): boolean {
  if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return false;
  if (event.composedPath()[0] instanceof HTMLInputElement) return false;
  const toasts = [
    ...host.shadowRoot!.querySelectorAll<HTMLElement>('[data-toast-id]'),
  ];
  const at = toasts.indexOf(event.currentTarget as HTMLElement);
  const next = toasts[at + (event.key === 'ArrowDown' ? 1 : -1)];
  event.preventDefault();
  next?.querySelector<HTMLElement>('button, input')?.focus();
  return true;
}

/** Executes focusAlerts for WarToaster. */
export function focusAlerts(host: ToasterHost): void {
  for (const toast of host.bound?.getSnapshot() ?? []) {
    if (
      toast.role !== 'alertdialog' ||
      toast.state === 'queued' ||
      host.focusedAlerts.has(toast.id)
    )
      continue;
    const target = host.shadowRoot?.querySelector<HTMLElement>(
      `[data-toast-id="${CSS.escape(toast.id)}"] button`,
    );
    if (!target) continue;
    host.focusedAlerts.add(toast.id);
    host.origin = host.ownerDocument.activeElement as HTMLElement;
    target.focus();
  }
}
