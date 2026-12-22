import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { autoCompleteNormalizeEntry } from './autocomplete-entry.js';
import type { AutocompleteHost } from './autocomplete-host.js';

/** Executes emitAnnounce for WarAutocomplete. */
export function emitAnnounce(host: AutocompleteHost, text: string): void {
  if (host.announcements?.enabled !== false) host.announcement = text;
}

/** Executes applyReject for WarAutocomplete. */
export function applyReject(host: AutocompleteHost, text: string, reason: string, message?: string): false {
  host.emit('entry-rejected', { text, reason, message });
  emitAnnounce(host, `${text}: ${message ?? reason}`);
  return false;
}

/** Executes createItem for WarAutocomplete. */
export function createItem(host: AutocompleteHost, text: string): boolean {
  return host.applyAddTag(text);
}

/** Executes getTokens for WarAutocomplete. */
export function getTokens(host: AutocompleteHost): { value: unknown; label: string; created: boolean; invalid: boolean; pending: boolean; }[] {
  return host.selection.map((value) => ({
    value,
    label: host.tagText(value),
    created: host.createdValues.has(value),
    invalid: host.invalidTags.has(value),
    pending: host.pendingTags.has(value),
  }));
}

/** Executes applyClearInvalid for WarAutocomplete. */
export function applyClearInvalid(host: AutocompleteHost): void {
  for (const value of [...host.invalidTags.keys()]) {
    host.invalidTags.delete(value);
    host.multiModel.deselect(value, 'api');
  }
}

/** Executes isCreated for WarAutocomplete. */
export function isCreated(host: AutocompleteHost, value: unknown): boolean {
  return host.createdValues.has(value);
}

/** Executes getTagText for WarAutocomplete. */
export function getTagText(host: AutocompleteHost, value: unknown): string {
  const found = host.optionModel.find(value)?.label;
  if (found !== undefined) {
    host.tagLabels.set(value, found);
    return found;
  }
  return host.tagLabels.get(value) ?? String(value);
}

/** Executes getSelectedItems for WarAutocomplete. */
export function getSelectedItems(host: AutocompleteHost): unknown[] {
  return host.selection.map((v) => host.optionModel.find(v)?.item ?? v);
}

/** Executes applyAddValue for WarAutocomplete. */
export function applyAddValue(host: AutocompleteHost, value: unknown): boolean {
  return host.multiModel.select(value, 'api');
}

/** Executes applyRemoveValue for WarAutocomplete. */
export function applyRemoveValue(host: AutocompleteHost, value: unknown): boolean {
  return host.multiModel.deselect(value, 'api');
}

/** Executes toggleValue for WarAutocomplete. */
export function toggleValue(host: AutocompleteHost, value: unknown): boolean {
  return host.multiModel.toggle(value);
}

/** Executes setValues for WarAutocomplete. */
export function setValues(host: AutocompleteHost, values: readonly unknown[]): void {
  host.multiModel.setValue(values, { reason: 'api' } as never);
}

/** Executes applyClearSelection for WarAutocomplete. */
export function applyClearSelection(host: AutocompleteHost): void {
  host.multiModel.clear();
}

/** Executes applySelectAllListed for WarAutocomplete. */
export function applySelectAllListed(host: AutocompleteHost): void {
  host.multiModel.selectMany(
    host.results
      .filter((o) => !o.disabled)
      .map((o) => host.optionModel.committedOf(o)),
    'selectAll',
  );
}

/** Executes getGroupOptionsOf for WarAutocomplete. */
export function getGroupOptionsOf(host: AutocompleteHost, key: string): OptionItem<unknown>[] {
  const out: OptionItem<unknown>[] = [];
  let isInside = false;
  for (const row of host.groupRows ?? []) {
    if (row.type === 'header') isInside = row.key === key;
    else if (row.type === 'option' && isInside && !row.option.disabled)
      out.push(row.option);
  }
  return out;
}

/** Executes applySelectGroup for WarAutocomplete. */
export function applySelectGroup(host: AutocompleteHost, key: string): void {
  const opts = getGroupOptionsOf(host, key);
  host.multiModel.selectMany(
    opts.map((o) => host.optionModel.committedOf(o)),
    'selectAll',
  );
  host.emit('group-selection-change', {
    key,
    selected: true,
    count: opts.length,
  });
}

/** Executes applyDeselectGroup for WarAutocomplete. */
export function applyDeselectGroup(host: AutocompleteHost, key: string): void {
  const opts = getGroupOptionsOf(host, key);
  for (const o of opts)
    host.multiModel.deselect(host.optionModel.committedOf(o));
  host.emit('group-selection-change', {
    key,
    selected: false,
    count: opts.length,
  });
}

/** Executes getGroupSelectionState for WarAutocomplete. */
export function getGroupSelectionState(host: AutocompleteHost, key: string): boolean | 'mixed' {
  const opts = getGroupOptionsOf(host, key);
  const on = opts.filter((o) => host.isSelected(o)).length;
  return on === 0 ? false : on === opts.length ? true : 'mixed';
}

/** Executes computeSelectAllMatching for WarAutocomplete. */
export function computeSelectAllMatching(host: AutocompleteHost): number {
  const all = host.filterOptions(
    host.typed ? host.model.inputValue : '',
  ).filter((o) => !o.disabled);
  host.multiModel.selectMany(
    all.map((o) => host.optionModel.committedOf(o)),
    'selectAll',
  );
  return all.length;
}

/** Executes getSelectedKeys for WarAutocomplete. */
export function getSelectedKeys(host: AutocompleteHost): readonly unknown[] {
  return [...host.selection];
}

/** Executes applyDeselectAll for WarAutocomplete. */
export function applyDeselectAll(host: AutocompleteHost): void {
  for (const o of host.results)
    host.multiModel.deselect(host.optionModel.committedOf(o));
}

/** Executes applyValidate for WarAutocomplete. */
export function applyValidate(host: AutocompleteHost): boolean {
  const min = host.minSelected ?? (host.required ? 1 : 0);
  return !host.multiple || host.selection.length >= min;
}

/** Computes isInvalid for WarAutocomplete. */
export function isInvalid(host: AutocompleteHost): boolean {
  return !host.validate();
}

/** Computes isFreeText for WarAutocomplete. */
export function isFreeText(host: AutocompleteHost): boolean {
  return host.allowCustom || host.freeSolo || host.creatable;
}

/** Executes getEntryText for WarAutocomplete. */
export function getEntryText(host: AutocompleteHost, raw: string): string {
  return autoCompleteNormalizeEntry(raw, {
    trim: host.trimEntries,
    collapseWhitespace: true,
    entryCase: host.entryCase,
    ...(host.normalizeEntry ? { normalize: host.normalizeEntry } : {}),
  });
}
