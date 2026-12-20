import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { AutocompleteBaseMultiOverflow } from './autocomplete-base-multi-overflow.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { activeDescendant,clearLabel,inputDescription,inputInvalid,inputReadOnly,isSelected,listMounted,listMultiselectable,optionConfig,optionItems,popupRole,renderAfter,renderClearIcon,renderCustomRows,renderOptionContent,renderPrefix,showClear,shownError } from './autocomplete-option-aria.js';

export class AutocompleteBaseOptionAria extends AutocompleteBaseMultiOverflow {
  /** How raw items become options. */
  protected optionConfig(): import('@warlockcode/warui-core').OptionModelConfig<unknown> { return optionConfig(getAutocompleteHost(this)); }

  /** Whether the option is part of the committed value. */
  protected isSelected(option: OptionItem<unknown>): boolean { return isSelected(getAutocompleteHost(this), option); }

  /** Role of the popup element and value of `aria-haspopup`. */
  protected get popupRole(): string { return popupRole(getAutocompleteHost(this)); }

  /** Id the input points to with `aria-activedescendant`. */
  protected activeDescendant(active: OptionItem<unknown>): string { return activeDescendant(getAutocompleteHost(this), active); }

  /** Lets a subclass draw the rows itself (tree, grid). `undefined` keeps the default. */
  protected renderCustomRows(results: readonly OptionItem<unknown>[], active: OptionItem<unknown> | undefined,): unknown { return renderCustomRows(getAutocompleteHost(this), results, active); }

  /** The items the option model is built from. */
  protected optionItems(): readonly unknown[] { return optionItems(getAutocompleteHost(this)); }

  /** The inside of one option row. */
  protected renderOptionContent(option: OptionItem<unknown>): unknown { return renderOptionContent(getAutocompleteHost(this), option); }

  /** Content before the input, inside the field row. */
  protected renderPrefix(): unknown { return renderPrefix(getAutocompleteHost(this)); }

  /** Content below the field row. */
  protected renderAfter(): unknown { return renderAfter(getAutocompleteHost(this)); }

  protected get clearLabel(): string { return clearLabel(getAutocompleteHost(this)); }

  protected renderClearIcon(): unknown { return renderClearIcon(getAutocompleteHost(this)); }

  /** Whether the option rows are in the DOM. */
  protected get listMounted(): boolean { return listMounted(getAutocompleteHost(this)); }

  protected get showClear(): boolean { return showClear(getAutocompleteHost(this)); }

  protected get listMultiselectable(): boolean { return listMultiselectable(getAutocompleteHost(this)); }

  protected get inputReadOnly(): boolean { return inputReadOnly(getAutocompleteHost(this)); }

  /** The error text under the field: the static one, or the first visible rule error. */
  protected get shownError(): string { return shownError(getAutocompleteHost(this)); }

  protected get inputInvalid(): boolean { return inputInvalid(getAutocompleteHost(this)); }

  protected get inputDescription(): string { return inputDescription(getAutocompleteHost(this)); }
}
