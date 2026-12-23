import type { WarElement } from '../../base/war-element.js';
import type { WarMultiSelect } from './war-multi-select.js';
import type { MultiSelectHostState } from './multi-select-host-state.js';
import type { MultiSelectHostGetters } from './multi-select-host-getters.js';
import type { MultiSelectHostMethods } from './multi-select-host-methods.js';

/** Private members of WarMultiSelect that the split files use. */
export interface MultiSelectInternals extends MultiSelectHostState, MultiSelectHostGetters, MultiSelectHostMethods {}

/** WarMultiSelect as the split files see it: its public members plus MultiSelectInternals. */
export type MultiSelectHost = Pick<WarMultiSelect, keyof WarMultiSelect> & MultiSelectInternals;

/** Gives the split files typed access to the element's private members. */
export function getMultiSelectHost(element: WarElement): MultiSelectHost {
  return element as unknown as MultiSelectHost;
}
