import type { SplitButtonHost } from './split-button-host.js';
import type { WarSplitButton } from './war-split-button.js';

/** Computes primaryButton for WarSplitButton. */
export function primaryButton(host: SplitButtonHost): HTMLButtonElement | null {
  return host.renderRoot.querySelector('[part="primary-button"]');
}

/** Computes triggerButton for WarSplitButton. */
export function triggerButton(host: SplitButtonHost): HTMLButtonElement | null {
  return host.renderRoot.querySelector('[part~="trigger-button"]');
}

/** Executes focusPrimary for WarSplitButton. */
export function focusPrimary(host: SplitButtonHost): void {
  (host.primaryButton ?? host.triggerButton)?.focus();
}

/** Executes focusTrigger for WarSplitButton. */
export function focusTrigger(host: SplitButtonHost): void {
  (host.triggerButton ?? host.primaryButton)?.focus();
}

/** Executes focus for WarSplitButton. */
export function focus(host: SplitButtonHost, options?: FocusOptions): void {
  (host.primaryButton ?? host.triggerButton)?.focus(options);
}

/** Handles keys callback for WarSplitButton. */
export function keys(host: SplitButtonHost, event: KeyboardEvent): void {
  if (!host.keyboardMenu || host.mode === 'button-only') return;
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  if (event.altKey && !host.allowAltArrowOpen) return;
  event.preventDefault();
  host.initialFocus = event.key === 'ArrowUp' ? 'last' : 'first';
  void host.show('keyboard');
}
