import type * as Actions from './features/actions.js';
import type { AlertHost } from './alert-host.js';
import type { WarAlert } from './war-alert.js';
import './alert-visibility.js';

/** Executes reannounce for WarAlert. */
export function applyReannounce(host: AlertHost): void {
  const live = host.renderRoot.querySelector('[data-announce]');
  if (!live) return;
  live.setAttribute('aria-live', 'polite');
  host.announceCount += 1;
  const text = [
    host.statusText,
    host.heading,
    host.description,
    host.textContent,
  ]
    .map((value) => value?.trim())
    .filter(Boolean)
    .join('. ');
  live.textContent = '';
  queueMicrotask(() => {
    live.textContent = host.announceCount % 2 ? text : `${text}\u00a0`;
  });
}

/** Executes getAccessibilitySnapshot for WarAlert. */
export function getAccessibilitySnapshot(host: AlertHost): { role: string; name: string; description: string; politeness: string; focusable: string[]; } {
  const message = host.renderRoot.querySelector('[part="message"]');
  return {
    role: message?.getAttribute('role') ?? '',
    name: host.getAttribute('aria-label') ?? host.heading,
    description: host.description,
    politeness: message?.getAttribute('aria-live') ?? '',
    focusable: host.focusables().map(
      (element) =>
        element.getAttribute('aria-label') ??
        element.getAttribute('data-id') ??
        element.textContent?.trim() ??
        element.localName,
    ),
  };
}

/** Executes focusables for WarAlert. */
export function getFocusables(host: AlertHost): HTMLElement[] {
  return [
    ...host.renderRoot.querySelectorAll<HTMLElement>(
      'button:not(:disabled), a[href], input:not(:disabled)',
    ),
    ...host.querySelectorAll<HTMLElement>(
      'button:not(:disabled), a[href], input:not(:disabled)',
    ),
  ];
}

/** Handles onKeyDown callback for WarAlert. */
export function handleKeyDown(host: AlertHost, event: KeyboardEvent): void {
  if (event.isComposing || host.composing) return;
  if (event.key === 'Escape') {
    if (host.confirming) host.confirming = undefined;
    else if (host.overflowOpen) host.overflowOpen = false;
    else if (host.closeOnEscape) host.dismiss();
    else return;
    event.stopPropagation();
    return;
  }
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const origin = event.composedPath()[0];
  if (origin instanceof HTMLInputElement) return;
  host.feature<typeof Actions>('actions')?.shortcut(host as unknown as WarAlert, event);
}

/** Handles onCompositionStart callback for WarAlert. */
export function handleCompositionStart(host: AlertHost): void {
  host.composing = true;
}

/** Handles onCompositionEnd callback for WarAlert. */
export function handleCompositionEnd(host: AlertHost): void {
  host.composing = false;
  if (host.pendingClose) {
    host.pendingClose = false;
    host.dismiss();
  }
}

/** Executes focusOnOpen for WarAlert. @exception default-path */
export function focusOnOpen(host: AlertHost): void {
  const active = host.ownerDocument.activeElement;
  host.returnFocus = active instanceof HTMLElement ? active : null;
  if (!host.autoFocus) return;
  void host.updateComplete.then(() => {
    const list = host.focusables();
    const wanted = list.find(
      (element) => element.dataset.id === host.initialFocus,
    );
    const target = wanted ?? list[0];
    if (target) target.focus();
    else {
      host.tabIndex = -1;
      host.focus();
    }
  });
}

/** Executes focusOnClose for WarAlert. */
export function focusOnClose(host: AlertHost): void {
  const inside =
    Boolean(host.shadowRoot?.activeElement) ||
    host.contains(host.ownerDocument.activeElement);
  if (!host.restoreFocus || !inside) return;
  const target = host.returnFocus?.isConnected
    ? host.returnFocus
    : host.ownerDocument.body;
  target.focus();
}
