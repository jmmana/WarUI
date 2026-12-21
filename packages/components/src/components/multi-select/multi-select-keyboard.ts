import type { MultiSelectKeyRow } from './ms-docs.js';
import type { MultiSelectKeyMessageKey } from './ms-keys.js';
import type { MultiSelectHost } from './multi-select-host.js';
import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { MULTI_SELECT_KEY_TABLE } from './ms-docs.js';
import { multiSelectFocusAfterRemoval, multiSelectIsApple, multiSelectKeyMessage, multiSelectResolveKey, multiSelectTagMove } from './ms-keys.js';
import { multiSelectKeyboardInset } from './ms-mobile.js';
import { multiSelectTypeAhead } from './ms-scroll.js';
import { labelOf, isRtl } from './multi-select-accessibility.js';
import { focusTag } from './multi-select-focus.js';
import { removeChip } from './multi-select-render-chips.js';
import { revealActive } from './multi-select-virtual-scroll.js';

/** Executes setKeyboardInset for WarMultiSelect. */
export function setKeyboardInset(host: MultiSelectHost, layoutHeight: number, visualHeight: number): number {
  const inset = multiSelectKeyboardInset(layoutHeight, visualHeight);
  host.style.setProperty('--war-ms-keyboard-inset', `${inset}px`);
  host.emit('keyboard-visibility-change', { visible: inset > 0, inset });
  return inset;
}

/** Executes keyboardTable for WarMultiSelect. */
export function keyboardTable(): readonly MultiSelectKeyRow[] {
  return MULTI_SELECT_KEY_TABLE;
}

/** Executes typeAhead for WarMultiSelect. */
export function typeAhead(host: MultiSelectHost, char: string): number {
  const prefix = host.typeBuffer.push(char);
  const i = multiSelectTypeAhead(
    host.results.map((o) => o.label),
    prefix,
    host.tracker.index,
    host.locale || undefined,
  );
  if (i >= 0) void host.scrollToOption(i);
  return i;
}

/** Executes keyOfValue for WarMultiSelect. */
export function keyOfValue(host: MultiSelectHost, v: unknown): unknown {
  return v;
}

/** Executes groupKeyOf for WarMultiSelect. */
export function groupKeyOf(host: MultiSelectHost, o: unknown): string | null | undefined {
  const g = host.groupBy;
  if (!g) return undefined;
  if (typeof g === 'function') return g(o);
  if (o === null || typeof o !== 'object') return undefined;
  const v = (o as Record<string, unknown>)[g];
  return typeof v === 'string' || typeof v === 'number' ? String(v) : '';
}

/** Executes keyAction for WarMultiSelect. */
export function keyAction(host: MultiSelectHost, event: KeyboardEvent) {
  return multiSelectResolveKey(event, host.keyBindings, host.apple);
}

/** Handles onChipKeydown callback for WarMultiSelect. */
export function handleChipKeydown(host: MultiSelectHost, event: KeyboardEvent, value: unknown, index: number,): void {
  if (host.locked || event.isComposing) return;
  const count = host.model.size;
  if (event.key === 'F2') {
    host.editCreated(value);
    return;
  }
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    if (
      !host.emit(
        'before-key-action',
        { action: 'tagsFocus', key: event.key },
        { cancelable: true },
      )
    )
      return;
    event.preventDefault();
    focusTag(host, multiSelectTagMove(event.key, index, count, isRtl(host)));
  } else if (event.key === 'Delete' || event.key === 'Backspace') {
    event.preventDefault();
    if (host.model.isLocked(value)) return;
    if (
      !host.emit(
        'before-key-action',
        { action: 'removeTag', key: event.key },
        { cancelable: true },
      )
    )
      return;
    removeChip(host, value, index);
    keySay(host, 'removed', { label: labelOf(host, value) });
    const move = multiSelectFocusAfterRemoval(index, host.model.size);
    void host.updateComplete.then(() => focusTag(host, move));
  } else if (event.key === 'Escape') {
    event.preventDefault();
    host.input?.focus();
  }
}

/** Executes kbGroupOptions for WarMultiSelect. */
export function kbGroupOptions(host: MultiSelectHost, key: string): OptionItem<unknown>[] {
  const out: OptionItem<unknown>[] = [];
  let inside = false;
  for (const row of host.groupRows ?? []) {
    if (row.type === 'header') inside = row.key === key;
    else if (row.type === 'option' && inside) out.push(row.option);
  }
  return out;
}

/** Executes kbGroupKeys for WarMultiSelect. */
export function kbGroupKeys(host: MultiSelectHost): string[] {
  return (host.groupRows ?? []).flatMap((r) =>
    r.type === 'header' ? [r.key] : [],
  );
}

/** Executes kbGroupChecked for WarMultiSelect. */
export function getKbGroupChecked(host: MultiSelectHost, key: string): 'true' | 'false' | 'mixed' {
  const opts = kbGroupOptions(host, key).filter((o) => !o.disabled);
  const n = opts.filter((o) =>
    host.model.has(host.optionModel.committedOf(o)),
  ).length;
  return n === 0 ? 'false' : n === opts.length ? 'true' : 'mixed';
}

/** Executes activate for WarMultiSelect. */
export function handleActivate(host: MultiSelectHost, index: number): void {
  host.roveFocus = true;
  host.tracker.setActiveIndex(index);
  revealActive(host);
  host.requestUpdate();
}

/** Computes apple for WarMultiSelect. */
export function apple(): boolean {
  return multiSelectIsApple(
    typeof navigator === 'undefined' ? '' : navigator.platform,
  );
}

/** Executes keySay for WarMultiSelect. */
export function keySay(host: MultiSelectHost, key: MultiSelectKeyMessageKey, params: Record<string, string | number> = {},): void {
  host.bulkMessage = multiSelectKeyMessage(
    key,
    params,
    host.keyAnnouncements,
    host.locale || 'en',
  );
  host.requestUpdate();
}
