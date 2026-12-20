import type { ButtonGroupHost } from './button-group-host.js';
import { buttons } from './button-group-layout-state.js';
import { resolveGroupKey } from './button-group-a11y.js';
import { current } from './button-group-value-queries.js';

/** Executes focusableTargets for WarButtonGroup. */
export function focusableTargets(host: ButtonGroupHost): HTMLElement[] {
  const groupDisabled = host.disabled || host.disabledByForm;
  const buttons = host
    .visibleButtons()
    .filter((button) => !groupDisabled && !button.hasAttribute('disabled'));
  const triggers = [
    ...(host.shadowRoot?.querySelectorAll<HTMLElement>(
      '.trigger:not([data-idle]):not(:disabled)',
    ) ?? []),
  ];
  return [...buttons, ...triggers];
}
/** Executes recoverFocusIfLost for WarButtonGroup. */
export function recoverFocusIfLost(
  host: ButtonGroupHost,
  buttons: HTMLElement[],
  visible: HTMLElement[],
): void {
  const prev = host.lastFocusedButton;
  if (!prev || !host.lastTrackedButtons.includes(prev)) return;
  const stillFocusable =
    buttons.includes(prev) &&
    visible.includes(prev) &&
    !host.disabled &&
    !host.disabledByForm &&
    !prev.hasAttribute('disabled');
  if (stillFocusable) return;
  const active = host.ownerDocument.activeElement;
  const focusWasInside =
    active === prev || active === host.ownerDocument.body || active === null;
  if (!focusWasInside) return;
  const oldIndex = host.lastTrackedButtons.indexOf(prev);
  const targets = host.focusableTargets();
  if (targets.length === 0) {
    host.lastFocusedButton = undefined;
    return;
  }
  const candidate =
    targets[Math.min(oldIndex, targets.length - 1)] ?? targets[0]!;
  host.lastFocusedButton = candidate;
  if (candidate.localName === 'war-button') host.focusButton(candidate);
  else candidate.focus();
}
/** Executes announceMembershipDelta for WarButtonGroup. */
export function announceMembershipDelta(
  host: ButtonGroupHost,
  buttons: HTMLElement[],
): void {
  const added = buttons.filter(
    (button) => !host.lastTrackedButtons.includes(button),
  );
  const removed = host.lastTrackedButtons.filter(
    (button) => !buttons.includes(button),
  );
  if (added.length === 0 && removed.length === 0) return;
  if (buttons.length === 0 && removed.length > 0) {
    host.announce(host.localize.message('buttonGroupAllRemoved'), {
      level: 'normal',
    });
    return;
  }
  if (added.length > 0) {
    const names = added.map((b) => host.text(b)).filter(Boolean);
    host.announce(
      added.length <= 3 && names.length > 0
        ? host.localize.message('buttonGroupAddedButtons', {
            items: names.join(', '),
          })
        : host.localize.message('buttonGroupAddedCount', { n: added.length }),
      { level: 'normal' },
    );
  }
  if (removed.length > 0) {
    const names = removed.map((b) => host.text(b)).filter(Boolean);
    host.announce(
      removed.length <= 3 && names.length > 0
        ? host.localize.message('buttonGroupRemovedButtons', {
            items: names.join(', '),
          })
        : host.localize.message('buttonGroupRemovedCount', {
            n: removed.length,
          }),
      { level: 'normal' },
    );
  }
}
/** Handles onTipLeave callback for WarButtonGroup. */
export function onTipLeave(host: ButtonGroupHost, event: PointerEvent): void {
  const next = event.relatedTarget;
  if (next instanceof Node && host.tipButton?.contains(next)) return;
  host.hideTip();
}
/** Handles onGroupKey callback for WarButtonGroup. */
export function onGroupKey(host: ButtonGroupHost, event: KeyboardEvent): void {
  if (host.openMenu) return;
  const command = resolveGroupKey(event, {
    axis: host.axis,
    rtl: host.direction === 'rtl' || host.localize.direction === 'rtl',
  });
  if (!command) return;
  const path = event.composedPath();
  const targets = host.focusableTargets();
  const currentIndex = targets.findIndex((target) => path.includes(target));
  if (currentIndex < 0 && command !== 'dismiss') return;

  if (command === 'dismiss') return dismissGroupTip(host, event);
  if (command === 'tooltip') return showGroupTip(host, event, targets[currentIndex]);
  if (targets.length === 0) return;
  event.preventDefault();
  const nextIndex = pickNextGroupIndex(command, currentIndex, targets.length);
  const nextTarget = targets[nextIndex];
  if (!nextTarget) return;
  if (nextTarget.localName === 'war-button') {
    host.lastFocusedButton = nextTarget;
    host.focusButton(nextTarget);
  } else {
    nextTarget.focus();
  }
  host.emit('button-group-key', {
    key: event.key,
    action: command,
    ...(nextTarget.localName === 'war-button' ? { button: nextTarget } : {}),
  });
}
/** Hides the open tip when the dismiss key is pressed. */
function dismissGroupTip(host: ButtonGroupHost, event: KeyboardEvent): void {
  if (host.tip) {
    host.hideTip();
    host.emit('button-group-key', { key: event.key, action: 'dismiss' });
  }
}
/** Shows the tooltip of the focused button when the tooltip key is pressed. */
function showGroupTip(host: ButtonGroupHost, event: KeyboardEvent, current: HTMLElement | undefined): void {
  if (
    current?.localName === 'war-button' &&
    current.hasAttribute('tooltip')
  ) {
    event.preventDefault();
    host.scheduleTip(current, 0);
    host.emit('button-group-key', {
      key: event.key,
      action: 'tooltip',
      button: current,
    });
  }
}
/** Resolves the index the navigation command moves focus to. */
function pickNextGroupIndex(command: string, currentIndex: number, count: number): number {
  let nextIndex = currentIndex;
  if (command === 'next') nextIndex = (currentIndex + 1) % count;
  else if (command === 'prev')
    nextIndex = (currentIndex - 1 + count) % count;
  else if (command === 'first') nextIndex = 0;
  else if (command === 'last') nextIndex = count - 1;
  return nextIndex;
}
/** Executes triggerShortcutButton for WarButtonGroup. */
export function triggerShortcutButton(
  host: ButtonGroupHost,
  button: HTMLElement,
  index: number,
  combo: string,
  key: string,
  kind: 'shortcut' | 'typeahead',
): void {
  const value = host.buttonValue(button);
  host.emit('button-group-shortcut', { key, combo, value, index, kind });
  host.emitInteraction('shortcut', value, index, 'keyboard');
  if (host.readOnly) {
    host.emit('blocked', { ...host.detailOf(button), reason: 'readonly' });
    return;
  }
  button.click();
}
