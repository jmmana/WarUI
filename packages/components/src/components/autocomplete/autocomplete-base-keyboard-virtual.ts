import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { AutocompleteBaseKeyboard } from './autocomplete-base-keyboard.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { isGroupVirtual, handleFocusout, handleKeydown, handleScroll, getOptionHeightFor, isVirtualActive } from './autocomplete-keyboard-virtual.js';

export class AutocompleteBaseKeyboardVirtual extends AutocompleteBaseKeyboard {
  protected onKeydown = (event: KeyboardEvent): void => handleKeydown(getAutocompleteHost(this), event);

  protected onFocusout = (event: FocusEvent): void => handleFocusout(getAutocompleteHost(this), event);

  protected get virtualActive(): boolean { return isVirtualActive(getAutocompleteHost(this)); }

  /** Virtual scrolling over a grouped list: headers and options are rows of one window. */
  protected get groupVirtual(): boolean { return isGroupVirtual(getAutocompleteHost(this)); }

  /** Height of one row: from `getOptionHeight`, else the estimate or `itemHeight`. */
  protected optionHeightFor(option: OptionItem<unknown>, index: number,): number { return getOptionHeightFor(getAutocompleteHost(this), option, index); }

  private readonly handleScroll = (event: Event): void => handleScroll(getAutocompleteHost(this), event);
}
