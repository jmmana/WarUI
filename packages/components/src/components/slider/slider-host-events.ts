import type { SliderHost } from './slider-host.js';

/** Handles onHostPointerEnter event on the slider host. */
export function handleHostPointerEnter(host: SliderHost): void {
  if (!host.hovering) {
    host.hovering = true;
    host.syncHostAttrs();
  }
}

/** Handles onHostPointerLeave event on the slider host. */
export function handleHostPointerLeave(host: SliderHost): void {
  if (host.hovering) {
    host.hovering = false;
    host.syncHostAttrs();
  }
}

/** Handles onHostFocusIn event on the slider host. */
export function handleHostFocusIn(host: SliderHost, e: FocusEvent): void {
  const related = e.relatedTarget;
  if (
    related instanceof HTMLElement &&
    related !== host &&
    !host.contains(related)
  ) {
    host.previousFocusTarget = related;
  }
  if (!host.focused) {
    host.focused = true;
    host.syncHostAttrs();
  }
}

/** Handles onHostFocusOut event on the slider host. */
export function handleHostFocusOut(host: SliderHost, e: FocusEvent): void {
  const next = e.relatedTarget as Node | null;
  if (
    next &&
    (host.contains(next) ||
      host.shadowRoot?.contains(next) ||
      host.portalHostEl?.contains(next) ||
      host.portalShadowRoot?.contains(next))
  ) {
    return;
  }
  host.focused = false;
  host.focusVisible = false;
  host.syncHostAttrs();
}

/** Handles onDocumentVisibilityChange event on the slider host. */
export function handleDocumentVisibilityChange(host: SliderHost): void {
  if (
    typeof document !== 'undefined' &&
    !document.hidden &&
    !host.paused &&
    host.pendingIncrementalPatch
  ) {
    const pending = host.pendingIncrementalPatch;
    host.pendingIncrementalPatch = null;
    host.applyIncrementalUpdate(pending);
  }
}
