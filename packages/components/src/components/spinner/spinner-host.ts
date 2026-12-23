import type { WarElement } from '../../base/war-element.js';
import type { SpinnerHostGetters } from './spinner-host-getters.js';
import type { SpinnerHostMethods } from './spinner-host-methods.js';
import type { SpinnerHostState } from './spinner-host-state.js';
import type { WarSpinner } from './war-spinner.js';

/** Private members of WarSpinner that the split files use. */
export interface SpinnerInternals extends SpinnerHostState, SpinnerHostGetters, SpinnerHostMethods {}

/** WarSpinner as the split files see it: its public members plus SpinnerInternals. */
export type SpinnerHost = Pick<WarSpinner, keyof WarSpinner> & SpinnerInternals;

/** Gives the split files typed access to the element's private members. */
export function getSpinnerHost(element: WarElement): SpinnerHost {
  return element as unknown as SpinnerHost;
}
