import { TYPEAHEAD_RESET_MS } from './fab-constants.js';
import { typeaheadIndex } from './fab-dial.js';
import type { FabHost } from './fab-host.js';
import { applyStates } from './fab-appearance.js';
import { applyOpenRequest } from './fab-open-state.js';

/** Executes typeaheadFocus for WarFab. */
export function focusTypeaheadMatch(host: FabHost, key: string, buttons: HTMLElement[], from: number) {
  clearTimeout(host.typeaheadTimer);
  host.typeahead += key;
  host.typeaheadTimer = setTimeout(
    () => (host.typeahead = ''),
    TYPEAHEAD_RESET_MS,
  );
  const labels = buttons.map(
    (button) => button.getAttribute('aria-label') ?? '',
  );
  buttons[typeaheadIndex(labels, host.typeahead, from)]?.focus();
}

/** Executes focus for WarFab. */
export function focus(host: FabHost, options?: FocusOptions): void {
  host.baseElement?.focus(options);
}

/** Executes blur for WarFab. */
export function handleBlur(host: FabHost): void {
  (host.shadowRoot?.activeElement as HTMLElement | null)?.blur();
}

/** Executes returnFocus for WarFab. */
export function focusBaseElement(host: FabHost): void {
  const base = host.baseElement;
  if (!base || !host.shadowRoot?.activeElement) return;
  host.isSuppressFocusOpen = true;
  base.focus();
  host.isSuppressFocusOpen = false;
}

/** Handles handleHostFocusIn callback for WarFab. */
export function handleHostFocusIn(host: FabHost): void {
  host.isFocusedWithin = true;
  applyStates(host);
  if (
    host.isSuppressFocusOpen ||
    !host.triggers.has('focus') ||
    host.shadowRoot?.activeElement !== host.baseElement
  )
    return;
  if (applyOpenRequest(host, true, 'focus')) host.isHintOpen = true;
}

/** Handles handleHostFocusOut callback for WarFab. */
export function handleHostFocusOut(host: FabHost, event: FocusEvent): void {
  const next = event.relatedTarget as Node | null;
  host.isFocusedWithin = false;
  applyStates(host);
  if (
    next &&
    next !== host &&
    !host.contains(next) &&
    !host.shadowRoot?.contains(next)
  )
    applyOpenRequest(host, false, 'blur');
}

/** Executes focusAfterUpdate for WarFab. */
export function focusAfterUpdate(host: FabHost, find: () => HTMLElement | undefined): void {
  host.pendingFocus = find;
  host.requestUpdate();
}
