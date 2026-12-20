import type { Page } from '@warlockcode/warui-core/listbox/async-source';
import { type ValueChangeDetail } from '@warlockcode/warui-core/listbox/value-model';
import { AutocompleteBaseMachinePlugins } from './autocomplete-base-machine-plugins.js';
import type { AutoCompleteCacheStore } from './autocomplete-cache.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { getActiveItem,getAsyncOptions,createCacheStore,handleValueChange,computeMapGroups,getModelProps,handleConnectivity,getRequestError } from './autocomplete-model-async.js';
import type { WarAutocomplete } from './war-autocomplete.js';

export class AutocompleteBaseModelAsync extends AutocompleteBaseMachinePlugins {
  protected modelProps(): import('@warlockcode/warui-core').ValueModelProps<unknown> { return getModelProps(getAutocompleteHost(this)); }

  protected handleValueChange(value: unknown, detail: ValueChangeDetail<unknown>,): void { handleValueChange(getAutocompleteHost(this), value, detail); }

  private readonly handleConnectivity = (): void => handleConnectivity(getAutocompleteHost(this));

  /** Async source options set through attributes of this element. */
  private getAsyncOptions(): Partial< import('@warlockcode/warui-core').AsyncSourceOptions<unknown> > { return getAsyncOptions(getAutocompleteHost(this)); }

  private computeMapGroups(ds: NonNullable<WarAutocomplete['dataSource']>,): NonNullable<WarAutocomplete['dataSource']> { return computeMapGroups(getAutocompleteHost(this), ds); }

  /** The failure of the last request, if any. */
  get requestError(): unknown { return getRequestError(getAutocompleteHost(this)); }

  /** The highlighted item, or `undefined`. */
  get activeItem(): unknown { return getActiveItem(getAutocompleteHost(this)); }

  private createCacheStore(): AutoCompleteCacheStore<Page<unknown>> { return createCacheStore(getAutocompleteHost(this)); }
}
