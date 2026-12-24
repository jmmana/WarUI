import { applyResetQuery } from './autocomplete-multi-overflow.js';
import type { GroupHeaderRow } from '@warlockcode/warui-core/listbox/group-model';
import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import type { AutocompleteHost } from './autocomplete-host.js';
import {
  handleCompletionKey,
  handleTypeaheadKey,
} from './autocomplete-keyboard-completion.js';
import { handleNavigationKey } from './autocomplete-keyboard-navigation.js';
import { applyRunKeyAction } from './autocomplete-key-actions.js';
import { loadNearEnd } from './autocomplete-load-render.js';

/** Executes getFlatGroupRows for WarAutocomplete. */
export function getFlatGroupRows(host: AutocompleteHost): (GroupHeaderRow | OptionItem<unknown>)[] {
  const rows: (GroupHeaderRow | OptionItem<unknown>)[] = [];
  for (const row of host.groupRows ?? []) {
    if (row.type === 'header') rows.push(row);
    else if (row.type === 'option') rows.push(row.option);
  }
  return rows;
}

/** Executes getOptionHeightFor for WarAutocomplete. */
export function getOptionHeightFor(host: AutocompleteHost, option: OptionItem<unknown>, index: number,): number {
  const fallback = Math.max(
    1,
    Math.floor(host.estimatedOptionHeight ?? host.itemHeight) || 32,
  );
  const custom = host.getOptionHeight?.(option.item, index);
  return custom !== undefined && Number.isFinite(custom) && custom > 0
    ? custom
    : fallback;
}

/** Handles handleScroll callback for WarAutocomplete. */
export function handleScroll(host: AutocompleteHost, event: Event): void {
  const list = event.target as HTMLElement;
  loadNearEnd(host, list);
  if (host.placeholderWhileScrolling) {
    if (!host.isScrolling) {
      host.isScrolling = true;
      host.emit('scroll-state-change', { scrolling: true });
      host.requestUpdate();
    }
    clearTimeout(host.scrollIdleTimer);
    host.scrollIdleTimer = setTimeout(() => {
      host.isScrolling = false;
      host.emit('scroll-state-change', { scrolling: false });
      host.requestUpdate();
    }, host.scrollIdleMs);
  }
  if (!host.virtualActive && !host.groupVirtual) return;
  host.listScroll = list.scrollTop;
}

/** Handles handleKeydown callback for WarAutocomplete. */
export function handleKeydown(host: AutocompleteHost, event: KeyboardEvent): void {
  if (
    host.disabled ||
    host.readonly ||
    host.model.isComposing ||
    event.isComposing
  )
    return;
  if (applyRunKeyAction(host, event)) return;
  if (handleTypeaheadKey(host, event)) return;
  if (handleCompletionKey(host, event)) return;
  if (host.multiple && host.handleMultiKeydown(event)) return;
  handleNavigationKey(host, event);
}

/** Handles handleFocusout callback for WarAutocomplete. */
export function handleFocusout(host: AutocompleteHost, event: FocusEvent): void {
  if (host.renderRoot.contains(event.relatedTarget as Node | null)) return;
  if (
    host.multiple &&
    host.freeText &&
    host.commitOn?.includes('blur') &&
    host.model.inputValue.trim()
  ) {
    if (host.applyAddTag(host.model.inputValue)) applyResetQuery(host);
  }
  host.model.blur();
  host.setOpen(false);
}

/** Computes isVirtualActive for WarAutocomplete. */
export function isVirtualActive(host: AutocompleteHost): boolean {
  return host.virtualScroll && !host.groupRows;
}

/** Computes isGroupVirtual for WarAutocomplete. */
export function isGroupVirtual(host: AutocompleteHost): boolean {
  return host.virtualScroll && host.groupRows !== undefined;
}
