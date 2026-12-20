import type { ButtonGroupHost } from './button-group-host.js';
import { nextRovingIndex, findTypeaheadMatch } from './button-group-toolbar.js';
import { buttons } from './button-group-layout-state.js';

/** Handles is shortcuts enabled for onGroupKeyDown. */
export function handleIsShortcutsEnabled(host: ButtonGroupHost, event: KeyboardEvent, path: EventTarget[]) {
  if (host.isShortcutsEnabled &&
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
  const items = host.rovingElements();
  const currentIdx = items.findIndex((el) => path.includes(el));
  const activeIdx = currentIdx >= 0 ? currentIdx : host.rovingIndex;
  const next = nextRovingIndex(
    items.map((el) => ({ disabled: host.isElementDisabled(el) })),
    activeIdx,
    event.key,
    host.axis,
    host.textDirection,
    host.rovingWrap
  );
  return { next, items };
}

/** Computes target for onGroupKeyDown. */
export function computeTarget(event: KeyboardEvent, host: ButtonGroupHost, next: number, items: HTMLElement[]) {
  event.preventDefault();
  host.rovingIndex = next;
  host.syncRoving();
  const target = items[next]!;
  host.focusElement(target);
  const value = target.localName === 'war-button' ? host.buttonValue(target) : null;
  host.emit('button-group-roving-change', {
    index: next,
    value,
    total: items.length,
  });
  host.emitInteraction('roving', value, next, 'keyboard');
}

/** Computes buttons for onGroupKeyDown. */
export function computeButtons(host: ButtonGroupHost, path: EventTarget[], event: KeyboardEvent) {
  const buttons = host.visibleButtons();
  const currentIdx = buttons.findIndex((b) => path.includes(b));
  host.typeaheadQuery += event.key;
  clearTimeout(host.typeaheadTimer);
  host.typeaheadTimer = setTimeout(() => {
    host.typeaheadQuery = '';
  }, 500);
  const matchIdx = findTypeaheadMatch(
    buttons.map((b) => ({
      label: host.text(b),
      disabled: host.isElementDisabled(b),
    })),
    host.typeaheadQuery,
    currentIdx >= 0 ? currentIdx : host.rovingIndex
  );
  if (matchIdx >= 0) {
    event.preventDefault();
    const btn = buttons[matchIdx]!;
    if (host.isRoving) {
      const rovingIdx = host.rovingElements().indexOf(btn);
      if (rovingIdx >= 0) {
        host.rovingIndex = rovingIdx;
        host.syncRoving();
      }
    }
    host.focusElement(btn);
    const value = host.buttonValue(btn);
    host.emit('button-group-shortcut', {
      key: event.key,
      combo: host.typeaheadQuery,
      value,
      index: matchIdx,
      kind: 'typeahead',
    });
    host.emitInteraction('typeahead', value, matchIdx, 'keyboard');
  }
}
