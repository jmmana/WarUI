import type { GroupHeaderRow } from '@warlockcode/warui-core/listbox/group-model';
import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import type { AutocompleteHost } from './autocomplete-host.js';
import {
  handleCompletionKey,
  handleTypeaheadKey,
} from './autocomplete-keyboard-completion.js';
import { handleNavigationKey } from './autocomplete-keyboard-navigation.js';

/** Executes flatGroupRows for WarAutocomplete. */
export function flatGroupRows(host: AutocompleteHost): (GroupHeaderRow | OptionItem<unknown>)[] {
  const rows: (GroupHeaderRow | OptionItem<unknown>)[] = [];
  for (const row of host.groupRows ?? []) {
    if (row.type === 'header') rows.push(row);
    else if (row.type === 'option') rows.push(row.option);
  }
  return rows;
}

/** Executes optionHeightFor for WarAutocomplete. */
export function optionHeightFor(host: AutocompleteHost, option: OptionItem<unknown>, index: number,): number {
  const fallback = Math.max(
    1,
    Math.floor(host.estimatedOptionHeight ?? host.itemHeight) || 32,
  );
  const custom = host.getOptionHeight?.(option.item, index);
  return custom !== undefined && Number.isFinite(custom) && custom > 0
    ? custom
    : fallback;
}

/** Handles onScroll callback for WarAutocomplete. */
export function onScroll(host: AutocompleteHost, event: Event): void {
  const list = event.target as HTMLElement;
  host.loadNearEnd(list);
  if (host.placeholderWhileScrolling) {
    if (!host.scrolling) {
      host.scrolling = true;
      host.emit('scroll-state-change', { scrolling: true });
      host.requestUpdate();
    }
    clearTimeout(host.scrollIdleTimer);
    host.scrollIdleTimer = setTimeout(() => {
      host.scrolling = false;
      host.emit('scroll-state-change', { scrolling: false });
      host.requestUpdate();
    }, host.scrollIdleMs);
  }
  if (!host.virtualActive && !host.groupVirtual) return;
  host.listScroll = list.scrollTop;
}

/** Handles onKeydown callback for WarAutocomplete. */
export function onKeydown(host: AutocompleteHost, event: KeyboardEvent): void {
  if (
    host.disabled ||
    host.readonly ||
    host.model.isComposing ||
    event.isComposing
  )
    return;
  if (host.runKeyAction(event)) return;
  if (handleTypeaheadKey(host, event)) return;
  if (handleCompletionKey(host, event)) return;
  if (host.multiple && host.multiKeydown(event)) return;
  handleNavigationKey(host, event);
}

/** Handles onFocusout callback for WarAutocomplete. */
export function onFocusout(host: AutocompleteHost, event: FocusEvent): void {
  if (host.renderRoot.contains(event.relatedTarget as Node | null)) return;
  if (
    host.multiple &&
    host.freeText &&
    host.commitOn?.includes('blur') &&
    host.model.inputValue.trim()
  ) {
    if (host.addTag(host.model.inputValue)) host.resetQuery();
  }
  host.model.blur();
  host.setOpen(false);
}

/** Computes virtualActive for WarAutocomplete. */
export function virtualActive(host: AutocompleteHost): boolean {
  return host.virtualScroll && !host.groupRows;
}

/** Computes groupVirtual for WarAutocomplete. */
export function groupVirtual(host: AutocompleteHost): boolean {
  return host.virtualScroll && host.groupRows !== undefined;
}
