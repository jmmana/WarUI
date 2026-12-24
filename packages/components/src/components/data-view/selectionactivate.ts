import { html, nothing, type TemplateResult } from 'lit';
import { registerDataViewFeatures } from './features.js';
import {
  applySelection,
  isSelectable,
  isSelected,
  normalizeMode,
  type WarDataViewSelectionOptions,
} from './selection.js';
import { getSelectionOptions } from './selection-options.js';

type Key = string | number;

export interface WarDataViewActivation {
  key: Key;
  item: unknown;
  source: 'pointer' | 'keyboard';
  trigger: 'click' | 'double-click' | 'enter';
  target?: string;
}

declare module './selection.js' {
  interface WarDataViewSelectionOptions {
    /** What activates an item; selection is always separate. */
    activationTrigger?: 'click' | 'double-click' | 'enter-only';
    onItemActivate?: (activation: WarDataViewActivation) => void;
    activationTarget?: string;
    /** Renders the item as a link so native open-in-new-tab works. */
    itemHref?: (item: unknown, key: Key) => string | undefined;
  }
}

interface ActivateHost extends HTMLElement {
  selectionMode: string;
  selectionOptions?: WarDataViewSelectionOptions;
  emit(name: string, detail: unknown): void;
}

/** Fires one activation unless the item is disabled. */
export function applyItemActivation(
  host: ActivateHost,
  key: Key,
  item: unknown,
  source: WarDataViewActivation['source'],
  trigger: WarDataViewActivation['trigger'],
): boolean {
  const options = getSelectionOptions(host);
  if (!options || options.isItemDisabled?.(item, key)) return false;
  const activation: WarDataViewActivation = {
    key,
    item,
    source,
    trigger,
    target: options.activationTarget,
  };
  options.onItemActivate?.(activation);
  host.emit('item-activate', activation);
  return true;
}

const modified = (event: MouseEvent): boolean =>
  event.ctrlKey || event.metaKey || event.shiftKey || event.button === 1;

/** Row click: selects, and activates when the trigger is 'click'. */
export function handleRowClick(
  host: ActivateHost,
  key: Key,
  item: unknown,
  event: MouseEvent,
): void {
  const options = getSelectionOptions(host);
  if (!options) return;
  if (
    options.itemHref?.(item, key) &&
    (event.ctrlKey || event.metaKey || event.button === 1)
  )
    return;
  applySelection(host as never, key, event, 'pointer');
  if (options.activationTrigger === 'click' && !modified(event))
    applyItemActivation(host, key, item, 'pointer', 'click');
}

/** Row double-click: activates once and keeps the item selected. */
export function handleRowDoubleClick(
  host: ActivateHost,
  key: Key,
  item: unknown,
): void {
  const options = getSelectionOptions(host);
  if (!options || options.activationTrigger !== 'double-click') return;
  if (
    normalizeMode(host.selectionMode) !== 'none' &&
    isSelectable(host as never, key) &&
    !isSelected(host as never, key)
  )
    applySelection(host as never, key, { ctrlKey: true }, 'pointer');
  applyItemActivation(host, key, item, 'pointer', 'double-click');
}

/** Enter activates when a trigger is configured; true when consumed. */
export function handleRowEnter(
  host: ActivateHost,
  key: Key,
  item: unknown,
): boolean {
  if (!host.selectionOptions?.activationTrigger) return false;
  applyItemActivation(host, key, item, 'keyboard', 'enter');
  return true;
}

/** Link inside a row so middle-click and Cmd+click open a new tab. */
export function renderItemLink(
  host: ActivateHost,
  key: Key,
  item: unknown,
): TemplateResult | typeof nothing {
  const href = host.selectionOptions?.itemHref?.(item, key);
  if (!href) return nothing;
  return html`<a
    part="item-link"
    href=${href}
    target=${host.selectionOptions?.activationTarget ?? '_self'}
    aria-label="Open item"
    @click=${(event: MouseEvent) => {
      if (!modified(event)) event.preventDefault();
    }}
    >Open</a
  >`;
}

registerDataViewFeatures({
  onRowClick: handleRowClick,
  onRowDoubleClick: handleRowDoubleClick,
  onRowEnter: handleRowEnter,
  renderItemLink: renderItemLink,
  activateItem: applyItemActivation,
});

// Names published in 2.0.0.
export { applyItemActivation as activateItem, handleRowClick as onRowClick, handleRowDoubleClick as onRowDoubleClick, handleRowEnter as onRowEnter };
