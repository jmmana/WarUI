/**
 * Moves focus to `focus-fallback` when a focused button becomes disabled or is
 * removed. Loaded by `focus-fallback`.
 */
import type { WarFeatureController } from '../../../base/features.js';
import type { WarButton } from '../war-button.js';

/** Tracks focus inside the button and hands it over on disable or removal. */
export function createController(host: WarButton): WarFeatureController {
  let hadFocus = host.matches(':focus-within');
  const handleFocusChange = (event: Event) => {
    hadFocus = event.type === 'focusin';
  };
  host.addEventListener('focusin', handleFocusChange);
  host.addEventListener('focusout', handleFocusChange);
  return {
    updated(changed) {
      if (!changed.has('disabled') || !host.disabled) return;
      if (!host.focusFallback || !hadFocus) return;
      hadFocus = false;
      host.ownerDocument.getElementById(host.focusFallback)?.focus();
    },
    hostDisconnected() {
      const root = host.ownerDocument;
      const id = hadFocus ? host.focusFallback : undefined;
      hadFocus = false;
      if (id) queueMicrotask(() => root.getElementById(id)?.focus());
    },
  };
}
