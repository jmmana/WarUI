import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { AutocompleteBaseMultiOverflow } from './autocomplete-base-multi-overflow.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { getActiveDescendant,getClearLabel,getInputDescription,isInputInvalid,isInputReadOnly,isSelected,isListMounted,isListMultiselectable,getOptionConfig,getOptionItems,getPopupRole,renderAfter,renderClearIcon,renderCustomRows,renderOptionContent,renderPrefix,canShowClear,getShownError } from './autocomplete-option-aria.js';

export class AutocompleteBaseOptionAria extends AutocompleteBaseMultiOverflow {
  /** How raw items become options. */
  protected optionConfig(): import('@warlockcode/warui-core').OptionModelConfig<unknown> { return getOptionConfig(getAutocompleteHost(this)); }

  /** Whether the option is part of the committed value. */
  protected isSelected(option: OptionItem<unknown>): boolean { return isSelected(getAutocompleteHost(this), option); }

  /** Role of the popup element and value of `aria-haspopup`. */
  protected get popupRole(): string { return getPopupRole(getAutocompleteHost(this)); }

  /** Id the input points to with `aria-activedescendant`. */
  protected activeDescendant(active: OptionItem<unknown>): string { return getActiveDescendant(getAutocompleteHost(this), active); }

  /** Lets a subclass draw the rows itself (tree, grid). `undefined` keeps the default. */
  protected renderCustomRows(results: readonly OptionItem<unknown>[], active: OptionItem<unknown> | undefined,): unknown { return renderCustomRows(getAutocompleteHost(this), results, active); }

  /** The items the option model is built from. */
  protected optionItems(): readonly unknown[] { return getOptionItems(getAutocompleteHost(this)); }

  /** The inside of one option row. */
  protected renderOptionContent(option: OptionItem<unknown>): unknown { return renderOptionContent(getAutocompleteHost(this), option); }

  /** Content before the input, inside the field row. */
  protected renderPrefix(): unknown { return renderPrefix(); }

  /** Content below the field row. */
  protected renderAfter(): unknown { return renderAfter(getAutocompleteHost(this)); }

  protected get clearLabel(): string { return getClearLabel(getAutocompleteHost(this)); }

  protected renderClearIcon(): unknown { return renderClearIcon(); }

  /** Whether the option rows are in the DOM. */
  protected get listMounted(): boolean { return isListMounted(getAutocompleteHost(this)); }

  protected get showClear(): boolean { return canShowClear(getAutocompleteHost(this)); }

  protected get listMultiselectable(): boolean { return isListMultiselectable(getAutocompleteHost(this)); }

  protected get inputReadOnly(): boolean { return isInputReadOnly(getAutocompleteHost(this)); }

  /** The error text under the field: the static one, or the first visible rule error. */
  protected get shownError(): string { return getShownError(getAutocompleteHost(this)); }

  protected get inputInvalid(): boolean { return isInputInvalid(getAutocompleteHost(this)); }

  protected get inputDescription(): string { return getInputDescription(); }
}
