import type { WarTextAreaFullscreenDetail } from './text-area-event-types.js';
import { focusTextarea } from './text-area-selection.js';
import { syncGutterHeights } from './text-area-layout-sizing.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Opens the expanded fullscreen focus editor dialog. */
export function openFullscreen(host: WarTextAreaHost): void {
  if (host.disabled || host.fullscreenOpen) return;
  const active = host.shadowRoot?.activeElement;
  const fsBtn = host.shadowRoot?.querySelector('[part="fullscreen-button"]');
  host.fullscreenReturnTarget =
    active && fsBtn && active === fsBtn ? 'button' : 'textarea';
  host.fullscreenOpen = true;
  host.emit<WarTextAreaFullscreenDetail>('text-area-fullscreen', {
    open: true,
  });
  void host.updateComplete.then(() => {
    if (host.isConnected && host.fullscreenOpen) {
      focusTextarea(host, undefined, false);
      syncGutterHeights(host);
    }
  });
}

/** Closes the expanded fullscreen editor dialog and restores focus. */
export function closeFullscreen(host: WarTextAreaHost): void {
  if (!host.fullscreenOpen) return;
  const returnTarget = host.fullscreenReturnTarget;
  host.fullscreenReturnTarget = null;
  host.fullscreenOpen = false;
  host.emit<WarTextAreaFullscreenDetail>('text-area-fullscreen', {
    open: false,
  });
  void host.updateComplete.then(() => {
    if (!host.isConnected) return;
    if (returnTarget === 'button') {
      const fsBtn = host.shadowRoot?.querySelector<HTMLButtonElement>(
        '[part="fullscreen-button"]',
      );
      if (fsBtn) {
        fsBtn.focus();
        return;
      }
    }
    focusTextarea(host, undefined, false);
  });
}

/** Toggles fullscreen editor mode and returns the new open state. */
export function toggleFullscreen(host: WarTextAreaHost): boolean {
  if (host.fullscreenOpen) {
    host.closeFullscreen();
    return false;
  }
  host.openFullscreen();
  return host.fullscreenOpen;
}

/** Handle fullscreen dialog key down for the text area. */
export function handleFullscreenDialogKeyDown(
  host: WarTextAreaHost,
  event: KeyboardEvent,
): void {
  if (!host.fullscreenOpen) return;
  if (event.key === 'Escape') {
    if (
      host.findOpen ||
      host.emojiPickerOpen ||
      host.isSnippetsMenuOpen ||
      host.isMentionOpen
    ) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    host.closeFullscreen();
    return;
  }
  if (event.key === 'Tab') {
    const container =
      host.shadowRoot?.querySelector<HTMLElement>('[part="container"]');
    if (!container) return;
    const focusables = Array.from(
      container.querySelectorAll<HTMLElement>(
        'button:not([disabled]), textarea:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((el) => el.offsetParent !== null || el === host.textareaElement);
    if (focusables.length < 2) return;
    const active = host.shadowRoot?.activeElement as HTMLElement | null;
    const first = focusables[0]!;
    const last = focusables.at(-1)!;
    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }
}
