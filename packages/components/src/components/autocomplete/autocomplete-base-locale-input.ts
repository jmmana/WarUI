import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { AutocompleteBaseLoadRender } from './autocomplete-base-load-render.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import type { AutoCompleteKeyAction } from './autocomplete-keys.js';
import { applyLocaleStrings,applyChoose,getKeyMap,applyMove,handleInput,applyRestoreFocus } from './autocomplete-locale-input.js';

export class AutocompleteBaseLocaleInput extends AutocompleteBaseLoadRender {
  /** Swaps the default texts for the locale's; texts you set yourself are kept. */
  private applyLocaleStrings(): void { applyLocaleStrings(getAutocompleteHost(this)); }

  private readonly handleInput = (event: Event): void => handleInput(getAutocompleteHost(this), event);

  protected choose(option: OptionItem<unknown>): void { applyChoose(getAutocompleteHost(this), option); }

  /** Puts focus back on the input with the caret after the text. */
  protected restoreFocus(): void { applyRestoreFocus(getAutocompleteHost(this)); }

  protected move(direction: 1 | -1): void { applyMove(getAutocompleteHost(this), direction); }

  /** The effective key map (defaults plus `keyBindings`). */
  getKeyMap(): Record<AutoCompleteKeyAction, readonly string[]> { return getKeyMap(getAutocompleteHost(this)); }
}
