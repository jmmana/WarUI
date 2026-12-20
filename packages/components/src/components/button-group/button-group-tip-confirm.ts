import type { ButtonGroupHost } from './button-group-host.js';
import { buttons } from './button-group-layout-state.js';
import { text } from './button-group-slot-content.js';
import { isSafeHref } from './group-behaviour.js';

/** Computes pressedValues for WarButtonGroup. */
export function pressedValues(host: ButtonGroupHost): readonly unknown[] {
  if (host.mode !== 'action') return [];
  return host
    .buttons()
    .filter(
      (button) =>
        !host.isLink(button) &&
        button.hasAttribute('pressed') &&
        button.getAttribute('pressed') !== 'false',
    )
    .map((button) => host.buttonValue(button));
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
  host.emit('loading-change', { ...host.detailOf(button), loading });
  return true;
}
/** Executes scheduleTip for WarButtonGroup. */
export function scheduleTip(
  host: ButtonGroupHost,
  button: HTMLElement,
  delay: number,
): void {
  host.activeClock.clearTimeout(host.tipTimer);
  const text = button.getAttribute('tooltip')?.trim().slice(0, 500) ?? '';
  if (!text && !host.hasTooltipContent) {
    host.hideTip();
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
  else host.tipTimer = host.activeClock.setTimeout(show, delay);
}
/** Executes hideTip for WarButtonGroup. */
export function hideTip(host: ButtonGroupHost): void {
  host.activeClock.clearTimeout(host.tipTimer);
  host.tipButton = undefined;
  if (host.tip) host.tip = null;
}
/** Handles onInteraction callback for WarButtonGroup. */
export function onInteraction(host: ButtonGroupHost, event: Event): void {
  const button = host.buttonAt(event);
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
      host.syncStates();
      if (button) {
        host.lastFocusedButton = button;
        if (host.showOnFocus) host.scheduleTip(button, 0);
      }
      break;
    case 'focusout': {
      const next = (event as FocusEvent).relatedTarget;
      host.stateFocused =
        next instanceof Node &&
        (host.contains(next) || Boolean(host.shadowRoot?.contains(next)));
      host.syncStates();
      host.hideTip();
      host.repeating?.stop();
      break;
    }
    case 'pointerdown':
      applyHideTip(host, button, event);
      break;
    case 'keydown': {
      const keyEvent = event as KeyboardEvent;
      if (keyEvent.key === 'Escape' && host.tip) host.hideTip();
      else if (button && keyEvent.key === ' ' && !keyEvent.repeat) {
        host.startRepeat(button);
      } else if (button && !host.openMenu && !host.confirming) {
        host.handleArrowKey(button, keyEvent);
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
    host.scheduleTip(button, host.tooltipDelay);
  }
}

/** Applies hide tip for onInteraction. */
function applyHideTip(host: ButtonGroupHost, button: HTMLElement | undefined, event: Event) {
  host.hideTip();
  if (!host.pointerDisabled &&
    button &&
    ((event as PointerEvent).button ?? 0) === 0) {
    host.startRepeat(button);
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
    host.hideTip();
  }
}

/** Handles onCapture callback for WarButtonGroup. */
export function onCapture(host: ButtonGroupHost, event: MouseEvent): void {
  const button = host.buttonAt(event);
  if (!button) return;
  const stop = (): void => {
    event.preventDefault();
    event.stopImmediatePropagation();
  };
  if (host.isLink(button) && !isSafeHref(button.getAttribute('href'))) {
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
    host.emit('blocked', { ...host.detailOf(button), reason: 'readonly' });
    return;
  }
  if (host.isBlocked(button)) return;
  if (button.hasAttribute('confirm') && host.confirmed !== button) {
    stop();
    host.ask(button);
  }
}
/** Executes ask for WarButtonGroup. */
export function ask(host: ButtonGroupHost, button: HTMLElement): void {
  if (host.confirming?.button === button) return;
  if (
    !host.emit(
      'confirm',
      { state: 'ask', ...host.detailOf(button) },
      { cancelable: true },
    )
  )
    return;
  host.hideMenu();
  host.hideTip();
  host.confirmDisposer?.();
  const doc = host.ownerDocument;
  const outside = (event: Event): void => {
    if (!event.composedPath().includes(host)) host.cancelConfirm(false);
  };
  doc.addEventListener('pointerdown', outside, true);
  host.confirmDisposer = () =>
    doc.removeEventListener('pointerdown', outside, true);
  host.confirming = {
    button,
    message:
      button.getAttribute('confirm')?.trim() || host.t('confirmQuestion'),
    accept:
      button.getAttribute('confirm-label')?.trim() || host.t('confirmYes'),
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
export function cancelConfirm(
  host: ButtonGroupHost,
  restoreFocus = true,
): void {
  const button = host.closeConfirm();
  if (!button) return;
  host.emit('confirm', { state: 'cancel', ...host.detailOf(button) });
  if (restoreFocus) host.focusButton(button);
}
/** Handles onAccept callback for WarButtonGroup. */
export function onAccept(host: ButtonGroupHost): void {
  const button = host.closeConfirm();
  if (!button) return;
  host.emit('confirm', { state: 'accept', ...host.detailOf(button) });
  host.confirmed = button;
  try {
    button.click();
  } finally {
    host.confirmed = undefined;
  }
  host.focusButton(button);
}
/** Handles onConfirmKey callback for WarButtonGroup. */
export function onConfirmKey(
  host: ButtonGroupHost,
  event: KeyboardEvent,
): void {
  if (event.key !== 'Escape') return;
  event.preventDefault();
  event.stopPropagation();
  host.cancelConfirm();
}
