import type { WarElement } from '../../base/war-element.js';
import type { WarCopyButton } from './war-copy-button.js';
import type { CopyButtonHostState } from './copy-button-host-state.js';
import type { CopyButtonHostGetters } from './copy-button-host-getters.js';
import type { CopyButtonHostMethods } from './copy-button-host-methods.js';

/** Private members of WarCopyButton that the split files use. */
export interface CopyButtonInternals
  extends CopyButtonHostState, CopyButtonHostGetters, CopyButtonHostMethods {}

/** WarCopyButton as the split files see it: its public members plus CopyButtonInternals. */
export type CopyButtonHost = Pick<WarCopyButton, keyof WarCopyButton> &
  CopyButtonInternals;

/** Gives the split files typed access to the element's private members. */
export function getCopyButtonHost(element: WarElement): CopyButtonHost {
  return element as unknown as CopyButtonHost;
}

/** Gives the split files the element as the full WarCopyButton type. */
export function getCopyButtonElement(element: WarElement): WarCopyButton {
  return element as unknown as WarCopyButton;
}
