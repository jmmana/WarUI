import { type PropertyValues } from 'lit';
import { AutocompleteBaseVirtualScroll } from './autocomplete-base-virtual-scroll.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { willUpdate } from './autocomplete-will-update.js';
import type { WarAutocomplete } from './war-autocomplete.js';

export class AutocompleteBaseWillUpdate extends AutocompleteBaseVirtualScroll {
  protected override willUpdate(changed: PropertyValues<WarAutocomplete>): void { willUpdate(getAutocompleteHost(this), changed); }
}
