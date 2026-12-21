import type { OverlayCloseReason } from '../../controllers/overlay/overlay-controller.js';
import { dayPeriods } from '@warlockcode/warui-core/datetime/format';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import type { TimeParts } from './time-panel.js';
import { getStepMinutes, handleTimeBlocked } from './date-time-picker-time-limits.js';
import { getFormatLocale, handleMeridiemLabelsValid } from './date-time-picker-locale.js';
import { focusOnOpenTarget } from './date-time-picker-popup-position.js';
import { syncRefresh } from './date-time-picker-form-state.js';
import { getNative } from './date-time-picker-native-input.js';
import { handleSettleIncompleteRange } from './date-time-picker-range-validation.js';

import { getPanelOptions, getWallTimeParts } from './date-time-picker-panel-options.js';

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

/** Executes focusTrigger for WarDateTimePicker. */
export function focusTrigger(host: DateTimePickerHost): void {
  void host.updateComplete.then(() => {
    if (host.restoreFocus === 'none') return;
    const target =
      host.restoreFocus === 'end-input' ? '[data-end=end]' : '[part=trigger]';
    host.renderRoot.querySelector<HTMLElement>(target)?.focus();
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

/** Executes panelHost for WarDateTimePicker. */
export function handlePanelHost(host: DateTimePickerHost) {
  return {
    get root() {
      return null;
    },
    hostElement: host as HTMLElement,
    parts: () => getWallTimeParts(host),
    hourCycle: () => (host.hourCycle === 'h12' ? 'h12' : 'h23'),
    withSeconds: () => host.withSeconds,
    steps: () => ({
      hour: Math.max(1, host.hourStep),
      minute: Math.max(1, getStepMinutes(host) ?? 1),
      second: Math.max(1, host.secondStep),
    }),
    locked: () => host.locked,
    periods: () =>
      dayPeriods(
        getFormatLocale(host),
        handleMeridiemLabelsValid(host)
          ? (host.dayPeriodLabels ?? host.meridiemLabels)
          : undefined,
      ),
    blocked: (unit: 'hour' | 'minute' | 'second', value: number) =>
      handleTimeBlocked(host, unit, value),
    pick: (part: 'hour' | 'minute' | 'second', value: number) => {
      host.pickTime(part, value);
    },
    pickParts: (parts: TimeParts) => {
      host.pickTime('hour', parts.hour, parts);
    },
    digits: (text: string) => host.getDigits(text),
    t: (key: string, fallback: string, values?: Record<string, string>) =>
      host.getUi(key, fallback, values),
    emit: (name: string, detail: unknown) => {
      if (name === 'input-mode-change')
        host.clockInputMode = (
          detail as { inputMode: 'clock' | 'text' }
        ).inputMode;
      host.emit(name, detail);
    },
    update: () => {
      host.requestUpdate();
    },
    options: () => getPanelOptions(host),
  };
}

/** Executes reportOpen for WarDateTimePicker. */
export function handleReportOpen(host: DateTimePickerHost): void {
  if (host.open === host.wasOpen) return;
  host.wasOpen = host.open;
  host.emit('open-change', { open: host.open });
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
  host.closeReason = 'accept';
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
  host.closeReason = 'cancel';
  host.draft = undefined;
  host.hide({ reason: 'cancel' });
}

/** Executes closeOverlays for WarDateTimePicker. */
export function closeOverlays(host: DateTimePickerHost): void {
  host.popup.close('api');
  host.sheet.close('api');
}

/** Executes syncOverlays for WarDateTimePicker. */
export function syncOverlays(host: DateTimePickerHost): void {
  // A selection that closes the panel must not drop focus on the document.
  if (
    !host.open &&
    (host.popup.isOpen || host.sheet.isOpen) &&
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
  if (wantPopup && !host.popup.isOpen) host.popup.open();
  if (!wantPopup && host.popup.isOpen) {
    host.popup.close(
      (host.closeReason as OverlayCloseReason | undefined) ?? 'api',
    );
    host.closeReason = undefined;
  }
  if (wantSheet && !host.sheet.isOpen) host.sheet.open();
  if (!wantSheet && host.sheet.isOpen) host.sheet.close('api');
}

/** Executes show for WarDateTimePicker. */
export function handleShow(host: DateTimePickerHost): void {
  if (host.locked || host.display === 'inline') return;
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
  host.closeReason = options.reason ?? 'api';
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

/** Handles onPopupTrap callback for WarDateTimePicker. */
export function handlePopupTrap(host: DateTimePickerHost, event: KeyboardEvent): void {
  if (!host.focusTrap || event.key !== 'Tab') return;
  const popup = event.currentTarget as HTMLElement;
  const items = [
    ...popup.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), [tabindex="0"], [role=spinbutton]',
    ),
  ];
  const first = items[0];
  const last = items.at(-1);
  const active = (host.renderRoot as ShadowRoot).activeElement;
  if (event.shiftKey && (active === first || !popup.contains(active))) {
    event.preventDefault();
    last?.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first?.focus();
  }
}
