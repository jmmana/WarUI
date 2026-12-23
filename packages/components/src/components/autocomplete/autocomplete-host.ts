import type { WarElement } from '../../base/war-element.js';
import type { AutocompleteHostGetters } from './autocomplete-host-getters.js';
import type { AutocompleteHostMethods } from './autocomplete-host-methods.js';
import type { AutocompleteHostState } from './autocomplete-host-state.js';
import type { WarAutocomplete } from './war-autocomplete.js';

/** Private members of WarAutocomplete that the split files use. */
export interface AutocompleteInternals extends AutocompleteHostState, AutocompleteHostGetters, AutocompleteHostMethods {}

/** WarAutocomplete as the split files see it: its public members plus AutocompleteInternals. */
export type AutocompleteHost = Pick<WarAutocomplete, keyof WarAutocomplete> & AutocompleteInternals;

/** Gives the split files typed access to the element's private members. */
export function getAutocompleteHost(element: WarElement): AutocompleteHost {
  return element as unknown as AutocompleteHost;
}
