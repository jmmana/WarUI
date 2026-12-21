import type { ButtonGroupHost } from './button-group-host.js';
import { isSafeHref } from './group-behaviour.js';
import { getDetailOf, focusButton, getButtonAt } from './button-group-button-lookup.js';
import { openRepeat } from './button-group-undo-repeat.js';
import { getActiveClock } from './button-group-metrics.js';
import { syncStates } from './button-group-theme-sync.js';
import { getT } from './button-group-locale-formatting.js';
import { buttonValue, isLink } from './button-group-value-queries.js';
import { isBlocked } from './button-group-mixed-selection.js';
import { handleArrowKey } from './button-group-roving-keyboard.js';

/** Computes pressedValues for WarButtonGroup. */
export function getPressedValues(host: ButtonGroupHost): readonly unknown[] {
  if (host.mode !== 'action') return [];
  return host
    .buttons()
    .filter(
      (button) =>
        !isLink(host, button) &&
        button.hasAttribute('pressed') &&
        button.getAttribute('pressed') !== 'false',
    )
    .map((button) => buttonValue(host, button));
}
/** Executes setLoading for WarButtonGroup. */
export function setLoading(
  host: ButtonGroupHost,
  target: HTMLElement | number,
  loading = true,
): boolean {
  const buttons = host.buttons();
  const button =
    typeof target === 'number'
      ? buttons[target]
      : buttons.find((item) => item === target);
  if (!button) return false;
  if (button.hasAttribute('loading') === loading) return true;
  button.toggleAttribute('loading', loading);
  host.emit('loading-change', { ...getDetailOf(host, button), loading });
  return true;
}
/** Executes scheduleTip for WarButtonGroup. */
export function syncTip(
  host: ButtonGroupHost,
  button: HTMLElement,
  delay: number,
): void {
  getActiveClock(host).clearTimeout(host.tipTimer);
  const text = button.getAttribute('tooltip')?.trim().slice(0, 500) ?? '';
  if (!text && !host.hasTooltipContent) {
    closeTip(host);
    return;
  }
  host.tipButton = button;
  const show = (): void => {
    host.layoutReadCount += 1;
    const wrap = host.shadowRoot
      ?.querySelector('.wrap')
      ?.getBoundingClientRect();
    const box = button.getBoundingClientRect();
    host.tip = {
      text,
      x: box.left - (wrap?.left ?? 0) + box.width / 2,
      y: box.top - (wrap?.top ?? 0),
    };
  };
  if (delay <= 0) show();
  else host.tipTimer = getActiveClock(host).setTimeout(show, delay);
}
/** Executes hideTip for WarButtonGroup. */
export function closeTip(host: ButtonGroupHost): void {
  getActiveClock(host).clearTimeout(host.tipTimer);
  host.tipButton = undefined;
  if (host.tip) host.tip = null;
}
/** Handles onInteraction callback for WarButtonGroup. */
export function handleInteraction(host: ButtonGroupHost, event: Event): void {
  const button = getButtonAt(host, event);
  switch (event.type) {
    case 'pointerover':
      handlePointerDisabled(host, button, event);
      break;
    case 'pointerout': {
      computeNext(event, host);
      break;
    }
    case 'focusin':
      host.stateFocused = true;
      syncStates(host);
      if (button) {
        host.lastFocusedButton = button;
        if (host.showOnFocus) syncTip(host, button, 0);
      }
      break;
    case 'focusout': {
      const next = (event as FocusEvent).relatedTarget;
      host.stateFocused =
        next instanceof Node &&
        (host.contains(next) || Boolean(host.shadowRoot?.contains(next)));
      syncStates(host);
      closeTip(host);
      host.repeating?.stop();
      break;
    }
    case 'pointerdown':
      applyHideTip(host, button, event);
      break;
    case 'keydown': {
      const keyEvent = event as KeyboardEvent;
      if (keyEvent.key === 'Escape' && host.tip) closeTip(host);
      else if (button && keyEvent.key === ' ' && !keyEvent.repeat) {
        openRepeat(host, button);
      } else if (button && !host.openMenu && !host.confirming) {
        handleArrowKey(host, button, keyEvent);
      }
      break;
    }
    case 'keyup':
      if ((event as KeyboardEvent).key === ' ') host.repeating?.stop();
      break;
    case 'contextmenu':
      if (host.repeating) event.preventDefault();
      break;
  }
}
/** Handles pointer disabled for onInteraction. */
function handlePointerDisabled(host: ButtonGroupHost, button: HTMLElement | undefined, event: Event) {
  if (!host.pointerDisabled &&
    button &&
    (event as PointerEvent).pointerType !== 'touch') {
    syncTip(host, button, host.tooltipDelay);
  }
}

/** Applies hide tip for onInteraction. */
function applyHideTip(host: ButtonGroupHost, button: HTMLElement | undefined, event: Event) {
  closeTip(host);
  if (!host.pointerDisabled &&
    button &&
    ((event as PointerEvent).button ?? 0) === 0) {
    openRepeat(host, button);
  }
}

/** Computes next for onInteraction. */
function computeNext(event: Event, host: ButtonGroupHost) {
  const next = (event as PointerEvent).relatedTarget;
  const tipEl = host.shadowRoot?.querySelector('[part="tooltip"]');
  if (!(
    next instanceof Node &&
    (host.tipButton?.contains(next) || tipEl?.contains(next))
  )) {
    closeTip(host);
  }
}

/** Handles onCapture callback for WarButtonGroup. */
export function handleCapture(host: ButtonGroupHost, event: MouseEvent): void {
  const button = getButtonAt(host, event);
  if (!button) return;
  const stop = (): void => {
    event.preventDefault();
    event.stopImmediatePropagation();
  };
  if (isLink(host, button) && !isSafeHref(button.getAttribute('href'))) {
    stop();
    return;
  }
  if (host.suppress === button && !host.ticking) {
    host.suppress = undefined;
    stop();
    return;
  }
  if (host.disabled || host.disabledByForm) {
    stop();
    return;
  }
  if (host.readOnly) {
    stop();
    host.emit('blocked', { ...getDetailOf(host, button), reason: 'readonly' });
    return;
  }
  if (isBlocked(host, button)) return;
  if (button.hasAttribute('confirm') && host.confirmed !== button) {
    stop();
    host.ask(button);
  }
}
/** Executes ask for WarButtonGroup. */
export function handleAsk(host: ButtonGroupHost, button: HTMLElement): void {
  if (host.confirming?.button === button) return;
  if (
    !host.emit(
      'confirm',
      { state: 'ask', ...getDetailOf(host, button) },
      { cancelable: true },
    )
  )
    return;
  host.hideMenu();
  closeTip(host);
  host.confirmDisposer?.();
  const doc = host.ownerDocument;
  const outside = (event: Event): void => {
    if (!event.composedPath().includes(host)) handleCancelConfirm(host, false);
  };
  doc.addEventListener('pointerdown', outside, true);
  host.confirmDisposer = () =>
    doc.removeEventListener('pointerdown', outside, true);
  host.confirming = {
    button,
    message:
      button.getAttribute('confirm')?.trim() || getT(host, 'confirmQuestion'),
    accept:
      button.getAttribute('confirm-label')?.trim() || getT(host, 'confirmYes'),
  };
  host.announce(
    host.localize.message('buttonGroupConfirmOpened', {
      message: host.confirming.message,
    }),
    { level: 'verbose' },
  );
  host.focusConfirm = true;
}
/** Executes closeConfirm for WarButtonGroup. */
export function closeConfirm(host: ButtonGroupHost): HTMLElement | undefined {
  host.confirmDisposer?.();
  host.confirmDisposer = undefined;
  const button = host.confirming?.button;
  host.confirming = null;
  return button;
}
/** Executes cancelConfirm for WarButtonGroup. */
export function handleCancelConfirm(
  host: ButtonGroupHost,
  restoreFocus = true,
): void {
  const button = closeConfirm(host);
  if (!button) return;
  host.emit('confirm', { state: 'cancel', ...getDetailOf(host, button) });
  if (restoreFocus) focusButton(host, button);
}
/** Handles onAccept callback for WarButtonGroup. */
export function handleAccept(host: ButtonGroupHost): void {
  const button = closeConfirm(host);
  if (!button) return;
  host.emit('confirm', { state: 'accept', ...getDetailOf(host, button) });
  host.confirmed = button;
  try {
    button.click();
  } finally {
    host.confirmed = undefined;
  }
  focusButton(host, button);
}
/** Handles onConfirmKey callback for WarButtonGroup. */
export function handleConfirmKey(
  host: ButtonGroupHost,
  event: KeyboardEvent,
): void {
  if (event.key !== 'Escape') return;
  event.preventDefault();
  event.stopPropagation();
  handleCancelConfirm(host);
}
