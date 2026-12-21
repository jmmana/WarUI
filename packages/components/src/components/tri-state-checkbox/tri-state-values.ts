import { type WarTriState } from './tri-state-types.js';

import { defaultOrder } from './tri-state-base-state-properties.js';

export { defaultOrder };

export const ariaChecked = {
  unchecked: 'false',
  indeterminate: 'mixed',
  checked: 'true',
} as const;

/** Tells whether a value is one of the three states. @exception default-path */
export function isState(value: unknown): value is WarTriState {
  return defaultOrder.some((state) => state === value);
}
