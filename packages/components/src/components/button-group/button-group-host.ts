import type { WarElement } from '../../base/war-element.js';
import type { WarButtonGroup } from './war-button-group.js';
import type { ButtonGroupHostState } from './button-group-host-state.js';
import type { ButtonGroupHostGetters } from './button-group-host-getters.js';
import type { ButtonGroupHostMethods } from './button-group-host-methods.js';

/** Private members of WarButtonGroup that the split files use. */
export interface ButtonGroupInternals extends ButtonGroupHostState, ButtonGroupHostGetters, ButtonGroupHostMethods {}

/** WarButtonGroup as the split files see it: its public members plus ButtonGroupInternals. */
export type ButtonGroupHost = Pick<WarButtonGroup, keyof WarButtonGroup> & ButtonGroupInternals;

/** Gives the split files typed access to the element's private members. */
export function getButtonGroupHost(element: WarElement): ButtonGroupHost {
  return element as unknown as ButtonGroupHost;
}

/** Gives the split files the element as the full WarButtonGroup type. */
export function getButtonGroupElement(element: WarElement): WarButtonGroup {
  return element as unknown as WarButtonGroup;
}
