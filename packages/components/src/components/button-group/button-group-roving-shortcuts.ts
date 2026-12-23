import type { ButtonGroupHost } from './button-group-host.js';
import { nextRovingIndex, findTypeaheadMatch } from './button-group-toolbar.js';
import { getAxis, getTextDirection, getVisibleButtons, isShortcutsEnabled } from './button-group-layout-state.js';
import { buttonValue } from './button-group-value-queries.js';
import { getRovingElements } from './button-group-options-range.js';
import { isElementDisabled, focusElement, syncRoving, emitInteraction } from './button-group-roving-keyboard.js';

/** Handles is shortcuts enabled for onGroupKeyDown. */
export function handleIsShortcutsEnabled(host: ButtonGroupHost, event: KeyboardEvent, path: EventTarget[]) {
  if (isShortcutsEnabled(host) &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey &&
    event.key.length === 1 &&
    event.key !== ' ') {
    computeButtons(host, path, event);
  }
}

/** Computes items for on group key down for onGroupKeyDown. */
export function computeItemsForOnGroupKeyDown(host: ButtonGroupHost, path: EventTarget[], event: KeyboardEvent) {
  const items = getRovingElements(host);
  const currentIdx = items.findIndex((el) => path.includes(el));
  const activeIdx = currentIdx >= 0 ? currentIdx : host.rovingIndex;
  const next = nextRovingIndex(
    items.map((el) => ({ disabled: isElementDisabled(host, el) })),
    activeIdx,
    event.key,
    getAxis(host),
    getTextDirection(host),
    host.rovingWrap
  );
  return { next, items };
}

/** Computes target for onGroupKeyDown. */
export function computeTarget(event: KeyboardEvent, host: ButtonGroupHost, next: number, items: HTMLElement[]) {
  event.preventDefault();
  host.rovingIndex = next;
  syncRoving(host);
  const target = items[next]!;
  focusElement(host, target);
  const value = target.localName === 'war-button' ? buttonValue(host, target) : null;
  host.emit('button-group-roving-change', {
    index: next,
    value,
    total: items.length,
  });
  emitInteraction(host, 'roving', value, next, 'keyboard');
}

/** Computes buttons for onGroupKeyDown. */
export function computeButtons(host: ButtonGroupHost, path: EventTarget[], event: KeyboardEvent) {
  const buttons = getVisibleButtons(host);
  const currentIdx = buttons.findIndex((b) => path.includes(b));
  host.typeaheadQuery += event.key;
  clearTimeout(host.typeaheadTimer);
  host.typeaheadTimer = setTimeout(() => {
    host.typeaheadQuery = '';
  }, 500);
  const matchIdx = findTypeaheadMatch(
    buttons.map((b) => ({
      label: host.text(b),
      disabled: isElementDisabled(host, b),
    })),
    host.typeaheadQuery,
    currentIdx >= 0 ? currentIdx : host.rovingIndex
  );
  if (matchIdx >= 0) {
    event.preventDefault();
    const btn = buttons[matchIdx]!;
    if (host.isRoving) {
      const rovingIdx = getRovingElements(host).indexOf(btn);
      if (rovingIdx >= 0) {
        host.rovingIndex = rovingIdx;
        syncRoving(host);
      }
    }
    focusElement(host, btn);
    const value = buttonValue(host, btn);
    host.emit('button-group-shortcut', {
      key: event.key,
      combo: host.typeaheadQuery,
      value,
      index: matchIdx,
      kind: 'typeahead',
    });
    emitInteraction(host, 'typeahead', value, matchIdx, 'keyboard');
  }
}
