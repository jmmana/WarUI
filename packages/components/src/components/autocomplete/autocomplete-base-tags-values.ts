import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { AutocompleteBaseState } from './autocomplete-base-state.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { applyAddValue,emitAnnounce,applyClearInvalid,applyClearSelection,createItem,applyDeselectAll,applyDeselectGroup,getEntryText,isFreeText,getSelectedItems,getSelectedKeys,getTokens,getGroupOptionsOf,getGroupSelectionState,isInvalid,isCreated,applyReject,applyRemoveValue,applySelectAllListed,computeSelectAllMatching,applySelectGroup,setValues,getTagText,toggleValue,applyValidate } from './autocomplete-tags-values.js';

export class AutocompleteBaseTagsValues extends AutocompleteBaseState {
  protected tagText(value: unknown): string { return getTagText(getAutocompleteHost(this), value); }

  /** Selected items, resolved against the options where possible. */
  getSelectedItems(): unknown[] { return getSelectedItems(getAutocompleteHost(this)); }

  addValue(value: unknown): boolean { return applyAddValue(getAutocompleteHost(this), value); }

  removeValue(value: unknown): boolean { return applyRemoveValue(getAutocompleteHost(this), value); }

  toggleValue(value: unknown): boolean { return toggleValue(getAutocompleteHost(this), value); }

  setValues(values: readonly unknown[]): void { setValues(getAutocompleteHost(this), values); }

  clearSelection(): void { applyClearSelection(getAutocompleteHost(this)); }

  /** Selects every option currently listed. */
  selectAllListed(): void { applySelectAllListed(getAutocompleteHost(this)); }

  /** The listed, enabled options of one group. */
  protected groupOptionsOf(key: string): OptionItem<unknown>[] { return getGroupOptionsOf(getAutocompleteHost(this), key); }

  /** Selects every listed option of a group and fires `group-selection-change`. */
  selectGroup(key: string): void { applySelectGroup(getAutocompleteHost(this), key); }

  /** Clears every listed option of a group and fires `group-selection-change`. */
  deselectGroup(key: string): void { applyDeselectGroup(getAutocompleteHost(this), key); }

  /** `true`, `false` or `'mixed'` for how much of a group is selected. */
  groupSelectionState(key: string): boolean | 'mixed' { return getGroupSelectionState(getAutocompleteHost(this), key); }

  /** Selects every option that matches the typed text, not just the rendered ones; returns how many. */
  selectAllMatching(): number { return computeSelectAllMatching(getAutocompleteHost(this)); }

  /** The selected values, as keys. */
  getSelectedKeys(): readonly unknown[] { return getSelectedKeys(getAutocompleteHost(this)); }

  deselectAll(): void { applyDeselectAll(getAutocompleteHost(this)); }

  /** Fails when fewer than `min-selected` values are chosen. */
  validate(): boolean { return applyValidate(getAutocompleteHost(this)); }

  get invalid(): boolean { return isInvalid(getAutocompleteHost(this)); }

  /** Free-text values are accepted (`free-solo` or `allow-custom`). */
  protected get freeText(): boolean { return isFreeText(getAutocompleteHost(this)); }

  private getEntryText(raw: string): string { return getEntryText(getAutocompleteHost(this), raw); }

  private emitAnnounce(text: string): void { emitAnnounce(getAutocompleteHost(this), text); }

  private applyReject(text: string, reason: string, message?: string): false { return applyReject(getAutocompleteHost(this), text, reason, message); }

  /** Adds one entry through the same pipeline as typing. */
  createItem(text: string): boolean { return createItem(getAutocompleteHost(this), text); }

  /** Current tokens with their created / invalid / pending flags. */
  getTokens(): { value: unknown; label: string; created: boolean; invalid: boolean; pending: boolean; }[] { return getTokens(getAutocompleteHost(this)); }

  /** Removes the tokens kept as invalid. */
  clearInvalid(): void { applyClearInvalid(getAutocompleteHost(this)); }

  /** Whether the value was typed by the user rather than picked from options. */
  isCreated(value: unknown): boolean { return isCreated(getAutocompleteHost(this), value); }
}
