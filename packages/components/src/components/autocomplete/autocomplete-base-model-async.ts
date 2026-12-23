import { type ValueChangeDetail } from '@warlockcode/warui-core/listbox/value-model';
import { AutocompleteBaseMachinePlugins } from './autocomplete-base-machine-plugins.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { getActiveItem, handleValueChange, getModelProps, handleConnectivity, getRequestError } from './autocomplete-model-async.js';

export class AutocompleteBaseModelAsync extends AutocompleteBaseMachinePlugins {
  protected modelProps(): import('@warlockcode/warui-core').ValueModelProps<unknown> { return getModelProps(getAutocompleteHost(this)); }

  protected handleValueChange(value: unknown, detail: ValueChangeDetail<unknown>,): void { handleValueChange(getAutocompleteHost(this), value, detail); }

  private readonly handleConnectivity = (): void => handleConnectivity(getAutocompleteHost(this));

  /** The failure of the last request, if any. */
  get requestError(): unknown { return getRequestError(getAutocompleteHost(this)); }

  /** The highlighted item, or `undefined`. */
  get activeItem(): unknown { return getActiveItem(getAutocompleteHost(this)); }
}
