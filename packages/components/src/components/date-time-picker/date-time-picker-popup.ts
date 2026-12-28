import { handleCloseKey } from './date-time-picker-keyboard-open.js';
import { isOpenBlocked } from './date-time-picker-form-state.js';
import type { OverlayCloseReason } from '../../controllers/overlay/overlay-controller.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { focusOnOpenTarget } from './date-time-picker-popup-position.js';
import { syncRefresh } from './date-time-picker-form-state.js';
import { getNative } from './date-time-picker-native-input.js';
import { getPanelModule } from './date-time-picker-panel-loader.js';
import { handleSettleIncompleteRange } from './date-time-picker-range-validation.js';


/** Handles onMedia callback for WarDateTimePicker. */
export function handleMedia(host: DateTimePickerHost): void {
  const next = host.mediaQuery?.matches === true;
  if (next === host.mobile) return;
  const before = host.resolvedVariant;
  host.mobile = next;
  if (host.resolvedVariant !== before) {
    closeOverlays(host);
    host.emit('variant-change', { variant: host.resolvedVariant });
  }
}

/** Handles onOverlayClose callback for WarDateTimePicker. */
export function handleOverlayClose(host: DateTimePickerHost, event: Event): void {
  if (event.target !== host) return;
  const reason = (event as CustomEvent<{ reason?: string }>).detail?.reason;
  if (host.open && reason !== undefined) {
    if (
      host.confirmDiscard &&
      host.commitMode === 'confirm' &&
      host.draft !== undefined &&
      (reason === 'outside-pointer' || reason === 'focus-leave')
    ) {
      host.discardAsk = true;
      host.requestUpdate();
      return;
    }
    if (reason === 'escape') host.openCause = 'escape';
    if (reason === 'escape' && !host.noReturnFocus) focusTrigger(host);
    host.open = false;
    host.draft = undefined;
  }
}

/** Handles discardConfirm callback for WarDateTimePicker. */
export function handleDiscardConfirm(host: DateTimePickerHost): void {
  host.discardAsk = false;
  host.draft = undefined;
  host.emit('discard-confirm', {});
  host.open = false;
}

/** Handles discardCancel callback for WarDateTimePicker. */
export function handleDiscardCancel(host: DateTimePickerHost): void {
  host.discardAsk = false;
  host.emit('discard-cancel', {});
  host.requestUpdate();
}

/** Executes popupMounted for WarDateTimePicker. */
export function handlePopupMounted(host: DateTimePickerHost): boolean {
  if (host.open) return true;
  if (host.mountStrategy === 'eager') return true;
  return host.mountStrategy === 'keep-mounted' && host.mountedOnce;
}

/** What had the focus when the popup opened, for `restoreFocus="opener"`. */
const openers = new WeakMap<DateTimePickerHost, HTMLElement>();

/** Notes the focused element before the popup takes the focus. */
function handleNoteOpener(host: DateTimePickerHost): void {
  let active = host.ownerDocument.activeElement;
  while (active?.shadowRoot?.activeElement)
    active = active.shadowRoot.activeElement;
  if (active instanceof HTMLElement && active !== host.ownerDocument.body)
    openers.set(host, active);
  else openers.delete(host);
}

/** Gives the focus back to the trigger, or to what `restoreFocus` names. */
export function focusTrigger(host: DateTimePickerHost): void {
  void host.updateComplete.then(() => {
    if (host.restoreFocus === 'none') return;
    const target =
      host.restoreFocus === 'end-input' ? '[data-end=end]' : '[part=trigger]';
    const opener =
      host.restoreFocus === 'opener' ? openers.get(host) : undefined;
    // A removed opener, or a field with no button, falls back to the input.
    const fallback =
      host.renderRoot.querySelector<HTMLElement>(target) ??
      host.renderRoot.querySelector<HTMLElement>('input');
    (opener?.isConnected ? opener : fallback)?.focus();
  });
}

/** Executes syncMedia for WarDateTimePicker. */
export function syncMedia(host: DateTimePickerHost): void {
  const query =
    host.mobileQuery ??
    `(max-width: ${Math.max(0, host.mobileBreakpoint - 1)}px)`;
  if (query === host.mediaKey && host.mediaQuery) return;
  host.mediaQuery?.removeEventListener('change', host.onMedia);
  host.mediaKey = query;
  host.mediaQuery =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(query)
      : undefined;
  host.mediaQuery?.addEventListener('change', host.onMedia);
  host.mobile = host.mediaQuery?.matches === true;
}

/** Executes reportOpen for WarDateTimePicker. */
export function handleReportOpen(host: DateTimePickerHost): void {
  if (host.open === host.wasOpen) {
    // Opened and closed again before a report: no cause to carry over.
    host.openCause = undefined;
    return;
  }
  // Reported with the panel in place, as listeners expect.
  if (host.open && !getPanelModule(host)) return;
  host.wasOpen = host.open;
  const reason = host.openCause;
  host.openCause = undefined;
  host.emit('open-change', reason ? { open: host.open, reason } : { open: host.open });
  if (host.open) host.mountedOnce = true;
  if (host.open) focusOnOpenTarget(host);
  else host.discardAsk = false;
  if (host.open && host.modalPopup)
    host.renderRoot
      .querySelector<HTMLElement>('[data-cell][tabindex="0"]')
      ?.focus();
}

/** Handles onConfirm callback for WarDateTimePicker. */
export function handleConfirm(host: DateTimePickerHost): void {
  if (host.editorMode)
    host.emit('editor-commit', { value: host.getPendingValue() });
  host.emit('accept', { value: host.getPendingValue() });
  if (host.draft !== undefined) host.applyWall(host.draft, 'selection');
  host.draft = undefined;
  host.editing = undefined;
  syncRefresh(host);
  host.hide({ reason: 'accept' });
}

/** Handles onCancel callback for WarDateTimePicker. */
export function handleCancel(host: DateTimePickerHost): void {
  if (host.editorMode)
    host.emit('editor-cancel', { value: host.getPendingValue() });
  host.emit('cancel', { value: host.getPendingValue() });
  host.draft = undefined;
  host.hide({ reason: 'cancel' });
}

/** Executes closeOverlays for WarDateTimePicker. */
export function closeOverlays(host: DateTimePickerHost): void {
  host.popup?.close('api');
  host.sheet?.close('api');
}

/** Executes syncOverlays for WarDateTimePicker. */
export function syncOverlays(host: DateTimePickerHost): void {
  const { popup, sheet } = host;
  // The overlays arrive with the panel; `open` stays set until then.
  if (!popup || !sheet) return;
  if (host.open && !popup.isOpen && !sheet.isOpen) handleNoteOpener(host);
  // A selection that closes the panel must not drop focus on the document.
  if (
    !host.open &&
    (popup.isOpen || sheet.isOpen) &&
    host.shadowRoot?.activeElement?.closest('[part=popup], [part=sheet]')
  )
    if (!host.noReturnFocus) focusTrigger(host);
  const wantPopup =
    host.open &&
    host.display === 'popup' &&
    !getNative(host) &&
    host.resolvedVariant === 'desktop';
  const wantSheet =
    host.open &&
    host.display === 'popup' &&
    !getNative(host) &&
    host.resolvedVariant === 'mobile';
  // A reason means hide() has already asked: the overlay must not ask again.
  const reason = host.closeReason as OverlayCloseReason | undefined;
  host.closeReason = undefined;
  if (wantPopup && !popup.isOpen) popup.open();
  if (!wantPopup && popup.isOpen) popup.close(reason ?? 'api', !!reason);
  if (wantSheet && !sheet.isOpen) sheet.open();
  if (!wantSheet && sheet.isOpen) sheet.close(reason ?? 'api', !!reason);
}

/** Executes show for WarDateTimePicker. */
export function handleShow(host: DateTimePickerHost): void {
  if (isOpenBlocked(host) || host.display === 'inline') return;
  if (!host.open && !host.emit('before-open', {}, { cancelable: true }))
    return;
  host.open = true;
}

/** Executes hide for WarDateTimePicker. */
export function handleHide(host: DateTimePickerHost, options: { commit?: boolean; reason?: string } = {}): void {
  if (
    host.open &&
    !host.emit(
      'before-close',
      { reason: options.reason ?? 'api' },
      { cancelable: true },
    )
  )
    return;
  if (options.commit === false) host.model?.revert();
  if (host.open) host.closeReason = options.reason ?? 'api';
  handleSettleIncompleteRange(host);
  host.open = false;
}

/** Executes close for WarDateTimePicker. */
export function close(host: DateTimePickerHost, reason = 'api'): void {
  host.hide({ reason });
}

/** Executes isOpen for WarDateTimePicker. */
export function isOpen(host: DateTimePickerHost): boolean {
  return host.open || host.display === 'inline';
}

/** Whether the focused element sits ahead of the first stop (a button at its limit). */
function isBefore(active: Element | null, first: HTMLElement | undefined) {
  return !!active && !!first && !!(active.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING);
}

/**
 * Handles Tab inside the popup. A modal or trapping popup wraps at both ends; in
 * date mode a popup that is neither closes when Tab moves past its last stop.
 */
export function handlePopupTrap(host: DateTimePickerHost, event: KeyboardEvent): void {
  if (handleCloseKey(host, event) || event.key !== 'Tab') return;
  const isDate = host.mode === 'date';
  const isWrapping = !!(host.focusTrap || (isDate && host.modalPopup));
  if (!isWrapping && !isDate) return;
  const popup = event.currentTarget as HTMLElement;
  const found = [
    ...popup.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), [tabindex="0"], [role=spinbutton]',
    ),
  ];
  // Days other than the focusable one are buttons the Tab key skips.
  const items = isDate ? found.filter((item) => item.tabIndex >= 0) : found;
  const first = items[0];
  const last = items.at(-1);
  const active = (host.renderRoot as ShadowRoot).activeElement;
  if (!isWrapping) {
    // Close once the browser has moved focus on: closing during the key press
    // hands focus back to the input first, and WebKit then stays there.
    if (!event.shiftKey && active && active === last)
      setTimeout(() => host.hide({ reason: 'blur' }));
  } else if (event.shiftKey && (active === first || !popup.contains(active) || isBefore(active, first))) {
    event.preventDefault();
    last?.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first?.focus();
  }
}

// Moved; kept public at this path.
export { handlePanelHost } from './date-time-picker-panel-host.js';
