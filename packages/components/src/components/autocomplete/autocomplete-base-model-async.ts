import type { Page } from '@warlockcode/warui-core/listbox/async-source';
import { type ValueChangeDetail } from '@warlockcode/warui-core/listbox/value-model';
import { AutocompleteBaseMachinePlugins } from './autocomplete-base-machine-plugins.js';
import type { AutoCompleteCacheStore } from './autocomplete-cache.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { activeItem,asyncOptions,buildCacheStore,handleValueChange,mapGroups,modelProps,onConnectivity,requestError } from './autocomplete-model-async.js';
import type { WarAutocomplete } from './war-autocomplete.js';

export class AutocompleteBaseModelAsync extends AutocompleteBaseMachinePlugins {
  protected modelProps(): import('@warlockcode/warui-core').ValueModelProps<unknown> { return modelProps(getAutocompleteHost(this)); }

  protected handleValueChange(value: unknown, detail: ValueChangeDetail<unknown>,): void { handleValueChange(getAutocompleteHost(this), value, detail); }

  private readonly onConnectivity = (): void => onConnectivity(getAutocompleteHost(this));

  /** Async source options set through attributes of this element. */
  private asyncOptions(): Partial< import('@warlockcode/warui-core').AsyncSourceOptions<unknown> > { return asyncOptions(getAutocompleteHost(this)); }

  private mapGroups(ds: NonNullable<WarAutocomplete['dataSource']>,): NonNullable<WarAutocomplete['dataSource']> { return mapGroups(getAutocompleteHost(this), ds); }

  /** The failure of the last request, if any. */
  get requestError(): unknown { return requestError(getAutocompleteHost(this)); }

  /** The highlighted item, or `undefined`. */
  get activeItem(): unknown { return activeItem(getAutocompleteHost(this)); }

  private buildCacheStore(): AutoCompleteCacheStore<Page<unknown>> { return buildCacheStore(getAutocompleteHost(this)); }
}
