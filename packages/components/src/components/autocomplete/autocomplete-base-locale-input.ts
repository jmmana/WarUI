import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { AutocompleteBaseLoadRender } from './autocomplete-base-load-render.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import type { AutoCompleteKeyAction } from './autocomplete-keys.js';
import { applyChoose, getKeyMap, applyMove, handleInput } from './autocomplete-locale-input.js';

export class AutocompleteBaseLocaleInput extends AutocompleteBaseLoadRender {

  private readonly handleInput = (event: Event): void => handleInput(getAutocompleteHost(this), event);

  protected choose(option: OptionItem<unknown>): void { applyChoose(getAutocompleteHost(this), option); }

  protected move(direction: 1 | -1): void { applyMove(getAutocompleteHost(this), direction); }

  /** The effective key map (defaults plus `keyBindings`). */
  getKeyMap(): Record<AutoCompleteKeyAction, readonly string[]> { return getKeyMap(getAutocompleteHost(this)); }
}
