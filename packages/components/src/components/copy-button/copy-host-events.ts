import type { CopyButtonHost } from './copy-button-host.js';
import { type ResolvedCopyTheme, resolveCopyTheme } from './copy-theming.js';
import { syncStates } from './copy-feedback-state.js';

/** Computes emptyContent for WarCopyButton. */
export function getEmptyContent(host: CopyButtonHost): string {
  return host.emptyMessage;
}
/** Updates emptyContent on WarCopyButton. */
export function setEmptyContent(host: CopyButtonHost, value: string): void {
  host.emptyMessage = value;
}
/** Handles a click on the copy button. */
export function handleCopyClick(host: CopyButtonHost): void {
  const base = host.renderRoot?.querySelector<HTMLElement>('[part=base]');
  if (base) return base.click();
  // Not painted yet (theme code on its way): copy at once, inside the same gesture.
  if (host.isConnected && !host.hasUpdated) void host.copy();
}
/** Executes focus for WarCopyButton. */
export function focus(host: CopyButtonHost, options?: FocusOptions): void {
  const target =
    host.renderRoot?.querySelector<HTMLElement>('[part=base]') ??
    host.renderRoot?.querySelector<HTMLElement>('[part=item-button]');
  if (target && host.isConnected) {
    host.pendingFocus = undefined;
    try {
      target.focus(options);
    } catch {
      // ignore detached focus errors
    }
    return;
  }
  if (host.isConnected) {
    host.pendingFocus = options ?? {};
  }
}
/** Handles onHostPointerEnter callback for WarCopyButton. */
export function handleHostPointerEnter(host: CopyButtonHost): void {
  host.hovered = true;
  syncStates(host);
}
/** Handles onHostPointerLeave callback for WarCopyButton. */
export function handleHostPointerLeave(host: CopyButtonHost): void {
  host.hovered = false;
  syncStates(host);
}
/** Handles onHostFocusIn callback for WarCopyButton. */
export function handleHostFocusIn(host: CopyButtonHost): void {
  host.focused = true;
  syncStates(host);
}
/** Handles onHostFocusOut callback for WarCopyButton. */
export function handleHostFocusOut(host: CopyButtonHost, event: FocusEvent): void {
  const next = event.relatedTarget;
  host.focused = next instanceof Node && host.contains(next);
  syncStates(host);
}
/** Computes resolvedTheme for WarCopyButton. */
export function getResolvedTheme(host: CopyButtonHost): ResolvedCopyTheme {
  const prefersDark =
    host.ownerDocument.defaultView?.matchMedia?.('(prefers-color-scheme: dark)')
      .matches ?? false;
  return resolveCopyTheme(host, host.theme, prefersDark);
}
/** Restores focus to the button when it still holds it. */
export function applyFocusRestore(host: CopyButtonHost): void {
  const doc = host.ownerDocument;
  const active = doc?.activeElement;
  let shadowActive: Element | null = null;
  try {
    shadowActive = host.shadowRoot?.activeElement ?? null;
  } catch {
    shadowActive = null;
  }
  if (active === host || shadowActive) {
    if (host.previousFocus?.isConnected) {
      host.previousFocus.focus();
    }
  }
}
