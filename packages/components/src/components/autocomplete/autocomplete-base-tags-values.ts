import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { AutocompleteBaseState } from './autocomplete-base-state.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { addValue,announce,clearInvalid,clearSelection,createItem,deselectAll,deselectGroup,entryText,freeText,getSelectedItems,getSelectedKeys,getTokens,groupOptionsOf,groupSelectionState,invalid,isCreated,reject,removeValue,selectAllListed,selectAllMatching,selectGroup,setValues,tagText,toggleValue,validate } from './autocomplete-tags-values.js';

export class AutocompleteBaseTagsValues extends AutocompleteBaseState {
  protected tagText(value: unknown): string { return tagText(getAutocompleteHost(this), value); }

  /** Selected items, resolved against the options where possible. */
  getSelectedItems(): unknown[] { return getSelectedItems(getAutocompleteHost(this)); }

  addValue(value: unknown): boolean { return addValue(getAutocompleteHost(this), value); }

  removeValue(value: unknown): boolean { return removeValue(getAutocompleteHost(this), value); }

  toggleValue(value: unknown): boolean { return toggleValue(getAutocompleteHost(this), value); }

  setValues(values: readonly unknown[]): void { setValues(getAutocompleteHost(this), values); }

  clearSelection(): void { clearSelection(getAutocompleteHost(this)); }

  /** Selects every option currently listed. */
  selectAllListed(): void { selectAllListed(getAutocompleteHost(this)); }

  /** The listed, enabled options of one group. */
  protected groupOptionsOf(key: string): OptionItem<unknown>[] { return groupOptionsOf(getAutocompleteHost(this), key); }

  /** Selects every listed option of a group and fires `group-selection-change`. */
  selectGroup(key: string): void { selectGroup(getAutocompleteHost(this), key); }

  /** Clears every listed option of a group and fires `group-selection-change`. */
  deselectGroup(key: string): void { deselectGroup(getAutocompleteHost(this), key); }

  /** `true`, `false` or `'mixed'` for how much of a group is selected. */
  groupSelectionState(key: string): boolean | 'mixed' { return groupSelectionState(getAutocompleteHost(this), key); }

  /** Selects every option that matches the typed text, not just the rendered ones; returns how many. */
  selectAllMatching(): number { return selectAllMatching(getAutocompleteHost(this)); }

  /** The selected values, as keys. */
  getSelectedKeys(): readonly unknown[] { return getSelectedKeys(getAutocompleteHost(this)); }

  deselectAll(): void { deselectAll(getAutocompleteHost(this)); }

  /** Fails when fewer than `min-selected` values are chosen. */
  validate(): boolean { return validate(getAutocompleteHost(this)); }

  get invalid(): boolean { return invalid(getAutocompleteHost(this)); }

  /** Free-text values are accepted (`free-solo` or `allow-custom`). */
  protected get freeText(): boolean { return freeText(getAutocompleteHost(this)); }

  private entryText(raw: string): string { return entryText(getAutocompleteHost(this), raw); }

  private announce(text: string): void { announce(getAutocompleteHost(this), text); }

  private reject(text: string, reason: string, message?: string): false { return reject(getAutocompleteHost(this), text, reason, message); }

  /** Adds one entry through the same pipeline as typing. */
  createItem(text: string): boolean { return createItem(getAutocompleteHost(this), text); }

  /** Current tokens with their created / invalid / pending flags. */
  getTokens(): { value: unknown; label: string; created: boolean; invalid: boolean; pending: boolean; }[] { return getTokens(getAutocompleteHost(this)); }

  /** Removes the tokens kept as invalid. */
  clearInvalid(): void { clearInvalid(getAutocompleteHost(this)); }

  /** Whether the value was typed by the user rather than picked from options. */
  isCreated(value: unknown): boolean { return isCreated(getAutocompleteHost(this), value); }
}
