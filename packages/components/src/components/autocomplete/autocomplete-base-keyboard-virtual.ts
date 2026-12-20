import type { GroupHeaderRow } from '@warlockcode/warui-core/listbox/group-model';
import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { AutocompleteBaseKeyboard } from './autocomplete-base-keyboard.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { flatGroupRows,groupVirtual,onFocusout,onKeydown,onScroll,optionHeightFor,virtualActive } from './autocomplete-keyboard-virtual.js';

export class AutocompleteBaseKeyboardVirtual extends AutocompleteBaseKeyboard {
  protected onKeydown = (event: KeyboardEvent): void => onKeydown(getAutocompleteHost(this), event);

  protected onFocusout = (event: FocusEvent): void => onFocusout(getAutocompleteHost(this), event);

  protected get virtualActive(): boolean { return virtualActive(getAutocompleteHost(this)); }

  /** Virtual scrolling over a grouped list: headers and options are rows of one window. */
  protected get groupVirtual(): boolean { return groupVirtual(getAutocompleteHost(this)); }

  /** Header and option rows of the grouped list, in order (the "more" rows are left out). */
  private flatGroupRows(): (GroupHeaderRow | OptionItem<unknown>)[] { return flatGroupRows(getAutocompleteHost(this)); }

  /** Height of one row: from `getOptionHeight`, else the estimate or `itemHeight`. */
  protected optionHeightFor(option: OptionItem<unknown>, index: number,): number { return optionHeightFor(getAutocompleteHost(this), option, index); }

  private readonly onScroll = (event: Event): void => onScroll(getAutocompleteHost(this), event);
}
