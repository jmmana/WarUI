import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { autoCompleteNormalizeEntry } from './autocomplete-entry.js';
import type { AutocompleteHost } from './autocomplete-host.js';

/** Executes announce for WarAutocomplete. */
export function announce(host: AutocompleteHost, text: string): void {
  if (host.announcements?.enabled !== false) host.announcement = text;
}

/** Executes reject for WarAutocomplete. */
export function reject(host: AutocompleteHost, text: string, reason: string, message?: string): false {
  host.emit('entry-rejected', { text, reason, message });
  host.announce(`${text}: ${message ?? reason}`);
  return false;
}

/** Executes createItem for WarAutocomplete. */
export function createItem(host: AutocompleteHost, text: string): boolean {
  return host.addTag(text);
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

/** Executes clearInvalid for WarAutocomplete. */
export function clearInvalid(host: AutocompleteHost): void {
  for (const value of [...host.invalidTags.keys()]) {
    host.invalidTags.delete(value);
    host.multiModel.deselect(value, 'api');
  }
}

/** Executes isCreated for WarAutocomplete. */
export function isCreated(host: AutocompleteHost, value: unknown): boolean {
  return host.createdValues.has(value);
}

/** Executes tagText for WarAutocomplete. */
export function tagText(host: AutocompleteHost, value: unknown): string {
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

/** Executes addValue for WarAutocomplete. */
export function addValue(host: AutocompleteHost, value: unknown): boolean {
  return host.multiModel.select(value, 'api');
}

/** Executes removeValue for WarAutocomplete. */
export function removeValue(host: AutocompleteHost, value: unknown): boolean {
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

/** Executes clearSelection for WarAutocomplete. */
export function clearSelection(host: AutocompleteHost): void {
  host.multiModel.clear();
}

/** Executes selectAllListed for WarAutocomplete. */
export function selectAllListed(host: AutocompleteHost): void {
  host.multiModel.selectMany(
    host.results
      .filter((o) => !o.disabled)
      .map((o) => host.optionModel.committedOf(o)),
    'selectAll',
  );
}

/** Executes groupOptionsOf for WarAutocomplete. */
export function groupOptionsOf(host: AutocompleteHost, key: string): OptionItem<unknown>[] {
  const out: OptionItem<unknown>[] = [];
  let inside = false;
  for (const row of host.groupRows ?? []) {
    if (row.type === 'header') inside = row.key === key;
    else if (row.type === 'option' && inside && !row.option.disabled)
      out.push(row.option);
  }
  return out;
}

/** Executes selectGroup for WarAutocomplete. */
export function selectGroup(host: AutocompleteHost, key: string): void {
  const opts = host.groupOptionsOf(key);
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

/** Executes deselectGroup for WarAutocomplete. */
export function deselectGroup(host: AutocompleteHost, key: string): void {
  const opts = host.groupOptionsOf(key);
  for (const o of opts)
    host.multiModel.deselect(host.optionModel.committedOf(o));
  host.emit('group-selection-change', {
    key,
    selected: false,
    count: opts.length,
  });
}

/** Executes groupSelectionState for WarAutocomplete. */
export function groupSelectionState(host: AutocompleteHost, key: string): boolean | 'mixed' {
  const opts = host.groupOptionsOf(key);
  const on = opts.filter((o) => host.isSelected(o)).length;
  return on === 0 ? false : on === opts.length ? true : 'mixed';
}

/** Executes selectAllMatching for WarAutocomplete. */
export function selectAllMatching(host: AutocompleteHost): number {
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

/** Executes deselectAll for WarAutocomplete. */
export function deselectAll(host: AutocompleteHost): void {
  for (const o of host.results)
    host.multiModel.deselect(host.optionModel.committedOf(o));
}

/** Executes validate for WarAutocomplete. */
export function validate(host: AutocompleteHost): boolean {
  const min = host.minSelected ?? (host.required ? 1 : 0);
  return !host.multiple || host.selection.length >= min;
}

/** Computes invalid for WarAutocomplete. */
export function invalid(host: AutocompleteHost): boolean {
  return !host.validate();
}

/** Computes freeText for WarAutocomplete. */
export function freeText(host: AutocompleteHost): boolean {
  return host.allowCustom || host.freeSolo || host.creatable;
}

/** Executes entryText for WarAutocomplete. */
export function entryText(host: AutocompleteHost, raw: string): string {
  return autoCompleteNormalizeEntry(raw, {
    trim: host.trimEntries,
    collapseWhitespace: true,
    entryCase: host.entryCase,
    ...(host.normalizeEntry ? { normalize: host.normalizeEntry } : {}),
  });
}
