import type { ButtonGroupHost } from './button-group-host.js';
import { type WarButtonGroupInteractionKind, createInteractionPayload, isImeEvent, parseShortcutCombo, matchesShortcutEvent } from './button-group-toolbar.js';
import { sameValue } from './group-selection.js';
import { handleIsShortcutsEnabled, computeItemsForOnGroupKeyDown, computeTarget } from './button-group-roving-shortcuts.js';
import { focusButton } from './button-group-button-lookup.js';
import { getAxis, getVisibleButtons, isShortcutsEnabled } from './button-group-layout-state.js';
import { buttonValue } from './button-group-value-queries.js';
import { isBlocked } from './button-group-mixed-selection.js';
import { getRovingElements } from './button-group-options-range.js';
import { applyTriggerShortcutButton } from './button-group-focus-recovery.js';

/** Executes handleArrowKey for WarButtonGroup. */
export function handleArrowKey(
  host: ButtonGroupHost,
  button: HTMLElement,
  event: KeyboardEvent,
): void {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const enabled = getVisibleButtons(host)
    .filter(
      (item) => !item.hasAttribute('disabled') && !item.hasAttribute('loading'),
    );
  if (enabled.length <= 1) return;
  const at = enabled.indexOf(button);
  if (at < 0) return;
  const rtl = host.resolvedDirection === 'rtl';
  const verticalFlow =
    getAxis(host) === 'y' || host.writingMode !== 'horizontal-tb';
  let targetIndex: number | undefined;
  if (event.key === 'Home') targetIndex = 0;
  else if (event.key === 'End') targetIndex = enabled.length - 1;
  else if (verticalFlow) {
    if (event.key === 'ArrowDown') targetIndex = (at + 1) % enabled.length;
    else if (event.key === 'ArrowUp') {
      targetIndex = (at - 1 + enabled.length) % enabled.length;
    }
  } else {
    if (event.key === 'ArrowRight') {
      targetIndex = (at + (rtl ? -1 : 1) + enabled.length) % enabled.length;
    } else if (event.key === 'ArrowLeft') {
      targetIndex = (at + (rtl ? 1 : -1) + enabled.length) % enabled.length;
    }
  }
  if (targetIndex === undefined) return;
  event.preventDefault();
  focusButton(host, enabled[targetIndex]!);
}
/** Executes isElementDisabled for WarButtonGroup. */
export function isElementDisabled(
  host: ButtonGroupHost,
  el: HTMLElement,
): boolean {
  return (
    host.disabled ||
    host.disabledByForm ||
    el.hasAttribute('disabled') ||
    (el as HTMLButtonElement).disabled === true
  );
}
/** Executes focusElement for WarButtonGroup. */
export function focusElement(
  host: ButtonGroupHost,
  el: HTMLElement | null | undefined,
  options?: FocusOptions,
): void {
  if (!el) return;
  if (el.localName === 'war-button') {
    el.shadowRoot?.querySelector<HTMLElement>('[part="base"]')?.focus(options);
  } else {
    el.focus(options);
  }
}
/** Executes syncRoving for WarButtonGroup. */
export function syncRoving(host: ButtonGroupHost): void {
  const items = getRovingElements(host);
  if (!host.isRoving) {
    for (const el of host.buttons()) {
      el.shadowRoot
        ?.querySelector<HTMLElement>('[part="base"]')
        ?.removeAttribute('tabindex');
    }
    return;
  }
  const enabled = items
    .map((el, i) => (isElementDisabled(host, el) ? -1 : i))
    .filter((i) => i >= 0);
  if (enabled.length === 0) return;
  if (!enabled.includes(host.rovingIndex)) {
    host.rovingIndex = enabled[0]!;
  }
  items.forEach((el, index) => {
    const value = index === host.rovingIndex ? '0' : '-1';
    if (el.localName === 'war-button') {
      const apply = (): void => {
        el.shadowRoot
          ?.querySelector<HTMLElement>('[part="base"]')
          ?.setAttribute('tabindex', value);
      };
      apply();
      const updatable = el as HTMLElement & {
        updateComplete?: Promise<boolean>;
      };
      if (updatable.updateComplete) void updatable.updateComplete.then(apply);
    } else {
      el.setAttribute('tabindex', value);
    }
  });
}
/** Executes emitInteraction for WarButtonGroup. */
export function emitInteraction(
  host: ButtonGroupHost,
  kind: WarButtonGroupInteractionKind,
  value: unknown,
  index: number,
  source: 'pointer' | 'keyboard' | 'api',
  redacted = false,
): void {
  if (
    !host.interaction ||
    host.disabled ||
    host.disabledByForm ||
    host.readOnly
  ) {
    return;
  }
  host.emit(
    'button-group-interaction',
    createInteractionPayload({
      kind,
      value,
      values: host.current(),
      index,
      pattern: host.pattern,
      mode: host.mode,
      source,
      redacted,
    }),
  );
}
/** Handles handleGroupKeyDown callback for WarButtonGroup. */
export function handleGroupKeyDown(
  host: ButtonGroupHost,
  event: KeyboardEvent,
): void {
  if (
    host.disabled ||
    host.disabledByForm ||
    host.openMenu ||
    isImeEvent(event)
  ) {
    return;
  }
  const path = event.composedPath();
  const rawTarget = path[0];
  if (
    rawTarget instanceof HTMLElement &&
    (rawTarget.matches('input, textarea, select') ||
      rawTarget.isContentEditable)
  ) {
    return;
  }

  // Alt+ArrowDown on primary button opens split menu when available.
  if (
    event.altKey &&
    event.key === 'ArrowDown' &&
    host.hasMenuTrigger &&
    host.splitMenu
  ) {
    event.preventDefault();
    host.focusOnOpen = 'first';
    if (!host.showMenu('menu')) host.focusOnOpen = false;
    return;
  }

  // 1. Check shortcuts before roving/typeahead so bound shortcuts don't conflict.
  if (isShortcutsEnabled(host) && emitGroupShortcut(host, event)) return;

  // 2. Roving arrow/Home/End navigation.
  if (host.isRoving) {
    const { next, items } = computeItemsForOnGroupKeyDown(host, path, event);
    if (next >= 0) {
      computeTarget(event, host, next, items);
      return;
    }
  }

  // 3. Printable-key typeahead (no Ctrl/Meta/Alt modifiers).
  handleIsShortcutsEnabled(host, event, path);
}

/** Fires the first shortcut that matches the key event and reports whether one fired. */
function emitGroupShortcut(host: ButtonGroupHost, event: KeyboardEvent): boolean {
  const buttons = getVisibleButtons(host);
  const mapEntries =
    host.shortcuts && typeof host.shortcuts === 'object'
      ? Object.entries(host.shortcuts)
      : [];
  for (const [combo, targetValue] of mapEntries) {
    const parsed = parseShortcutCombo(combo);
    if (!parsed || !matchesShortcutEvent(parsed, event)) continue;
    const idx = buttons.findIndex(
      (b) =>
        !isBlocked(host, b) && sameValue(buttonValue(host, b), targetValue),
    );
    const btn = buttons[idx];
    if (btn) {
      event.preventDefault();
      applyTriggerShortcutButton(host, btn, idx, combo, event.key, 'shortcut');
      return true;
    }
  }
  for (let i = 0; i < buttons.length; i++) {
    const btn = buttons[i]!;
    const combo = btn.getAttribute('shortcut');
    const parsed = parseShortcutCombo(combo);
    if (
      !parsed ||
      isBlocked(host, btn) ||
      !matchesShortcutEvent(parsed, event)
    ) {
      continue;
    }
    event.preventDefault();
    applyTriggerShortcutButton(host, btn, i, combo!, event.key, 'shortcut');
    return true;
  }
  return false;
}
