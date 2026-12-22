import { applyChipGroupClear } from './chip-group-items.js';
import {
  syncChipGroupChips,
  applyChipGroupPreset,
} from './chip-group-chips.js';
import { focusChipGroup } from './chip-group-form.js';
import { measureChipGroup } from './chip-group-scroll.js';
import type { WarChipGroupHost } from './chip-group-host.js';

/** Bind chip group listeners. */
export function syncChipGroupListeners(host: WarChipGroupHost): void {
  host.addEventListener('war-change', host.handleChipChange);
  host.addEventListener('keydown', host.handleKeydown);
  host.disposables.add(() =>
    host.removeEventListener('keydown', host.handleKeydown),
  );
  host.disposables.add(() =>
    host.removeEventListener('war-change', host.handleChipChange),
  );
  const listeners: [string, EventListener][] = [
    ['war-remove', host.handleChipRemove],
    ['war-pin', host.handleChipPin],
    ['war-click', host.handleChipClick],
    ['keydown', host.handleRovingKeydown as EventListener],
    ['focusin', host.handleFocusin],
  ];
  for (const [type, listener] of listeners) {
    host.addEventListener(type, listener);
    host.disposables.add(() => host.removeEventListener(type, listener));
  }
  host.disposables.add(() => {
    host.resizeObserver?.disconnect();
    host.resizeObserver = undefined;
  });
}

/** Handle chip group slot change. */
export function handleChipGroupSlotChange(host: WarChipGroupHost): void {
  if (host.value.length === 0) applyChipGroupPreset(host);
  syncChipGroupChips(host);
  measureChipGroup(host);
}

/** Renders the clear-all button of the filter bar. */
export function handleChipGroupClearAll(host: WarChipGroupHost): void {
  if (applyChipGroupClear(host))
    void host.updateComplete.then(() => focusChipGroup(host));
}
